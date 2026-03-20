"use client";

import { useEffect, useState, useCallback, useMemo } from "react";
import { spi } from "@/lib/api/sdk";
import { type Student, type Group, type Teacher } from "@/lib/api/types";
import { APIError } from "@/lib/api";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { AuthGate } from "@/components/shared/AuthGate";
import { SearchTab } from "./_components/SearchTab";
import { StudentCard, GroupCard, TeacherCard, RecordSkeleton } from "./_components/RecordCards";
import { StudentDialog } from "./_components/StudentDialog";
import { GroupDialog } from "./_components/GroupDialog";
import { TeacherDialog } from "./_components/TeacherDialog";
import { DeleteConfirmDialog } from "./_components/DeleteConfirmDialog";
import { type DialogMode } from "./_components/shared";
import {
    Users, GraduationCap, BookOpen, Search, Plus,
    Database, AlertTriangle, RefreshCw,
} from "lucide-react";

type TabType = "vyhledavani" | "studenti" | "skupiny" | "ucitele";

function extractErrorMessage(err: unknown): string {
    if (err instanceof APIError) {
        const httpMessages: Record<number, string> = {
            401: "Nejste přihlášeni. Přihlaste se a zkuste to znovu.",
            403: "Nemáte oprávnění k této operaci.",
            404: "Kolekce nebyla nalezena.",
            422: "Data nesplňují požadovaný formát schématu.",
            500: "Interní chyba serveru. Zkuste to prosím později.",
        };
        if (httpMessages[err.status]) return httpMessages[err.status];
        const desc: string | undefined = err.data?.description ?? err.data?.name ?? undefined;
        if (desc) return desc;
        return `Chyba serveru: ${err.statusText || err.status}`;
    }
    return "Nepodařilo se připojit k serveru.";
}

