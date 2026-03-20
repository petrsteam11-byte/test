import { Badge } from "@/components/ui/badge";
import type { Student, Group } from "@/lib/api/types";

export function ClassStudentCard({
    student,
    index,
    groups,
}: {
    student: Student;
    index: number;
    groups: Group[];
}) {
    if (!student.skolaAcc) return null;
    const { skolaAcc } = student;

    return (
        <div className="p-4 rounded-lg bg-white/10 dark:bg-zinc-800/30 border border-white/10 dark:border-zinc-700/30 hover:bg-white/20 dark:hover:bg-zinc-800/50 transition-colors">
            <div className="flex items-start gap-3">
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-emerald-500/20 dark:bg-emerald-500/10 flex items-center justify-center text-sm font-medium text-emerald-600 dark:text-emerald-400">
                    {index}
                </div>
                <div className="flex-1 min-w-0 space-y-2">
                    <div>
                        <h4 className="font-semibold truncate">{skolaAcc.fullname}</h4>
                        <p className="text-sm text-muted-foreground truncate">{skolaAcc.email}</p>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                        <Badge variant="outline" className="text-xs font-mono">{skolaAcc.bakaID}</Badge>
                        {groups.slice(0, 2).map((group) => (
                            <Badge key={group.identifier} variant="secondary" className="text-xs">
                                {group.fullname || group.identifier}
                            </Badge>
                        ))}
                        {groups.length > 2 && (
                            <Badge variant="secondary" className="text-xs">+{groups.length - 2}</Badge>
                        )}
                        {student.discord && <Badge className="bg-indigo-600/80 text-xs">Discord</Badge>}
                        {student.apiAcc && <Badge className="bg-emerald-600/80 text-xs">API</Badge>}
                    </div>
                </div>
            </div>
        </div>
    );
}
