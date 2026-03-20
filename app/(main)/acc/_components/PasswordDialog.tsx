"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

interface PasswordDialogProps {
    onSave: (oldPassword: string, newPassword: string) => Promise<void>;
}

export function PasswordDialog({ onSave }: PasswordDialogProps) {
    const [open, setOpen] = useState(false);
    const [oldPassword, setOldPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [error, setError] = useState("");

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");
        if (newPassword !== confirmPassword) { setError("Hesla se neshodují"); return; }
        await onSave(oldPassword, newPassword);
        setOpen(false);
        setOldPassword(""); setNewPassword(""); setConfirmPassword("");
    };

    return (
        <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) setError(""); }}>
            <DialogTrigger asChild>
                <Button variant="outline" className="w-full cursor-pointer">Změnit heslo</Button>
            </DialogTrigger>
            <DialogContent className="w-[95vw] max-w-md mx-auto">
                <DialogHeader>
                    <DialogTitle>Změnit heslo</DialogTitle>
                    <DialogDescription>Zadejte staré a nové heslo</DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit}>
                    <div className="space-y-4">
                        <div>
                            <Label htmlFor="oldPassword">Staré heslo</Label>
                            <Input id="oldPassword" type="password" value={oldPassword} onChange={(e) => setOldPassword(e.target.value)} required />
                        </div>
                        <div>
                            <Label htmlFor="newPassword">Nové heslo</Label>
                            <Input id="newPassword" type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required />
                        </div>
                        <div>
                            <Label htmlFor="confirmPassword">Potvrdit heslo</Label>
                            <Input id="confirmPassword" type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required />
                        </div>
                        {error && <p className="text-sm text-red-500">{error}</p>}
                    </div>
                    <DialogFooter className="mt-4">
                        <Button type="submit" className="w-full sm:w-auto cursor-pointer">Změnit heslo</Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
