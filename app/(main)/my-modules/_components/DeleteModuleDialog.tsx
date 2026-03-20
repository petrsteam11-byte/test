"use client";

import { useState } from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogFooter,
} from "@/components/ui/dialog";
import type { ModuleMeta } from "@/lib/types/modules";

interface DeleteModuleDialogProps {
    open: boolean;
    module: ModuleMeta | null;
    onClose: () => void;
    onDeleted: () => void;
}

export function DeleteModuleDialog({ open, module, onClose, onDeleted }: DeleteModuleDialogProps) {
    const [isDeleting, setIsDeleting] = useState(false);

    const handleDelete = async () => {
        if (!module) return;
        setIsDeleting(true);
        try {
            await fetch(`/api/modules?id=${module._id}`, { method: "DELETE" });
            onDeleted();
            onClose();
        } catch { /* ignore */ } finally {
            setIsDeleting(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={(v) => { if (!v) onClose(); }}>
            <DialogContent className="max-w-sm">
                <DialogHeader>
                    <div className="flex items-center gap-3 mb-1">
                        <div className="p-2 rounded-lg bg-red-500/10">
                            <AlertTriangle className="w-5 h-5 text-red-500" />
                        </div>
                        <DialogTitle>Smazat modul</DialogTitle>
                    </div>
                    <DialogDescription>
                        Opravdu chcete smazat{" "}
                        <span className="font-semibold text-foreground">{module?.name}</span>?
                        Tato akce je nevratná.
                    </DialogDescription>
                </DialogHeader>
                <DialogFooter>
                    <Button variant="outline" onClick={onClose} disabled={isDeleting}>Zrušit</Button>
                    <Button onClick={handleDelete} disabled={isDeleting} className="bg-red-600 hover:bg-red-700 text-white">
                        {isDeleting && <RefreshCw className="w-4 h-4 animate-spin mr-2" />}
                        Smazat
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
