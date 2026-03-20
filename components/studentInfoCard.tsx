"use client";

import { Student, Group } from "@/lib/api/types";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { GraduationCap, Mail, Calendar, Users, BookOpen } from "lucide-react";

interface StudentInfoCardProps {
    student: Student | null;
    studentClass: Group | null;
    isLoading?: boolean;
}

export default function StudentInfoCard({
    student,
    studentClass,
    isLoading = false
}: StudentInfoCardProps) {
    if (isLoading) {
        return (
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <GraduationCap className="h-5 w-5" />
                        Školní informace
                    </CardTitle>
                    <CardDescription>Informace o vašem školním účtu</CardDescription>
                </CardHeader>
                <CardContent className="py-8">
                    <p className="text-center text-muted-foreground">Načítám školní data...</p>
                </CardContent>
            </Card>
        );
    }

    if (!student || !student.skolaAcc) {
        return (
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <GraduationCap className="h-5 w-5" />
                        Školní informace
                    </CardTitle>
                    <CardDescription>Informace o vašem školním účtu</CardDescription>
                </CardHeader>
                <CardContent className="py-8">
                    <p className="text-center text-muted-foreground">
                        Váš účet není propojen se školním systémem.
                    </p>
                </CardContent>
            </Card>
        );
    }

    const { skolaAcc } = student;
    const startDate = skolaAcc.zakemOd ? new Date(skolaAcc.zakemOd) : null;
    const formattedStartDate = startDate?.toLocaleDateString('cs-CZ', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });

    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <GraduationCap className="h-5 w-5" />
                    Školní informace
                </CardTitle>
                <CardDescription>Informace o vašem školním účtu</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                {/* Student name and ID */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div className="space-y-1">
                        <h3 className="text-lg sm:text-xl font-semibold">{skolaAcc.fullname}</h3>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <Badge variant="outline" className="font-mono">
                                {skolaAcc.bakaID}
                            </Badge>
                        </div>
                    </div>
                </div>

                {/* Class information */}
                {studentClass && (
                    <div className="space-y-2 p-4 bg-muted rounded-lg">
                        <div className="flex items-start gap-2">
                            <Users className="h-4 w-4 mt-1 text-muted-foreground flex-shrink-0" />
                            <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium text-muted-foreground">Třída</p>
                                <p className="font-semibold text-base sm:text-lg">{studentClass.fullname}</p>
                                {studentClass.head && (
                                    <p className="text-sm text-muted-foreground mt-1">
                                        Třídní učitel: {studentClass.head}
                                    </p>
                                )}
                            </div>
                        </div>

                        {studentClass.category && (
                            <div className="flex items-center gap-2 mt-2">
                                <BookOpen className="h-4 w-4 text-muted-foreground" />
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">Obor</p>
                                    <p className="text-sm font-semibold">{studentClass.category}</p>
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {/* Additional information */}
                <div className="space-y-3">
                    <div className="flex items-start gap-3">
                        <Mail className="h-4 w-4 mt-1 text-muted-foreground flex-shrink-0" />
                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-muted-foreground">Školní email</p>
                            <p className="font-medium break-all">{skolaAcc.email}</p>
                        </div>
                    </div>

                    {formattedStartDate && (
                        <div className="flex items-start gap-3">
                            <Calendar className="h-4 w-4 mt-1 text-muted-foreground flex-shrink-0" />
                            <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium text-muted-foreground">Žákem od</p>
                                <p className="font-medium">{formattedStartDate}</p>
                            </div>
                        </div>
                    )}

                    {skolaAcc.skupiny && skolaAcc.skupiny.length > 0 && (
                        <div className="flex items-start gap-3">
                            <Users className="h-4 w-4 mt-1 text-muted-foreground flex-shrink-0" />
                            <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium text-muted-foreground mb-2">Skupiny</p>
                                <div className="flex flex-wrap gap-2">
                                    {skolaAcc.skupiny.map((skupina, idx) => (
                                        <Badge key={idx} variant="secondary">
                                            {skupina}
                                        </Badge>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Discord and API Account badges */}
                {(student.discord || student.apiAcc) && (
                    <div className="pt-4 border-t">
                        <div className="flex flex-wrap items-center gap-2">
                            {student.discord && (
                                <Badge variant="default" className="bg-indigo-600">
                                    Discord propojen
                                </Badge>
                            )}
                            {student.apiAcc && (
                                <>
                                    <Badge variant="default" className="bg-green-600">
                                        API účet aktivní
                                    </Badge>
                                    <span className="text-sm text-muted-foreground">
                                        @{student.apiAcc.identifier}
                                    </span>
                                </>
                            )}
                        </div>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
