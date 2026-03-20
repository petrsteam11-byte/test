"use client";

import { useState, useEffect } from "react";
import { RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { FieldRow, ServerErrorAlert, inputCls, type DialogMode } from "./shared";
import type { Student, Group } from "@/lib/api/types";

interface StudentDialogProps {
    open: boolean;
    mode: DialogMode;
    initial: Student | null;
    isSaving: boolean;
    serverError: string | null;
    groups: Group[];
    onClose: () => void;
    onSave: (data: Partial<Student>) => Promise<void>;
}

export function StudentDialog({ open, mode, initial, isSaving, serverError, groups, onClose, onSave }: StudentDialogProps) {
    const [fullname, setFullname] = useState("");
    const [email, setEmail] = useState("");
    const [bakaID, setBakaID] = useState("");
    const [skupiny, setSkupiny] = useState("");
    const [discord, setDiscord] = useState("");
    const [displayName, setDisplayName] = useState("");

    useEffect(() => {
        if (open) {
            setFullname(initial?.skolaAcc?.fullname || "");
            setEmail(initial?.skolaAcc?.email || "");
            setBakaID(initial?.skolaAcc?.bakaID || "");
            setSkupiny(initial?.skolaAcc?.skupiny?.join(", ") || "");
            setDiscord(initial?.discord || "");
            setDisplayName(initial?.displayName || "");
        }
    }, [open, initial]);

    const handleSubmit = async () => {
        const skupinyArr = skupiny.split(",").map((s) => s.trim()).filter(Boolean);
        const data: Partial<Student> = {
            skolaAcc: {
                fullname,
                email,
                bakaID,
                ...(skupinyArr.length > 0 && { skupiny: skupinyArr }),
            },
            ...(discord.trim() && { discord: discord.trim() }),
            ...(displayName.trim() && { displayName: displayName.trim() }),
        };
        await onSave(data);
    };

    const availableClasses = groups.filter((g) => g.trida).slice(0, 6).map((g) => g.identifier).join(", ");

    return (
        <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
            <DialogContent className="max-w-md">
                <DialogHeader>
                    <DialogTitle>{mode === "create" ? "Přidat studenta" : "Upravit studenta"}</DialogTitle>
                    <DialogDescription>
                        {mode === "create" ? "Vyplňte údaje nového studenta" : "Upravte údaje studenta"}
                    </DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                    <FieldRow label="Celé jméno *">
                        <Input value={fullname} onChange={(e) => setFullname(e.target.value)} placeholder="Jan Novák" className={inputCls} />
                    </FieldRow>
                    <FieldRow label="Email *">
                        <Input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="jan.novak@spse.cz" className={inputCls} />
                    </FieldRow>
                    <FieldRow label="Bakaláři ID">
                        <Input value={bakaID} onChange={(e) => setBakaID(e.target.value)} placeholder="NOVA001" className={inputCls} />
                    </FieldRow>
                    <FieldRow label="Skupiny (identifikátory oddělené čárkou)">
                        <Input value={skupiny} onChange={(e) => setSkupiny(e.target.value)} placeholder="4I, AN, B3" className={inputCls} />
                        {groups.length > 0 && (
                            <p className="text-xs text-muted-foreground mt-1">
                                Dostupné třídy: {availableClasses}
                                {groups.filter((g) => g.trida).length > 6 && " …"}
                            </p>
                        )}
                    </FieldRow>
                    <FieldRow label="Discord ID">
                        <Input value={discord} onChange={(e) => setDiscord(e.target.value)} placeholder="123456789012345678" className={inputCls} />
                    </FieldRow>
                    <FieldRow label="Zobrazované jméno">
                        <Input value={displayName} onChange={(e) => setDisplayName(e.target.value)} placeholder="J. Novák" className={inputCls} />
                    </FieldRow>
                    {serverError && <ServerErrorAlert message={serverError} />}
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={onClose} disabled={isSaving}>Zrušit</Button>
                    <Button
                        onClick={handleSubmit}
                        disabled={isSaving || !fullname.trim() || !email.trim()}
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
