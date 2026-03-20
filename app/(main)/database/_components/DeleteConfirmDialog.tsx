"use client";

import { AlertTriangle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { ServerErrorAlert } from "./shared";

interface DeleteConfirmDialogProps {
    open: boolean;
    name: string;
    isSaving: boolean;
    serverError: string | null;
    onClose: () => void;
    onConfirm: () => Promise<void>;
}

export function DeleteConfirmDialog({ open, name, isSaving, serverError, onClose, onConfirm }: DeleteConfirmDialogProps) {
    return (
        <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
            <DialogContent className="max-w-sm">
                <DialogHeader>
                    <div className="flex items-center gap-3 mb-1">
                        <div className="p-2 rounded-lg bg-red-500/10">
                            <AlertTriangle className="w-5 h-5 text-red-500" />
                        </div>
                        <DialogTitle>Smazat záznam</DialogTitle>
                    </div>
                    <DialogDescription>
                        Opravdu chcete smazat{" "}
                        <span className="font-semibold text-foreground">{name}</span>?
                        Tato akce je nevratná.
                    </DialogDescription>
                </DialogHeader>
                {serverError && <ServerErrorAlert message={serverError} />}
                <DialogFooter>
                    <Button variant="outline" onClick={onClose} disabled={isSaving}>Zrušit</Button>
                    <Button onClick={onConfirm} disabled={isSaving} className="bg-red-600 hover:bg-red-700 text-white">
                        {isSaving && <RefreshCw className="w-4 h-4 animate-spin mr-2" />}
                        Smazat
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
