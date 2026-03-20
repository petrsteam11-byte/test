"use client";

import { useState, useEffect } from "react";
import { CheckCircle, XCircle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { FieldRow, ServerErrorAlert, inputCls, type DialogMode } from "./shared";
import type { Teacher } from "@/lib/api/types";

interface TeacherDialogProps {
    open: boolean;
    mode: DialogMode;
    initial: Teacher | null;
    isSaving: boolean;
    serverError: string | null;
    onClose: () => void;
    onSave: (data: Partial<Teacher>) => Promise<void>;
}

export function TeacherDialog({ open, mode, initial, isSaving, serverError, onClose, onSave }: TeacherDialogProps) {
    const [fullname, setFullname] = useState("");
    const [email, setEmail] = useState("");
    const [username, setUsername] = useState("");
    const [here, setHere] = useState(true);
    const [phones, setPhones] = useState("");

    useEffect(() => {
        if (open) {
            setFullname(initial?.skolaAcc?.fullname || "");
            setEmail(initial?.skolaAcc?.email || "");
            setUsername((initial?.skolaAcc as any)?.username || "");
            setHere(initial?.here ?? true);
            setPhones(initial?.skolaAcc?.phones?.join(", ") || "");
        }
    }, [open, initial]);

    const handleSubmit = async () => {
        const phonesArr = phones.split(",").map((p) => parseInt(p.trim(), 10)).filter((n) => !isNaN(n));
        const data: Partial<Teacher> = {
            here,
            skolaAcc: {
                fullname,
                email,
                bakaID: username,
                ...(phonesArr.length > 0 && { phones: phonesArr }),
            },
        };
        await onSave(data);
    };

    const btnBase = "flex-1 py-2 px-3 rounded-lg border text-sm font-medium transition-all cursor-pointer";

    return (
        <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
            <DialogContent className="max-w-md">
                <DialogHeader>
                    <DialogTitle>{mode === "create" ? "Přidat učitele" : "Upravit učitele"}</DialogTitle>
                    <DialogDescription>
                        {mode === "create" ? "Vyplňte údaje nového učitele" : "Upravte údaje učitele"}
                    </DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                    <FieldRow label="Celé jméno *">
                        <Input value={fullname} onChange={(e) => setFullname(e.target.value)} placeholder="Ing. Jan Novák" className={inputCls} />
                    </FieldRow>
                    <FieldRow label="Email *">
                        <Input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="jan.novak@spse.cz" className={inputCls} />
                    </FieldRow>
                    <FieldRow label="Uživatelské jméno">
                        <Input value={username} onChange={(e) => setUsername(e.target.value)} placeholder="novakj" className={inputCls} />
                    </FieldRow>
                    <FieldRow label="Stav">
                        <div className="flex gap-2">
                            <button type="button" onClick={() => setHere(true)} className={`${btnBase} ${here ? "bg-emerald-500/10 border-emerald-500/50 text-emerald-600 dark:text-emerald-400" : "border-gray-200/60 dark:border-zinc-700/50 text-muted-foreground hover:border-emerald-500/30"}`}>
                                <CheckCircle className="w-4 h-4 inline mr-1.5" />Aktivní
                            </button>
                            <button type="button" onClick={() => setHere(false)} className={`${btnBase} ${!here ? "bg-red-500/10 border-red-500/50 text-red-600 dark:text-red-400" : "border-gray-200/60 dark:border-zinc-700/50 text-muted-foreground hover:border-red-500/30"}`}>
                                <XCircle className="w-4 h-4 inline mr-1.5" />Neaktivní
                            </button>
                        </div>
                    </FieldRow>
                    <FieldRow label="Telefony (čísla oddělená čárkou)">
                        <Input value={phones} onChange={(e) => setPhones(e.target.value)} placeholder="608123456, 377123456" className={inputCls} />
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
