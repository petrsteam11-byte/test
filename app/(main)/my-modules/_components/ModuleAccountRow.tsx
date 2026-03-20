"use client";

import { UserCog, Calendar, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/components/shared/formatDate";
import type { ModuleAccount } from "@/lib/types/modules";

export function ModuleAccountRow({
    account,
    onDelete,
}: {
    account: ModuleAccount;
    onDelete: () => void;
}) {
    return (
        <div className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl border border-white/20 dark:border-zinc-700/50 bg-white/10 dark:bg-zinc-800/30">
            <div className="flex items-center gap-3 min-w-0">
                <div className="p-2 rounded-lg bg-violet-500/10 shrink-0">
                    <UserCog className="w-4 h-4 text-violet-500" />
                </div>
                <div className="min-w-0">
                    <span className="font-mono font-semibold text-sm text-violet-600 dark:text-violet-400 block truncate">
                        {account.accountIdentifier}
                    </span>
                    {account.createdAt && (
                        <div className="flex items-center gap-1 mt-0.5 text-xs text-muted-foreground">
                            <Calendar className="w-3 h-3" />
                            {formatDate(account.createdAt)}
                        </div>
                    )}
                </div>
            </div>
            <Button
                variant="ghost" size="sm" onClick={onDelete}
                className="h-8 w-8 p-0 hover:bg-red-500/10 hover:text-red-500 shrink-0 cursor-pointer"
            >
                <Trash2 className="w-3.5 h-3.5" />
            </Button>
        </div>
    );
}
