"use client";

import { useEffect, useState, useMemo } from "react";
import { useParams, useRouter } from "next/navigation";
import { spi } from "@/lib/api/sdk";
import { type Group, type Student } from "@/lib/api/types";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ClassStudentCard } from "./_components/ClassStudentCard";
import { ClassDetailSkeleton } from "@/components/ui/skeleton";
import { Users, GraduationCap, MapPin, BookOpen, User, ArrowLeft } from "lucide-react";

export default function ClassDetailPage() {
    const params = useParams();
    const router = useRouter();
    const classId = params.id as string;

    const [classData, setClassData] = useState<Group | null>(null);
    const [students, setStudents] = useState<Student[]>([]);
    const [allGroups, setAllGroups] = useState<Group[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        if (!classId) return;
        const loadClassData = async () => {
            try {
                setIsLoading(true);
                setError("");
                const [groups, allStudents] = await Promise.all([
                    spi.db.getAllGroups(),
                    spi.db.getAllStudents(),
                ]);
                setAllGroups(groups);

                const foundClass = groups.find((g) => g.identifier === classId);
                if (!foundClass) { setError("Třída nebyla nalezena"); return; }
                setClassData(foundClass);

                const classStudents = allStudents
                    .filter((s) => s.skolaAcc?.skupiny?.includes(classId))
                    .sort((a, b) => {
                        const la = (a.skolaAcc?.fullname || "").split(" ").pop() || "";
                        const lb = (b.skolaAcc?.fullname || "").split(" ").pop() || "";
                        return la.localeCompare(lb, "cs");
                    });
                setStudents(classStudents);
            } catch {
                setError("Nepodařilo se načíst data třídy");
            } finally {
                setIsLoading(false);
            }
        };
        loadClassData();
    }, [classId]);

    // Extra groups per student (all except the current class)
    const studentExtraGroups = useMemo(() => {
        const map = new Map<string, Group[]>();
        students.forEach((s) => {
            if (!s.skolaAcc?.skupiny) { map.set(s._id || "", []); return; }
            map.set(s._id || "", allGroups.filter(
                (g) => s.skolaAcc!.skupiny!.includes(g.identifier) && g.identifier !== classId
            ));
        });
        return map;
    }, [students, allGroups, classId]);

    const studentLabel = (n: number) => n === 1 ? "student" : n < 5 ? "studenti" : "studentů";

    if (isLoading) {
        return <div className="container mx-auto px-4 py-8"><ClassDetailSkeleton /></div>;
    }

    if (error || !classData) {
        return (
            <div className="container mx-auto px-4 py-8">
                <Card className="max-w-md mx-auto">
                    <CardContent className="py-8 text-center space-y-4">
                        <div className="text-destructive text-lg font-medium">
                            {error || "Třída nebyla nalezena"}
                        </div>
                        <Button variant="outline" onClick={() => router.push("/database")} className="cursor-pointer">
                            <ArrowLeft className="w-4 h-4 mr-2" />
                            Zpět na databázi
                        </Button>
                    </CardContent>
                </Card>
            </div>
        );
    }

    return (
        <div className="container mx-auto px-4 py-8 space-y-6">
            <Button variant="ghost" onClick={() => router.back()} className="mb-2 cursor-pointer">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Zpět
            </Button>

            {/* Class info */}
            <Card>
                <CardHeader>
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                        <div className="space-y-2">
                            <div className="flex items-center gap-3">
                                <div className="p-3 rounded-xl bg-emerald-500/20 dark:bg-emerald-500/10">
                                    <GraduationCap className="w-8 h-8 text-emerald-600 dark:text-emerald-400" />
                                </div>
                                <div>
                                    <CardTitle className="text-3xl font-bold">{classData.fullname}</CardTitle>
                                    <CardDescription className="text-base">
                                        Třída · {students.length} {studentLabel(students.length)}
                                    </CardDescription>
                                </div>
                            </div>
                        </div>
                        <Badge variant="outline" className="text-sm px-4 py-2 self-start">{classData.identifier}</Badge>
                    </div>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {classData.head && (
                            <div className="flex items-start gap-3 p-4 rounded-lg bg-white/10 dark:bg-zinc-800/30">
                                <User className="w-5 h-5 text-muted-foreground mt-0.5" />
                                <div>
                                    <p className="text-sm text-muted-foreground">Třídní učitel</p>
                                    <p className="font-medium">{classData.head}</p>
                                </div>
                            </div>
                        )}
                        {classData.ucebna && (
                            <div className="flex items-start gap-3 p-4 rounded-lg bg-white/10 dark:bg-zinc-800/30">
                                <MapPin className="w-5 h-5 text-muted-foreground mt-0.5" />
                                <div>
                                    <p className="text-sm text-muted-foreground">Kmenová učebna</p>
                                    <p className="font-medium">{classData.ucebna}</p>
                                </div>
                            </div>
                        )}
                        {classData.obor && (
                            <div className="flex items-start gap-3 p-4 rounded-lg bg-white/10 dark:bg-zinc-800/30">
                                <BookOpen className="w-5 h-5 text-muted-foreground mt-0.5" />
                                <div>
                                    <p className="text-sm text-muted-foreground">Obor</p>
                                    <p className="font-medium">{classData.obor}</p>
                                </div>
                            </div>
                        )}
                        {classData.category && (
                            <div className="flex items-start gap-3 p-4 rounded-lg bg-white/10 dark:bg-zinc-800/30">
                                <GraduationCap className="w-5 h-5 text-muted-foreground mt-0.5" />
                                <div>
                                    <p className="text-sm text-muted-foreground">Kategorie</p>
                                    <p className="font-medium">{classData.category}</p>
                                </div>
                            </div>
                        )}
                    </div>
                </CardContent>
            </Card>

            {/* Student list */}
            <Card>
                <CardHeader>
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <Users className="w-5 h-5 text-muted-foreground" />
                            <CardTitle>Seznam studentů</CardTitle>
                        </div>
                        <Badge variant="secondary">
                            {students.length} {studentLabel(students.length)}
                        </Badge>
                    </div>
                </CardHeader>
                <CardContent>
                    {students.length === 0 ? (
                        <div className="text-center py-8 text-muted-foreground">
                            V této třídě nejsou žádní studenti
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {students.map((student, index) => (
                                <ClassStudentCard
                                    key={student._id || index}
                                    student={student}
                                    index={index + 1}
                                    groups={studentExtraGroups.get(student._id || "") ?? []}
                                />
                            ))}
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
