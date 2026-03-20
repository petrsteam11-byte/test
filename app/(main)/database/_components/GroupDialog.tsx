"use client";

import { useState, useEffect } from "react";
import { GraduationCap, Users, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { FieldRow, ServerErrorAlert, inputCls, type DialogMode } from "./shared";
import type { Group } from "@/lib/api/types";

interface GroupDialogProps {
    open: boolean;
    mode: DialogMode;
    initial: Group | null;
    isSaving: boolean;
    serverError: string | null;
    onClose: () => void;
    onSave: (data: Partial<Group>) => Promise<void>;
}

export function GroupDialog({ open, mode, initial, isSaving, serverError, onClose, onSave }: GroupDialogProps) {
    const [identifier, setIdentifier] = useState("");
    const [fullname, setFullname] = useState("");
    const [trida, setTrida] = useState(false);
    const [head, setHead] = useState("");
    const [ucebna, setUcebna] = useState("");
    const [obor, setObor] = useState("");

    useEffect(() => {
        if (open) {
            setIdentifier(initial?.identifier || "");
            setFullname(initial?.fullname || "");
            setTrida(initial?.trida ?? false);
            setHead(initial?.head || "");
            setUcebna(initial?.ucebna || "");
            setObor(initial?.obor || "");
        }
    }, [open, initial]);

    const handleSubmit = async () => {
        const data: Partial<Group> = {
            identifier: identifier.trim(),
            fullname: fullname.trim(),
            trida,
            ...(head.trim() && { head: head.trim() }),
            ...(ucebna.trim() && { ucebna: ucebna.trim() }),
            ...(obor.trim() && { obor: obor.trim() }),
        };
        await onSave(data);
    };

    const btnBase = "flex-1 py-2 px-3 rounded-lg border text-sm font-medium transition-all cursor-pointer";

    return (
        <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
            <DialogContent className="max-w-md">
                <DialogHeader>
                    <DialogTitle>{mode === "create" ? "Přidat skupinu" : "Upravit skupinu"}</DialogTitle>
                    <DialogDescription>
                        {mode === "create" ? "Vyplňte údaje nové skupiny nebo třídy" : "Upravte údaje skupiny"}
                    </DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                    <FieldRow label="Identifikátor *">
                        <Input value={identifier} onChange={(e) => setIdentifier(e.target.value)} placeholder="4I" className={inputCls} disabled={mode === "edit"} />
                        <p className="text-xs text-muted-foreground">Krátký kód skupiny (např. 4I, AN, B3)</p>
                    </FieldRow>
                    <FieldRow label="Celý název *">
                        <Input value={fullname} onChange={(e) => setFullname(e.target.value)} placeholder="4.I" className={inputCls} />
                    </FieldRow>
                    <FieldRow label="Typ">
                        <div className="flex gap-2">
                            <button type="button" onClick={() => setTrida(true)} className={`${btnBase} ${trida ? "bg-emerald-500/10 border-emerald-500/50 text-emerald-600 dark:text-emerald-400" : "border-gray-200/60 dark:border-zinc-700/50 text-muted-foreground hover:border-emerald-500/30"}`}>
                                <GraduationCap className="w-4 h-4 inline mr-1.5" />Třída
                            </button>
                            <button type="button" onClick={() => setTrida(false)} className={`${btnBase} ${!trida ? "bg-blue-500/10 border-blue-500/50 text-blue-600 dark:text-blue-400" : "border-gray-200/60 dark:border-zinc-700/50 text-muted-foreground hover:border-blue-500/30"}`}>
                                <Users className="w-4 h-4 inline mr-1.5" />Skupina
                            </button>
                        </div>
                    </FieldRow>
                    <FieldRow label="Třídní učitel">
                        <Input value={head} onChange={(e) => setHead(e.target.value)} placeholder="Ing. Novák" className={inputCls} />
                    </FieldRow>
                    <FieldRow label="Učebna">
                        <Input value={ucebna} onChange={(e) => setUcebna(e.target.value)} placeholder="A201" className={inputCls} />
                    </FieldRow>
                    {trida && (
                        <FieldRow label="Obor">
                            <Input value={obor} onChange={(e) => setObor(e.target.value)} placeholder="Informační technologie" className={inputCls} />
                        </FieldRow>
                    )}
                    {serverError && <ServerErrorAlert message={serverError} />}
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={onClose} disabled={isSaving}>Zrušit</Button>
                    <Button
                        onClick={handleSubmit}
                        disabled={isSaving || !identifier.trim() || !fullname.trim()}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white"
                    >
                        {isSaving && <RefreshCw className="w-4 h-4 animate-spin mr-2" />}
                        {mode === "create" ? "Přidat" : "Uložit"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
