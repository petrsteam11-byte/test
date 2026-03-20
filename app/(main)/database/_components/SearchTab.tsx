"use client";

import { useState, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { Search, Users, GraduationCap, User, MapPin, BookOpen, Mail, ArrowRight } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { StudentCardSkeleton, ClassCardSkeleton, SearchFormSkeleton } from "@/components/ui/skeleton";
import type { Student, Group } from "@/lib/api/types";

type SearchResultType = "student" | "class";
interface SearchResult {
    type: SearchResultType;
    data: Student | Group;
}

const RESULTS_PER_PAGE = 20;

function SearchClassCard({
    classData,
    studentCount,
    onClick,
}: {
    classData: Group;
    studentCount: number;
    onClick: () => void;
}) {
    const studentLabel = studentCount === 1 ? "student" : studentCount < 5 ? "studenti" : "studentů";
    return (
        <Card
            className="cursor-pointer border-white/20 dark:border-zinc-700/50 bg-white/10 dark:bg-zinc-800/30 backdrop-blur-lg hover:border-emerald-500/30 transition-all group"
            onClick={onClick}
        >
            <CardContent className="py-4">
                <div className="flex items-center justify-between gap-4">
                    <div className="flex items-start gap-4">
                        <div className="p-3 rounded-xl bg-emerald-500/20 dark:bg-emerald-500/10 shrink-0">
                            <GraduationCap className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
                        </div>
                        <div className="space-y-2">
                            <div>
                                <h3 className="font-bold text-xl">{classData.fullname}</h3>
                                <p className="text-sm text-muted-foreground">Třída · {studentCount} {studentLabel}</p>
                            </div>
                            <div className="flex flex-wrap gap-3 text-sm text-muted-foreground">
                                {classData.head && <span className="flex items-center gap-1.5"><User className="w-4 h-4" />{classData.head}</span>}
                                {classData.ucebna && <span className="flex items-center gap-1.5"><MapPin className="w-4 h-4" />{classData.ucebna}</span>}
                                {classData.obor && <span className="flex items-center gap-1.5"><BookOpen className="w-4 h-4" />{classData.obor}</span>}
                            </div>
                        </div>
                    </div>
                    <ArrowRight className="w-5 h-5 text-muted-foreground group-hover:text-foreground group-hover:translate-x-1 transition-all shrink-0" />
                </div>
            </CardContent>
        </Card>
    );
}

function SearchStudentCard({
    student,
    allGroups,
    onClassClick,
}: {
    student: Student;
    allGroups: Group[];
    onClassClick: (identifier: string) => void;
}) {
    if (!student.skolaAcc) return null;
    const { skolaAcc } = student;
    const studentGroups = allGroups.filter((g) => skolaAcc.skupiny?.includes(g.identifier));
    const studentClass = studentGroups.find((g) => g.trida === true);
    const otherGroups = studentGroups.filter((g) => g.trida !== true);

    return (
        <Card className="border-white/20 dark:border-zinc-700/50 bg-white/10 dark:bg-zinc-800/30 backdrop-blur-lg">
            <CardContent className="py-4">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div className="flex-1 space-y-2">
                        <div className="flex items-start gap-3">
                            <Users className="h-5 w-5 mt-1 text-muted-foreground shrink-0" />
                            <div className="flex-1 min-w-0">
                                <h3 className="font-semibold text-lg">{skolaAcc.fullname}</h3>
                                <div className="flex flex-wrap items-center gap-2 mt-1">
                                    <Badge variant="outline" className="font-mono text-xs">{skolaAcc.bakaID}</Badge>
                                    {studentClass && (
                                        <Badge
                                            variant="default"
                                            className="text-xs cursor-pointer hover:bg-primary/80 transition-colors"
                                            onClick={(e) => { e.stopPropagation(); onClassClick(studentClass.identifier); }}
                                        >
                                            {studentClass.fullname}
                                        </Badge>
                                    )}
                                    {otherGroups.slice(0, 2).map((skupina) => (
                                        <Badge key={skupina._id} variant="secondary" className="text-xs">{skupina.fullname}</Badge>
                                    ))}
                                    {otherGroups.length > 2 && <Badge variant="secondary" className="text-xs">+{otherGroups.length - 2}</Badge>}
                                </div>
                            </div>
                        </div>
                        <div className="flex items-center gap-3 text-sm text-muted-foreground pl-8">
                            <Mail className="h-4 w-4" />
                            <span className="break-all">{skolaAcc.email}</span>
                        </div>
                    </div>
                    <div className="flex flex-wrap gap-2 items-center">
                        {student.discord && <Badge variant="default" className="bg-indigo-600">Discord</Badge>}
                        {student.apiAcc && <Badge variant="default" className="bg-emerald-600">API: {student.apiAcc.identifier}</Badge>}
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}

export function SearchTab({
    allStudents,
    allGroups,
    isLoadingData,
}: {
    allStudents: Student[];
    allGroups: Group[];
    isLoadingData: boolean;
}) {
    const router = useRouter();
    const [searchQuery, setSearchQuery] = useState("");
    const [debouncedQuery, setDebouncedQuery] = useState("");
    const [currentPage, setCurrentPage] = useState(1);

    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedQuery(searchQuery.trim().length >= 2 ? searchQuery.trim() : "");
            setCurrentPage(1);
        }, 400);
        return () => clearTimeout(timer);
    }, [searchQuery]);

    useEffect(() => {
        if (currentPage > 1) window.scrollTo({ top: 0, behavior: "smooth" });
    }, [currentPage]);

    const searchResults = useMemo<SearchResult[]>(() => {
        if (!debouncedQuery) return [];
        const query = debouncedQuery.toLowerCase();
        const results: SearchResult[] = [];

        allGroups
            .filter((g) => g.trida && (g.fullname.toLowerCase().includes(query) || g.identifier.toLowerCase().includes(query)))
            .forEach((g) => results.push({ type: "class", data: g }));

        allStudents
            .filter((s) => {
                if (!s.skolaAcc) return false;
                const { fullname, email, bakaID } = s.skolaAcc;
                if (
                    fullname.toLowerCase().includes(query) ||
                    email.toLowerCase().includes(query) ||
                    (bakaID?.toLowerCase() || "").includes(query)
                ) return true;
                if (s.skolaAcc.skupiny?.length) {
                    return allGroups.some(
                        (g) => s.skolaAcc!.skupiny!.includes(g.identifier) &&
                            (g.fullname.toLowerCase().includes(query) || g.identifier.toLowerCase().includes(query))
                    );
                }
                return false;
            })
            .forEach((s) => results.push({ type: "student", data: s }));

        return results;
    }, [debouncedQuery, allStudents, allGroups]);

    const studentCountByClass = useMemo(
        () => (classIdentifier: string) =>
            allStudents.filter((s) => s.skolaAcc?.skupiny?.includes(classIdentifier)).length,
        [allStudents]
    );

    const totalPages = Math.ceil(searchResults.length / RESULTS_PER_PAGE);
    const currentResults = searchResults.slice((currentPage - 1) * RESULTS_PER_PAGE, currentPage * RESULTS_PER_PAGE);
    const classCount = searchResults.filter((r) => r.type === "class").length;
    const studentCount = searchResults.filter((r) => r.type === "student").length;
    const hasSearched = debouncedQuery.length >= 2;

    if (isLoadingData) {
        return (
            <div className="space-y-4">
                <SearchFormSkeleton />
                <div className="space-y-3">
                    <ClassCardSkeleton />
                    <StudentCardSkeleton />
                    <StudentCardSkeleton />
                    <StudentCardSkeleton />
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                    type="text"
                    placeholder="Hledat studenty nebo třídy (jméno, email, Bakaláři ID, název třídy)..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-9 text-base"
                />
                {searchQuery !== debouncedQuery && searchQuery.length >= 2 && (
                    <div className="absolute right-3 top-1/2 -translate-y-1/2">
                        <div className="h-4 w-4 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                    </div>
                )}
            </div>

            {!hasSearched && (
                <Card className="border-white/20 dark:border-zinc-700/50 bg-white/10 dark:bg-zinc-800/30">
                    <CardContent className="py-10 text-center text-muted-foreground text-sm">
                        Zadejte alespoň 2 znaky pro zahájení vyhledávání
                    </CardContent>
                </Card>
            )}

            {hasSearched && (
                <div className="space-y-4">
                    <div className="flex items-center justify-between flex-wrap gap-2">
                        <h2 className="text-lg font-semibold">Výsledky vyhledávání</h2>
                        <div className="flex gap-2">
                            {classCount > 0 && (
                                <Badge variant="default" className="bg-emerald-600">
                                    {classCount} {classCount === 1 ? "třída" : classCount < 5 ? "třídy" : "tříd"}
                                </Badge>
                            )}
                            {studentCount > 0 && (
                                <Badge variant="secondary">
                                    {studentCount} {studentCount === 1 ? "student" : studentCount < 5 ? "studenti" : "studentů"}
                                </Badge>
                            )}
                        </div>
                    </div>

                    {searchResults.length === 0 ? (
                        <Card className="border-white/20 dark:border-zinc-700/50 bg-white/10 dark:bg-zinc-800/30">
                            <CardContent className="py-8 text-center text-muted-foreground">
                                Nebyly nalezeny žádné výsledky
                            </CardContent>
                        </Card>
                    ) : (
                        <>
                            <div className="space-y-3">
                                {currentResults.map((result, index) => {
                                    if (result.type === "class") {
                                        const classData = result.data as Group;
                                        return (
                                            <SearchClassCard
                                                key={`class-${classData._id || classData.identifier}`}
                                                classData={classData}
                                                studentCount={studentCountByClass(classData.identifier)}
                                                onClick={() => router.push(`/class/${classData.identifier}`)}
                                            />
                                        );
                                    }
                                    const student = result.data as Student;
                                    return (
                                        <SearchStudentCard
                                            key={`student-${student._id || index}`}
                                            student={student}
                                            allGroups={allGroups}
                                            onClassClick={(id) => router.push(`/class/${id}`)}
                                        />
                                    );
                                })}
                            </div>

                            {totalPages > 1 && (
                                <div className="flex items-center justify-center gap-2 pt-4">
                                    <Button variant="outline" size="sm" onClick={() => setCurrentPage((p) => Math.max(1, p - 1))} disabled={currentPage === 1}>
                                        Předchozí
                                    </Button>
                                    <div className="flex items-center gap-1">
                                        {Array.from({ length: totalPages }, (_, i) => i + 1)
                                            .filter((page) => page === 1 || page === totalPages || Math.abs(page - currentPage) <= 1)
                                            .map((page, index, array) => {
                                                const showDots = array[index - 1] && page - array[index - 1] > 1;
                                                return (
                                                    <div key={page} className="flex items-center gap-1">
                                                        {showDots && <span className="px-2 text-muted-foreground">...</span>}
                                                        <Button
                                                            variant={currentPage === page ? "default" : "outline"}
                                                            size="sm"
                                                            onClick={() => setCurrentPage(page)}
                                                            className="min-w-10"
                                                        >
                                                            {page}
                                                        </Button>
                                                    </div>
                                                );
                                            })}
                                    </div>
                                    <Button variant="outline" size="sm" onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages}>
                                        Další
                                    </Button>
                                </div>
                            )}
                        </>
                    )}
                </div>
            )}
        </div>
    );
}
