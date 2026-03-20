"use client";

import { useState } from "react";
import { Mail, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

interface DeleteAccountDialogProps {
    onRequestCode: () => Promise<void>;
    onConfirm: (code: string) => Promise<void>;
}

export function DeleteAccountDialog({ onRequestCode, onConfirm }: DeleteAccountDialogProps) {
    const [open, setOpen] = useState(false);
    const [codeSent, setCodeSent] = useState(false);
    const [code, setCode] = useState("");
    const [error, setError] = useState("");

    const handleClose = (v: boolean) => {
        setOpen(v);
        if (!v) { setCodeSent(false); setCode(""); setError(""); }
    };

    const handleRequestCode = async () => {
        setError("");
        try {
            await onRequestCode();
            setCodeSent(true);
        } catch (err: any) {
            setError(err?.message || "Nepodařilo se odeslat kód");
        }
    };

    const handleConfirm = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");
        if (!code) { setError("Zadejte ověřovací kód"); return; }
        await onConfirm(code);
    };

    return (
        <Dialog open={open} onOpenChange={handleClose}>
            <DialogTrigger asChild>
                <Button variant="destructive" className="w-full cursor-pointer">
                    <Trash2 className="mr-2 h-4 w-4" />
                    Smazat účet
                </Button>
            </DialogTrigger>
            <DialogContent className="w-[95vw] max-w-md mx-auto">
                <DialogHeader>
                    <DialogTitle className="text-red-500">Smazat účet</DialogTitle>
                    <DialogDescription>
                        {codeSent
                            ? "Ověřovací kód byl odeslán na váš email. Zadejte ho níže pro potvrzení smazání účtu."
                            : "Tato akce je nevratná. Klikněte na tlačítko níže pro odeslání ověřovacího kódu na váš email."}
                    </DialogDescription>
                </DialogHeader>

                {!codeSent ? (
                    <div className="space-y-4">
                        <Button type="button" variant="destructive" onClick={handleRequestCode} className="w-full cursor-pointer">
                            <Mail className="mr-2 h-4 w-4" />
                            Odeslat ověřovací kód
                        </Button>
                        {error && <p className="text-sm text-red-500">{error}</p>}
                    </div>
                ) : (
                    <form onSubmit={handleConfirm}>
                        <div className="space-y-4">
                            <div>
                                <Label htmlFor="deleteCode">Ověřovací kód z emailu</Label>
                                <Input
                                    id="deleteCode"
                                    type="text"
                                    value={code}
                                    onChange={(e) => setCode(e.target.value)}
                                    placeholder="Zadejte kód"
                                    required
                                    autoFocus
                                />
                            </div>
                            {error && <p className="text-sm text-red-500">{error}</p>}
                        </div>
                        <DialogFooter className="mt-4">
                            <Button type="submit" variant="destructive" className="w-full sm:w-auto cursor-pointer">
                                Smazat účet navždy
                            </Button>
                        </DialogFooter>
                    </form>
                )}
            </DialogContent>
        </Dialog>
    );
}
