"use client";

import { Users, GraduationCap, BookOpen, Mail, MapPin, User, Phone } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ActionButtons } from "./shared";
import type { Student, Group, Teacher } from "@/lib/api/types";

export function RecordSkeleton() {
    return <div className="h-20 rounded-xl border border-white/20 dark:border-zinc-700/50 bg-muted/20 animate-pulse" />;
}

export function StudentCard({
    student,
    groups,
    isLoggedIn,
    onEdit,
    onDelete,
}: {
    student: Student;
    groups: Group[];
    isLoggedIn: boolean;
    onEdit: () => void;
    onDelete: () => void;
}) {
    const { skolaAcc } = student;
    const studentGroups = groups.filter((g) => skolaAcc?.skupiny?.includes(g.identifier));
    const studentClass = studentGroups.find((g) => g.trida);
    const otherGroups = studentGroups.filter((g) => !g.trida);

    return (
        <Card className="border-white/20 dark:border-zinc-700/50 bg-white/10 dark:bg-zinc-800/30 backdrop-blur-lg hover:border-emerald-500/30 transition-all">
            <CardContent className="py-4">
                <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3 flex-1 min-w-0">
                        <div className="p-2 rounded-lg bg-gray-200/60 dark:bg-zinc-700/50 shrink-0">
                            <Users className="w-4 h-4 text-muted-foreground" />
                        </div>
                        <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                                <h3 className="font-semibold text-base">{skolaAcc?.fullname || student.displayName || "—"}</h3>
                                {student.displayName && student.displayName !== skolaAcc?.fullname && (
                                    <span className="text-xs text-muted-foreground">({student.displayName})</span>
                                )}
                            </div>
                            <div className="flex items-center gap-2 mt-1 flex-wrap">
                                {skolaAcc?.bakaID && <Badge variant="outline" className="font-mono text-xs">{skolaAcc.bakaID}</Badge>}
                                {studentClass && <Badge className="text-xs bg-emerald-600">{studentClass.fullname}</Badge>}
                                {otherGroups.slice(0, 2).map((g) => <Badge key={g._id} variant="secondary" className="text-xs">{g.fullname}</Badge>)}
                                {otherGroups.length > 2 && <Badge variant="secondary" className="text-xs">+{otherGroups.length - 2}</Badge>}
                                {student.discord && <Badge className="text-xs bg-indigo-600">Discord</Badge>}
                            </div>
                            {skolaAcc?.email && (
                                <div className="flex items-center gap-1.5 mt-1.5 text-xs text-muted-foreground">
                                    <Mail className="w-3 h-3" />
                                    <span className="break-all">{skolaAcc.email}</span>
                                </div>
                            )}
                        </div>
                    </div>
                    {isLoggedIn && <ActionButtons onEdit={onEdit} onDelete={onDelete} />}
                </div>
            </CardContent>
        </Card>
    );
}

export function GroupCard({
    group,
    isLoggedIn,
    onEdit,
    onDelete,
}: {
    group: Group;
    isLoggedIn: boolean;
    onEdit: () => void;
    onDelete: () => void;
}) {
    return (
        <Card className="border-white/20 dark:border-zinc-700/50 bg-white/10 dark:bg-zinc-800/30 backdrop-blur-lg hover:border-emerald-500/30 transition-all">
            <CardContent className="py-4">
                <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3 flex-1 min-w-0">
                        <div className="p-2 rounded-lg bg-emerald-500/10 shrink-0">
                            <GraduationCap className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                        </div>
                        <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                                <h3 className="font-semibold text-base">{group.fullname}</h3>
                                <Badge variant="outline" className="font-mono text-xs">{group.identifier}</Badge>
                                <Badge variant="secondary" className={`text-xs ${group.trida ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400" : "bg-blue-500/10 text-blue-600 dark:text-blue-400"}`}>
                                    {group.trida ? "Třída" : "Skupina"}
                                </Badge>
                            </div>
                            <div className="flex items-center gap-4 mt-1.5 flex-wrap text-xs text-muted-foreground">
                                {group.head && <span className="flex items-center gap-1"><User className="w-3 h-3" />{group.head}</span>}
                                {group.ucebna && <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{group.ucebna}</span>}
                                {group.obor && <span className="flex items-center gap-1"><BookOpen className="w-3 h-3" />{group.obor}</span>}
                            </div>
                        </div>
                    </div>
                    {isLoggedIn && <ActionButtons onEdit={onEdit} onDelete={onDelete} />}
                </div>
            </CardContent>
        </Card>
    );
}

export function TeacherCard({
    teacher,
    isLoggedIn,
    onEdit,
    onDelete,
}: {
    teacher: Teacher;
    isLoggedIn: boolean;
    onEdit: () => void;
    onDelete: () => void;
}) {
    return (
        <Card className="border-white/20 dark:border-zinc-700/50 bg-white/10 dark:bg-zinc-800/30 backdrop-blur-lg hover:border-emerald-500/30 transition-all">
            <CardContent className="py-4">
                <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3 flex-1 min-w-0">
                        <div className="p-2 rounded-lg bg-gray-200/60 dark:bg-zinc-700/50 shrink-0">
                            <BookOpen className="w-4 h-4 text-muted-foreground" />
                        </div>
                        <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                                <h3 className="font-semibold text-base">{teacher.skolaAcc?.fullname || "—"}</h3>
                                <Badge variant="secondary" className={`text-xs ${teacher.here ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400" : "bg-red-500/10 text-red-500"}`}>
                                    {teacher.here ? "Aktivní" : "Neaktivní"}
                                </Badge>
                            </div>
                            <div className="flex items-center gap-4 mt-1.5 flex-wrap text-xs text-muted-foreground">
                                {teacher.skolaAcc?.email && <span className="flex items-center gap-1"><Mail className="w-3 h-3" />{teacher.skolaAcc.email}</span>}
                                {teacher.skolaAcc?.phones && teacher.skolaAcc.phones.length > 0 && (
                                    <span className="flex items-center gap-1"><Phone className="w-3 h-3" />{teacher.skolaAcc.phones.join(", ")}</span>
                                )}
                            </div>
                        </div>
                    </div>
                    {isLoggedIn && <ActionButtons onEdit={onEdit} onDelete={onDelete} />}
                </div>
            </CardContent>
        </Card>
    );
}
