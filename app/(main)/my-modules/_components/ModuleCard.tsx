"use client";

import { Code, Link, Pencil, Trash2, Calendar, UserCog } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { TypeBadge } from "@/components/shared/TypeBadge";
import { formatDate } from "@/components/shared/formatDate";
import type { ModuleMeta } from "@/lib/types/modules";

export function ModuleCard({
    module,
    onEdit,
    onDelete,
    onOpen,
}: {
    module: ModuleMeta;
    onEdit: () => void;
    onDelete: () => void;
    onOpen: () => void;
}) {
    return (
        <Card
            className="border-white/20 dark:border-zinc-700/50 bg-white/10 dark:bg-zinc-800/30 backdrop-blur-lg hover:border-emerald-500/30 transition-all cursor-pointer group"
            onClick={onOpen}
        >
            <CardContent className="py-4">
                <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3 flex-1 min-w-0">
                        <div className="p-2 rounded-lg bg-gray-200/60 dark:bg-zinc-700/50 shrink-0 group-hover:bg-emerald-500/10 transition-colors">
                            {module.type === "code"
                                ? <Code className="w-4 h-4 text-muted-foreground group-hover:text-emerald-500 transition-colors" />
                                : <Link className="w-4 h-4 text-muted-foreground group-hover:text-emerald-500 transition-colors" />
                            }
                        </div>
                        <div className="flex-1 min-w-0">
                            <h3 className="font-semibold text-base truncate">{module.name}</h3>
                            <div className="flex items-center gap-2 mt-1 flex-wrap">
                                <TypeBadge type={module.type} />
                                {module.accountIdentifier && (
                                    <Badge variant="outline" className="text-xs font-mono text-violet-600 dark:text-violet-400 border-violet-500/30">
                                        <UserCog className="w-3 h-3 mr-1" />
                                        {module.accountIdentifier}
                                    </Badge>
                                )}
                                {module.type === "url" && module.url && (
                                    <span className="text-xs text-muted-foreground truncate max-w-[180px]">{module.url}</span>
                                )}
                            </div>
                            <div className="flex items-center gap-1 mt-1.5 text-xs text-muted-foreground">
                                <Calendar className="w-3 h-3" />
                                {formatDate(module.updatedAt)}
                            </div>
                        </div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0" onClick={(e) => e.stopPropagation()}>
                        <Button
                            variant="ghost" size="sm" onClick={onEdit}
                            className="h-8 w-8 p-0 hover:bg-emerald-500/10 hover:text-emerald-600 dark:hover:text-emerald-400 cursor-pointer"
                        >
                            <Pencil className="w-3.5 h-3.5" />
                        </Button>
                        <Button
                            variant="ghost" size="sm" onClick={onDelete}
                            className="h-8 w-8 p-0 hover:bg-red-500/10 hover:text-red-500 cursor-pointer"
                        >
                            <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}

export function ModuleSkeleton() {
    return <div className="h-20 rounded-xl border border-white/20 dark:border-zinc-700/50 bg-muted/20 animate-pulse" />;
}
