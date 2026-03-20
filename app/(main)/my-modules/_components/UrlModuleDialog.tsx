"use client";

import { useState, useEffect } from "react";
import { RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ErrorBox } from "@/components/shared/ErrorBox";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogFooter,
} from "@/components/ui/dialog";
import type { ModuleMeta } from "@/lib/types/modules";

interface UrlModuleDialogProps {
    open: boolean;
    editingModule: ModuleMeta | null;
    pendingAccountIdentifier: string;
    onClose: () => void;
    onSaved: () => void;
}

export function UrlModuleDialog({
    open,
    editingModule,
    pendingAccountIdentifier,
    onClose,
    onSaved,
}: UrlModuleDialogProps) {
    const [name, setName] = useState("");
    const [url, setUrl] = useState("");
    const [error, setError] = useState<string | null>(null);
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        if (open) {
            setName(editingModule?.name ?? "");
            setUrl(editingModule?.url ?? "");
            setError(null);
        }
    }, [open, editingModule]);

    const handleSave = async () => {
        if (!name.trim()) { setError("Název je povinný."); return; }
        if (!url.trim()) { setError("URL je povinná."); return; }
        try { new URL(url); } catch { setError("Zadejte platnou URL včetně protokolu (https://)."); return; }

        setIsSaving(true);
        setError(null);
        try {
            const res = await fetch("/api/modules", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    id: editingModule?._id,
                    name: name.trim(),
                    type: "url",
                    url: url.trim(),
                    accountIdentifier: editingModule?.accountIdentifier ?? pendingAccountIdentifier,
                }),
            });
            if (res.ok) { onSaved(); onClose(); }
            else { const d = await res.json(); setError(d.error ?? "Chyba při ukládání."); }
        } catch {
            setError("Nepodařilo se připojit k serveru.");
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={(v) => { if (!v) onClose(); }}>
            <DialogContent className="max-w-sm">
                <DialogHeader>
                    <DialogTitle>{editingModule ? "Upravit URL modul" : "Propojit existující web"}</DialogTitle>
                    <DialogDescription>Zadejte název a adresu webové stránky</DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                    <div className="space-y-1.5">
                        <Label>Název</Label>
                        <Input
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Název modulu"
                            className="bg-white/50 dark:bg-zinc-800/50"
                        />
                    </div>
                    <div className="space-y-1.5">
                        <Label>URL</Label>
                        <Input
                            value={url}
                            onChange={(e) => setUrl(e.target.value)}
                            placeholder="https://example.com"
                            type="url"
                            className="bg-white/50 dark:bg-zinc-800/50"
                        />
                    </div>
                    {error && <ErrorBox message={error} />}
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={onClose} disabled={isSaving}>Zrušit</Button>
                    <Button onClick={handleSave} disabled={isSaving} className="bg-emerald-600 hover:bg-emerald-700 text-white">
                        {isSaving && <RefreshCw className="w-4 h-4 animate-spin mr-2" />}
                        {editingModule ? "Uložit" : "Přidat"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
