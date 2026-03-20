"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Home, ArrowLeft, Search } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function NotFound() {
    const router = useRouter();

    return (
        <div className="min-h-screen flex items-center justify-center py-12 px-4">
            <Card className="max-w-lg w-full text-center">
                <CardContent className="pt-12 pb-8 px-6 space-y-6">
                    {/* 404 velký text */}
                    <div className="space-y-2">
                        <h1 className="text-8xl sm:text-9xl font-bold text-transparent bg-clip-text bg-gradient-to-br from-emerald-400 to-emerald-600 dark:from-emerald-300 dark:to-emerald-500">
                            404
                        </h1>
                        <div className="h-1 w-24 mx-auto bg-gradient-to-r from-emerald-400 to-emerald-600 rounded-full" />
                    </div>

                    {/* Popis */}
                    <div className="space-y-2">
                        <h2 className="text-2xl font-semibold">
                            Stránka nenalezena
                        </h2>
                        <p className="text-muted-foreground">
                            Omlouváme se, ale stránka kterou hledáte neexistuje nebo byla přesunuta.
                        </p>
                    </div>

                    {/* Tlačítka */}
                    <div className="flex flex-col sm:flex-row gap-3 justify-center pt-4">
                        <Button
                            variant="outline"
                            onClick={() => router.back()}
                            className="gap-2"
                        >
                            <ArrowLeft className="w-4 h-4" />
                            Zpět
                        </Button>
                        <Link href="/">
                            <Button className="gap-2 w-full sm:w-auto">
                                <Home className="w-4 h-4" />
                                Domovská stránka
                            </Button>
                        </Link>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
