"use client";

import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { AlertTriangle, Pencil, Trash2 } from "lucide-react";

export const inputCls = "bg-white/50 dark:bg-zinc-800/50 border-gray-200/60 dark:border-zinc-700/50";

export function FieldRow({ label, children }: { label: string; children: React.ReactNode }) {
    return (
        <div className="space-y-1.5">
            <Label className="text-sm font-medium">{label}</Label>
            {children}
        </div>
    );
}

export function ServerErrorAlert({ message }: { message: string }) {
    return (
        <div className="flex items-start gap-2 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 text-sm">
            <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
            <span>{message}</span>
        </div>
    );
}

export function ActionButtons({ onEdit, onDelete }: { onEdit: () => void; onDelete: () => void }) {
    return (
        <div className="flex items-center gap-1.5 shrink-0">
            <Button
                variant="ghost" size="sm"
                onClick={(e) => { e.stopPropagation(); onEdit(); }}
                className="h-8 w-8 p-0 hover:bg-emerald-500/10 hover:text-emerald-600 dark:hover:text-emerald-400 cursor-pointer"
            >
                <Pencil className="w-3.5 h-3.5" />
            </Button>
            <Button
                variant="ghost" size="sm"
                onClick={(e) => { e.stopPropagation(); onDelete(); }}
                className="h-8 w-8 p-0 hover:bg-red-500/10 hover:text-red-500 cursor-pointer"
            >
                <Trash2 className="w-3.5 h-3.5" />
            </Button>
        </div>
    );
}

export type DialogMode = "create" | "edit";
