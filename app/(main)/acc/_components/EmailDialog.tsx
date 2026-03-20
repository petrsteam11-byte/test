"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

interface EmailDialogProps {
    onSave: (newEmail: string, password: string) => Promise<void>;
}

export function EmailDialog({ onSave }: EmailDialogProps) {
    const [open, setOpen] = useState(false);
    const [newEmail, setNewEmail] = useState("");
    const [password, setPassword] = useState("");

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        await onSave(newEmail, password);
        setOpen(false);
        setNewEmail("");
        setPassword("");
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button variant="outline" className="w-full sm:w-auto whitespace-nowrap cursor-pointer">Změnit email</Button>
            </DialogTrigger>
            <DialogContent className="w-[95vw] max-w-md mx-auto">
                <DialogHeader>
                    <DialogTitle>Změnit email</DialogTitle>
                    <DialogDescription>Pro změnu emailu zadejte nový email a heslo</DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit}>
                    <div className="space-y-4">
                        <div>
                            <Label htmlFor="newEmail">Nový email</Label>
                            <Input id="newEmail" type="email" value={newEmail} onChange={(e) => setNewEmail(e.target.value)} required />
                        </div>
                        <div>
                            <Label htmlFor="emailPassword">Heslo</Label>
                            <Input id="emailPassword" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
                        </div>
                    </div>
                    <DialogFooter className="mt-4">
                        <Button type="submit" className="w-full sm:w-auto cursor-pointer">Uložit</Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
