"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { spi } from "@/lib/api/sdk";
import { useModules } from "@/lib/hooks/useModules";
import { useModuleAccounts } from "@/lib/hooks/useModuleAccounts";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AuthGate } from "@/components/shared/AuthGate";
import { ModuleCard, ModuleSkeleton } from "./_components/ModuleCard";
import { ModuleAccountRow } from "./_components/ModuleAccountRow";
import { CreateModuleWizard } from "./_components/CreateModuleWizard";
import { UrlModuleDialog } from "./_components/UrlModuleDialog";
import { DeleteModuleDialog } from "./_components/DeleteModuleDialog";
import { LayoutDashboard, Plus, UserCog, RefreshCw } from "lucide-react";
import type { ModuleMeta } from "@/lib/types/modules";

export default function MyModulesPage() {
    const router = useRouter();

    const [isAuthChecking, setIsAuthChecking] = useState(true);
    const [isLoggedIn, setIsLoggedIn] = useState(false);

    const { modules, isLoading, refresh: refreshModules, deleteModule } = useModules();
    const { accounts, isLoading: isLoadingAccounts, refresh: refreshAccounts, deleteAccount } = useModuleAccounts();

    const [showWizard, setShowWizard] = useState(false);
    const [showUrlDialog, setShowUrlDialog] = useState(false);
    const [showDeleteDialog, setShowDeleteDialog] = useState(false);
    const [editingModule, setEditingModule] = useState<ModuleMeta | null>(null);
    const [deletingModule, setDeletingModule] = useState<ModuleMeta | null>(null);
    const [pendingAccountIdentifier, setPendingAccountIdentifier] = useState("");

    useEffect(() => {
        const check = async () => {
            try {
                await spi.udm.getProfile();
                setIsLoggedIn(true);
            } catch {
                setIsLoggedIn(false);
            } finally {
                setIsAuthChecking(false);
            }
        };
        check();
        window.addEventListener("authStateChanged", check);
        return () => window.removeEventListener("authStateChanged", check);
    }, []);

    useEffect(() => {
        if (!isAuthChecking && isLoggedIn) {
            refreshModules();
            refreshAccounts();
        }
    }, [isAuthChecking, isLoggedIn, refreshModules, refreshAccounts]);

    const openEdit = (m: ModuleMeta) => {
        if (m.type === "code") {
            router.push(`/editor/code?id=${m._id}`);
        } else {
            setEditingModule(m);
            setPendingAccountIdentifier("");
            setShowUrlDialog(true);
        }
    };

    const openModule = (m: ModuleMeta) => {
        if (m.type === "code") router.push(`/editor/code?id=${m._id}`);
        else if (m.url) window.open(m.url, "_blank", "noopener,noreferrer");
    };

    const handleCodeCreate = (accountIdentifier: string) =>
        router.push(`/editor/code?account=${encodeURIComponent(accountIdentifier)}`);

    const handleUrlCreate = (accountIdentifier: string) => {
        setPendingAccountIdentifier(accountIdentifier);
        setEditingModule(null);
        setShowUrlDialog(true);
    };

    const handleVisualCreate = (accountIdentifier: string) =>
        router.push(`/editor?account=${encodeURIComponent(accountIdentifier)}`);

    if (isAuthChecking) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <RefreshCw className="w-5 h-5 animate-spin text-muted-foreground" />
            </div>
        );
    }

    if (!isLoggedIn) {
        return <AuthGate message="Pro správu modulů se musíte přihlásit." />;
    }

    return (
        <div className="min-h-screen py-8 px-4">
            <div className="max-w-4xl mx-auto space-y-6">

                {/* Header */}
                <div className="flex items-start justify-between flex-wrap gap-4">
                    <div>
                        <div className="flex items-center gap-3 mb-1">
                            <div className="p-2 rounded-lg bg-emerald-500/10">
                                <LayoutDashboard className="w-5 h-5 text-emerald-500" />
                            </div>
                            <h1 className="text-3xl font-bold">Moje moduly</h1>
                        </div>
                        <p className="text-muted-foreground text-sm">
                            Spravujte své webové moduly — každý s vlastním API účtem
                        </p>
                    </div>
                    <Button
                        onClick={() => setShowWizard(true)}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white gap-2 cursor-pointer"
                    >
                        <Plus className="w-4 h-4" />
                        Vytvořit modul
                    </Button>
                </div>

                {/* Modules list */}
                {isLoading ? (
                    <div className="space-y-3">{[1, 2, 3].map((i) => <ModuleSkeleton key={i} />)}</div>
                ) : modules.length === 0 ? (
                    <Card className="border-white/20 dark:border-zinc-700/50 bg-white/10 dark:bg-zinc-800/30">
                        <CardContent className="py-16 text-center space-y-4">
                            <div className="flex justify-center">
                                <div className="p-4 rounded-2xl bg-muted/30">
                                    <LayoutDashboard className="w-8 h-8 text-muted-foreground" />
                                </div>
                            </div>
                            <div>
                                <p className="font-medium mb-1">Žádné moduly</p>
                                <p className="text-sm text-muted-foreground">Vytvořte svůj první modul pomocí tlačítka výše.</p>
                            </div>
                            <Button onClick={() => setShowWizard(true)} variant="outline" className="gap-2 cursor-pointer">
                                <Plus className="w-4 h-4" /> Vytvořit modul
                            </Button>
                        </CardContent>
                    </Card>
                ) : (
                    <div className="space-y-3">
                        {modules.map((m) => (
                            <ModuleCard
                                key={m._id}
                                module={m}
                                onOpen={() => openModule(m)}
                                onEdit={() => openEdit(m)}
                                onDelete={() => { setDeletingModule(m); setShowDeleteDialog(true); }}
                            />
                        ))}
                    </div>
                )}

                {/* Module accounts section */}
                {(isLoadingAccounts || accounts.length > 0) && (
                    <div className="space-y-3 pt-2">
                        <div className="flex items-center gap-2">
                            <UserCog className="w-4 h-4 text-violet-500" />
                            <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Účty modulů</h2>
                        </div>
                        {isLoadingAccounts ? (
                            <div className="space-y-2">
                                {[1, 2].map((i) => (
                                    <div key={i} className="h-14 rounded-xl border border-white/20 dark:border-zinc-700/50 bg-muted/20 animate-pulse" />
                                ))}
                            </div>
                        ) : (
                            <div className="space-y-2">
                                {accounts.map((a) => (
                                    <ModuleAccountRow
                                        key={a.accountIdentifier}
                                        account={a}
                                        onDelete={() => deleteAccount(a.accountIdentifier)}
                                    />
                                ))}
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* Dialogs */}
            <CreateModuleWizard
                open={showWizard}
                onClose={() => setShowWizard(false)}
                onCodeCreate={handleCodeCreate}
                onUrlCreate={handleUrlCreate}
                onVisualCreate={handleVisualCreate}
            />
            <UrlModuleDialog
                open={showUrlDialog}
                editingModule={editingModule}
                pendingAccountIdentifier={pendingAccountIdentifier}
                onClose={() => { setShowUrlDialog(false); setEditingModule(null); setPendingAccountIdentifier(""); }}
                onSaved={refreshModules}
            />
            <DeleteModuleDialog
                open={showDeleteDialog}
                module={deletingModule}
                onClose={() => { setShowDeleteDialog(false); setDeletingModule(null); }}
                onDeleted={() => { deleteModule(deletingModule!._id); }}
            />
        </div>
    );
}
