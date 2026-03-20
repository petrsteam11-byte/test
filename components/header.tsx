"use client"

import { DiamondMinus, ShieldCheck, Loader2, ArrowRight, Zap, LayoutDashboard } from "lucide-react";
import { Button } from "./ui/button";
import { useEffect, useState } from "react";
import { spi } from "@/lib/api/sdk";
import Link from "next/link";

export default function Header() {
    const [status, setStatus] = useState<string>("");
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const [moduleCount, setModuleCount] = useState<number | null>(null);
    const [endpointCount, setEndpointCount] = useState<number | null>(null);

    useEffect(() => {
        async function getStatus() {
            try {
                const result = await spi.cim.getStatus();
                setStatus(String(result.status));
                setModuleCount(result.modules?.length ?? null);
                setEndpointCount(result.modules?.reduce((sum, m) => sum + m.endpoints.length, 0) ?? null);
            } catch {
                setStatus("1");
            } finally {
                setIsLoading(false);
            }
        }
        getStatus();
    }, []);

    const isOnline = status === "0";

    return (
        <header className="relative min-h-[62vh] flex flex-col overflow-hidden -mt-16 md:-mt-20">

            {/* ── Background photo — full bleed ── */}
            <div
                className="absolute inset-0 z-0"
                style={{
                    backgroundImage: "var(--bg-school)",
                    backgroundSize: "cover",
                    backgroundPosition: "center top",
                    opacity: 0.55,
                }}
            />

            {/* Left-side content mask — only behind text area, not full cover */}
            <div className="absolute inset-0 z-10 pointer-events-none bg-linear-to-r from-background/70 via-background/40 to-transparent" />
            {/* Bottom fade — blends into sections */}
            <div className="absolute bottom-0 left-0 right-0 z-10 h-56 bg-linear-to-t from-background/90 to-transparent pointer-events-none" />
            {/* Top fade (navbar area) */}
            <div className="absolute top-0 left-0 right-0 z-10 h-28 bg-linear-to-b from-background/50 to-transparent pointer-events-none" />

            {/* ── Content — left-aligned, vertically centered ── */}
            <div className="relative z-20 flex flex-col justify-center flex-1 px-4 sm:px-8 pt-24 sm:pt-28 pb-14">
                <div className="max-w-6xl mx-auto w-full">
                    <div className="max-w-xl space-y-7">

                        {/* Status pill */}
                        <div className="animate-fade-in">
                            {isLoading ? (
                                <span className="inline-flex items-center gap-2 text-xs px-3 py-1.5 rounded-full border border-border/50 bg-background/50 backdrop-blur text-muted-foreground">
                                    <Loader2 className="w-3 h-3 animate-spin" />
                                    Načítání...
                                </span>
                            ) : (
                                <span className={`inline-flex items-center gap-2 text-xs font-semibold px-3 py-1.5 rounded-full border backdrop-blur ${
                                    isOnline
                                        ? "border-emerald-500/50 bg-emerald-500/10 text-emerald-400"
                                        : "border-red-500/50 bg-red-500/10 text-red-400"
                                }`}>
                                    <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${isOnline ? "bg-emerald-400 animate-pulse" : "bg-red-400"}`} />
                                    {isOnline
                                        ? <><ShieldCheck className="w-3.5 h-3.5" />API Online</>
                                        : <><DiamondMinus className="w-3.5 h-3.5" />API Down</>
                                    }
                                </span>
                            )}
                        </div>

                        {/* Logo image */}
                        <div className="animate-fade-in-up" style={{ animationDelay: "60ms" }}>
                            <img
                                id="bg"
                                src="/textLogo.svg"
                                alt="SPŠE API"
                                className="w-[280px] sm:w-[340px] md:w-[420px]"
                            />
                        </div>

                        {/* Subtitle */}
                        <p
                            className="animate-fade-in-up text-base sm:text-lg text-muted-foreground leading-relaxed"
                            style={{ animationDelay: "140ms" }}
                        >
                            Školní REST API pro studenty SPŠE. Přistupujte k datům
                            z Bakalářů, databáze školy i Discordu — nebo publikujte vlastní modul.
                        </p>

                        {/* CTA */}
                        <div
                            className="animate-fade-in-up flex flex-col sm:flex-row gap-3"
                            style={{ animationDelay: "220ms" }}
                        >
                            <Link href="/my-modules">
                                <Button size="lg" className="w-full sm:w-auto gap-2 h-11 px-7 cursor-pointer">
                                    Vytvořit modul
                                    <ArrowRight className="w-4 h-4" />
                                </Button>
                            </Link>
                            <Link href="/modules">
                                <Button
                                    variant="outline"
                                    size="lg"
                                    className="w-full sm:w-auto h-11 px-7 backdrop-blur-sm bg-background/30 cursor-pointer"
                                >
                                    Procházet moduly
                                </Button>
                            </Link>
                        </div>

                        {/* Live stats */}
                        {!isLoading && moduleCount !== null && (
                            <div
                                className="animate-fade-in-up flex flex-wrap gap-4 pt-1"
                                style={{ animationDelay: "300ms" }}
                            >
                                <span className="flex items-center gap-2 text-sm text-muted-foreground">
                                    <Zap className="w-4 h-4 text-primary shrink-0" />
                                    <strong className="text-foreground font-semibold">{moduleCount}</strong>
                                    aktivních modulů
                                </span>
                                <span className="flex items-center gap-2 text-sm text-muted-foreground">
                                    <LayoutDashboard className="w-4 h-4 text-primary shrink-0" />
                                    <strong className="text-foreground font-semibold">{endpointCount}</strong>
                                    endpointů celkem
                                </span>
                            </div>
                        )}
                    </div>
                </div>
            </div>

        </header>
    );
}