export default function DatabasePage() {
    const [activeTab, setActiveTab] = useState<TabType>("vyhledavani");
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [isAuthChecking, setIsAuthChecking] = useState(true);
    const [isLoading, setIsLoading] = useState(false);
    const [isLoadingSearchData, setIsLoadingSearchData] = useState(true);
    const [loadError, setLoadError] = useState<string | null>(null);

    const [searchQuery, setSearchQuery] = useState("");
    const [debouncedQuery, setDebouncedQuery] = useState("");

    const [students, setStudents] = useState<Student[]>([]);
    const [groups, setGroups] = useState<Group[]>([]);
    const [teachers, setTeachers] = useState<Teacher[]>([]);
    const [allStudents, setAllStudents] = useState<Student[]>([]);
    const [allGroups, setAllGroups] = useState<Group[]>([]);

    const [showStudentDialog, setShowStudentDialog] = useState(false);
    const [showGroupDialog, setShowGroupDialog] = useState(false);
    const [showTeacherDialog, setShowTeacherDialog] = useState(false);
    const [showDeleteDialog, setShowDeleteDialog] = useState(false);
    const [dialogMode, setDialogMode] = useState<DialogMode>("create");
    const [editingStudent, setEditingStudent] = useState<Student | null>(null);
    const [editingGroup, setEditingGroup] = useState<Group | null>(null);
    const [editingTeacher, setEditingTeacher] = useState<Teacher | null>(null);
    const [deletingItem, setDeletingItem] = useState<{ id: string; name: string; collection: "studenti" | "skupiny" | "ucitele" } | null>(null);
    const [isSaving, setIsSaving] = useState(false);
    const [dialogError, setDialogError] = useState<string | null>(null);

    // ── Auth ────────────────────────────────────────────────────────────────
    useEffect(() => {
        const checkAuth = async () => {
            try { await spi.udm.getProfile(); setIsLoggedIn(true); }
            catch { setIsLoggedIn(false); }
            finally { setIsAuthChecking(false); }
        };
        checkAuth();
        window.addEventListener("authStateChanged", checkAuth);
        return () => window.removeEventListener("authStateChanged", checkAuth);
    }, []);

    // ── Initial data load (students + groups for search tab) ────────────────
    useEffect(() => {
        if (isAuthChecking) return;
        const load = async () => {
            setIsLoadingSearchData(true);
            try {
                const [g, s] = await Promise.all([spi.db.getAllGroups(), spi.db.getAllStudents()]);
                const grp = Array.isArray(g) ? g : [];
                const stu = Array.isArray(s) ? s : [];
                setAllGroups(grp); setGroups(grp);
                setAllStudents(stu); setStudents(stu);
            } catch { /* silently ignore */ } finally {
                setIsLoadingSearchData(false);
            }
        };
        load();
    }, [isAuthChecking]);

    // ── Debounce search ─────────────────────────────────────────────────────
    useEffect(() => {
        const timer = setTimeout(() => setDebouncedQuery(searchQuery.length >= 2 ? searchQuery : ""), 400);
        return () => clearTimeout(timer);
    }, [searchQuery]);

    // ── Tab data loader ─────────────────────────────────────────────────────
    const loadTabData = useCallback(async (tab: "studenti" | "skupiny" | "ucitele") => {
        setIsLoading(true);
        setLoadError(null);
        try {
            if (tab === "studenti") {
                const data = await spi.db.getAllStudents();
                const arr = Array.isArray(data) ? data : [];
                setStudents(arr); setAllStudents(arr);
            } else if (tab === "skupiny") {
                const data = await spi.db.getAllGroups();
                const arr = Array.isArray(data) ? data : [];
                setGroups(arr); setAllGroups(arr);
            } else {
                const data = await spi.db.getAllTeachers();
                setTeachers(Array.isArray(data) ? data : []);
            }
        } catch (err) {
            setLoadError(extractErrorMessage(err));
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        if (isAuthChecking || activeTab === "vyhledavani") return;
        if (activeTab === "studenti" && students.length === 0) loadTabData("studenti");
        else if (activeTab === "skupiny" && groups.length === 0) loadTabData("skupiny");
        else if (activeTab === "ucitele" && teachers.length === 0) loadTabData("ucitele");
    }, [activeTab, isAuthChecking]); // eslint-disable-line react-hooks/exhaustive-deps

    // ── Filtered lists (memoized) ────────────────────────────────────────────
    const filteredStudents = useMemo(() => {
        if (!debouncedQuery) return [];
        const q = debouncedQuery.toLowerCase();
        return students.filter((s) =>
            s.skolaAcc?.fullname?.toLowerCase().includes(q) ||
            s.skolaAcc?.email?.toLowerCase().includes(q) ||
            s.skolaAcc?.bakaID?.toLowerCase().includes(q) ||
            s.displayName?.toLowerCase().includes(q)
        );
    }, [students, debouncedQuery]);

    const filteredGroups = useMemo(() => {
        if (!debouncedQuery) return [];
        const q = debouncedQuery.toLowerCase();
        return groups.filter((g) =>
            g.fullname.toLowerCase().includes(q) ||
            g.identifier.toLowerCase().includes(q) ||
            g.obor?.toLowerCase().includes(q)
        );
    }, [groups, debouncedQuery]);

    const filteredTeachers = useMemo(() => {
        if (!debouncedQuery) return [];
        const q = debouncedQuery.toLowerCase();
        return teachers.filter((t) =>
            t.skolaAcc?.fullname?.toLowerCase().includes(q) ||
            t.skolaAcc?.email?.toLowerCase().includes(q)
        );
    }, [teachers, debouncedQuery]);

    const currentFiltered = activeTab === "studenti" ? filteredStudents : activeTab === "skupiny" ? filteredGroups : filteredTeachers;
    const totalCount = activeTab === "studenti" ? students.length : activeTab === "skupiny" ? groups.length : teachers.length;

    // ── Dialog handlers ─────────────────────────────────────────────────────
    const handleCreate = () => {
        setDialogMode("create"); setDialogError(null);
        setEditingStudent(null); setEditingGroup(null); setEditingTeacher(null);
        if (activeTab === "studenti") setShowStudentDialog(true);
        else if (activeTab === "skupiny") setShowGroupDialog(true);
        else if (activeTab === "ucitele") setShowTeacherDialog(true);
    };

    const handleEdit = (item: Student | Group | Teacher) => {
        setDialogMode("edit"); setDialogError(null);
        if (activeTab === "studenti") { setEditingStudent(item as Student); setShowStudentDialog(true); }
        else if (activeTab === "skupiny") { setEditingGroup(item as Group); setShowGroupDialog(true); }
        else { setEditingTeacher(item as Teacher); setShowTeacherDialog(true); }
    };

    const handleDelete = (item: any) => {
        setDialogError(null);
        const name = activeTab === "studenti"
            ? item.skolaAcc?.fullname || item.displayName || "Neznámý"
            : activeTab === "skupiny" ? item.fullname
            : item.skolaAcc?.fullname || "Neznámý";
        setDeletingItem({ id: item._id, name, collection: activeTab as "studenti" | "skupiny" | "ucitele" });
        setShowDeleteDialog(true);
    };

    const handleSaveStudent = async (data: Partial<Student>) => {
        setIsSaving(true); setDialogError(null);
        try {
            if (dialogMode === "create") await spi.db.createRecord("studenti", data);
            else if (editingStudent?._id) await spi.db.editRecord("studenti", { _id: editingStudent._id }, data);
            setShowStudentDialog(false);
            await loadTabData("studenti");
        } catch (err) { setDialogError(extractErrorMessage(err)); }
        finally { setIsSaving(false); }
    };

    const handleSaveGroup = async (data: Partial<Group>) => {
        setIsSaving(true); setDialogError(null);
        try {
            if (dialogMode === "create") await spi.db.createRecord("skupiny", data);
            else if (editingGroup?._id) await spi.db.editRecord("skupiny", { _id: editingGroup._id }, data);
            setShowGroupDialog(false);
            await loadTabData("skupiny");
        } catch (err) { setDialogError(extractErrorMessage(err)); }
        finally { setIsSaving(false); }
    };

    const handleSaveTeacher = async (data: Partial<Teacher>) => {
        setIsSaving(true); setDialogError(null);
        try {
            if (dialogMode === "create") await spi.db.createRecord("ucitele", data);
            else if (editingTeacher?._id) await spi.db.editRecord("ucitele", { _id: editingTeacher._id }, data);
            setShowTeacherDialog(false);
            await loadTabData("ucitele");
        } catch (err) { setDialogError(extractErrorMessage(err)); }
        finally { setIsSaving(false); }
    };

    const handleConfirmDelete = async () => {
        if (!deletingItem) return;
        setIsSaving(true); setDialogError(null);
        try {
            await spi.db.deleteRecord(deletingItem.collection, [deletingItem.id]);
            setShowDeleteDialog(false); setDeletingItem(null);
            await loadTabData(deletingItem.collection);
        } catch (err) { setDialogError(extractErrorMessage(err)); }
        finally { setIsSaving(false); }
    };

    // ── Render guards ────────────────────────────────────────────────────────
    if (isAuthChecking) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <RefreshCw className="w-6 h-6 animate-spin text-muted-foreground" />
            </div>
        );
    }

    if (!isLoggedIn) return <AuthGate message="Pro přístup k databázi se musíte přihlásit." />;

    const tabs: { id: TabType; label: string; icon: React.ReactNode; count?: number }[] = [
        { id: "vyhledavani", label: "Vyhledávání", icon: <Search className="w-4 h-4" /> },
        { id: "studenti", label: "Studenti", icon: <Users className="w-4 h-4" />, count: students.length },
        { id: "skupiny", label: "Skupiny", icon: <GraduationCap className="w-4 h-4" />, count: groups.length },
        { id: "ucitele", label: "Učitelé", icon: <BookOpen className="w-4 h-4" />, count: teachers.length },
    ];

    return (
        <div className="min-h-screen py-8 px-4">
            <div className="max-w-5xl mx-auto space-y-6">

                {/* Header */}
                <div className="flex items-start justify-between flex-wrap gap-4">
                    <div>
                        <div className="flex items-center gap-3 mb-1">
                            <div className="p-2 rounded-lg bg-emerald-500/10">
                                <Database className="w-5 h-5 text-emerald-500" />
                            </div>
                            <h1 className="text-3xl font-bold">Databáze</h1>
                        </div>
                        <p className="text-muted-foreground text-sm">Veřejná databáze studentů, skupin a učitelů SPŠE</p>
                    </div>
                    {activeTab !== "vyhledavani" && (
                        <Button
                            variant="outline" size="sm"
                            onClick={() => loadTabData(activeTab as "studenti" | "skupiny" | "ucitele")}
                            disabled={isLoading}
                            className="gap-2"
                        >
                            <RefreshCw className={`w-4 h-4 ${isLoading ? "animate-spin" : ""}`} />
                            Obnovit
                        </Button>
                    )}
                </div>

                {/* Tabs */}
                <div className="flex gap-2 flex-wrap">
                    {tabs.map((tab) => (
                        <button
                            key={tab.id}
                            onClick={() => {
                                if (tab.id !== activeTab) {
                                    setActiveTab(tab.id);
                                    setSearchQuery("");
                                    setDebouncedQuery("");
                                }
                            }}
                            className={`flex items-center gap-2 px-4 py-2 rounded-xl border text-sm font-medium transition-all cursor-pointer ${
                                activeTab === tab.id
                                    ? "bg-emerald-500/10 border-emerald-500/50 text-emerald-600 dark:text-emerald-400"
                                    : "border-white/20 dark:border-zinc-700/50 bg-white/10 dark:bg-zinc-800/30 hover:border-emerald-500/30 text-muted-foreground"
                            }`}
                        >
                            {tab.icon}
                            {tab.label}
                            {tab.count != null && tab.count > 0 && (
                                <Badge variant="secondary" className="text-xs px-1.5 py-0 h-5">{tab.count}</Badge>
                            )}
                        </button>
                    ))}
                </div>

                {/* Tab content */}
                {activeTab === "vyhledavani" ? (
                    <SearchTab allStudents={allStudents} allGroups={allGroups} isLoadingData={isLoadingSearchData} />
                ) : (
                    <>
                        {/* Search + Add */}
                        <div className="flex gap-3">
                            <div className="relative flex-1">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                <Input
                                    placeholder={
                                        activeTab === "studenti" ? "Hledat podle jména, emailu, Bakaláři ID..."
                                        : activeTab === "skupiny" ? "Hledat podle názvu, identifikátoru, oboru..."
                                        : "Hledat podle jména nebo emailu..."
                                    }
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="pl-9"
                                />
                                {searchQuery !== debouncedQuery && (
                                    <div className="absolute right-3 top-1/2 -translate-y-1/2">
                                        <div className="h-4 w-4 rounded-full border-2 border-primary border-t-transparent animate-spin" />
                                    </div>
                                )}
                            </div>
                            <Button onClick={handleCreate} className="bg-emerald-600 hover:bg-emerald-700 text-white gap-2 shrink-0 cursor-pointer">
                                <Plus className="w-4 h-4" /> Přidat
                            </Button>
                        </div>

                        {loadError && (
                            <Card className="border-red-500/30 bg-red-500/5">
                                <CardContent className="py-4 flex items-center gap-3 text-red-500">
                                    <AlertTriangle className="w-5 h-5 shrink-0" />
                                    <span className="text-sm">{loadError}</span>
                                </CardContent>
                            </Card>
                        )}

                        {isLoading ? (
                            <div className="space-y-3">{[1, 2, 3, 4, 5].map((i) => <RecordSkeleton key={i} />)}</div>
                        ) : !debouncedQuery ? (
                            <Card className="border-white/20 dark:border-zinc-700/50 bg-white/10 dark:bg-zinc-800/30">
                                <CardContent className="py-10 text-center text-muted-foreground text-sm">
                                    Zadejte alespoň 2 znaky pro zobrazení záznamů
                                </CardContent>
                            </Card>
                        ) : currentFiltered.length === 0 ? (
                            <Card className="border-white/20 dark:border-zinc-700/50 bg-white/10 dark:bg-zinc-800/30">
                                <CardContent className="py-12 text-center">
                                    <Database className="w-10 h-10 mx-auto mb-3 text-muted-foreground" />
                                    <p className="text-muted-foreground">Pro „{debouncedQuery}" nebyly nalezeny žádné záznamy.</p>
                                    <Button variant="ghost" size="sm" className="mt-3 cursor-pointer" onClick={() => { setSearchQuery(""); setDebouncedQuery(""); }}>
                                        Zrušit filtr
                                    </Button>
                                </CardContent>
                            </Card>
                        ) : (
                            <>
                                <div className="space-y-3">
                                    {activeTab === "studenti" && filteredStudents.map((s) => (
                                        <StudentCard key={s._id} student={s} groups={groups} isLoggedIn={isLoggedIn} onEdit={() => handleEdit(s)} onDelete={() => handleDelete(s)} />
                                    ))}
                                    {activeTab === "skupiny" && filteredGroups.map((g) => (
                                        <GroupCard key={g._id} group={g} isLoggedIn={isLoggedIn} onEdit={() => handleEdit(g)} onDelete={() => handleDelete(g)} />
                                    ))}
                                    {activeTab === "ucitele" && filteredTeachers.map((t) => (
                                        <TeacherCard key={t._id} teacher={t} isLoggedIn={isLoggedIn} onEdit={() => handleEdit(t)} onDelete={() => handleDelete(t)} />
                                    ))}
                                </div>
                                {debouncedQuery && currentFiltered.length < totalCount && (
                                    <p className="text-sm text-muted-foreground text-center">
                                        Zobrazeno {currentFiltered.length} z {totalCount} záznamů
                                    </p>
                                )}
                            </>
                        )}
                    </>
                )}
            </div>

            {/* Dialogs */}
            <StudentDialog open={showStudentDialog} mode={dialogMode} initial={editingStudent} isSaving={isSaving} serverError={dialogError} groups={groups} onClose={() => setShowStudentDialog(false)} onSave={handleSaveStudent} />
            <GroupDialog open={showGroupDialog} mode={dialogMode} initial={editingGroup} isSaving={isSaving} serverError={dialogError} onClose={() => setShowGroupDialog(false)} onSave={handleSaveGroup} />
            <TeacherDialog open={showTeacherDialog} mode={dialogMode} initial={editingTeacher} isSaving={isSaving} serverError={dialogError} onClose={() => setShowTeacherDialog(false)} onSave={handleSaveTeacher} />
            <DeleteConfirmDialog open={showDeleteDialog} name={deletingItem?.name || ""} isSaving={isSaving} serverError={dialogError} onClose={() => setShowDeleteDialog(false)} onConfirm={handleConfirmDelete} />
        </div>
    );
}
