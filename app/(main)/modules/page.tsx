"use client";

import { useEffect, useState, useMemo } from "react";
import { spi } from "@/lib/api/sdk";
import { type ModuleInfo } from "@/lib/api/types";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Box, Database, MessageSquare, Calendar, Server, Clock, Zap, Search, ArrowRight } from "lucide-react";
import Link from "next/link";

const moduleMetadata: Record<string, { icon: React.ReactNode; description: string }> = {
    database: {
        icon: <Database className="w-6 h-6" />,
        description: "Veřejná databáze studentů, tříd a učitelů školy.",
    },
    discord: {
        icon: <MessageSquare className="w-6 h-6" />,
        description: "Integrace s Discord serverem školy a propojení účtů.",
    },
    bakalari: {
        icon: <Calendar className="w-6 h-6" />,
        description: "Přístup k datům z Bakalářů - rozvrhy, známky a další.",
    },
};

const defaultMetadata = {
    icon: <Box className="w-6 h-6" />,
    description: "Modul poskytující různé funkce přes API.",
};

function formatUptime(ms: number): string {
    const seconds = Math.floor(ms / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);
    if (days > 0) return `${days}d ${hours % 24}h`;
    if (hours > 0) return `${hours}h ${minutes % 60}m`;
    if (minutes > 0) return `${minutes}m`;
    return `${seconds}s`;
}

function ModuleCardSkeleton() {
    return (
        <div className="p-5 rounded-2xl border border-white/20 dark:border-zinc-700/50 bg-muted/20 animate-pulse">
            <div className="flex items-center gap-3 mb-3">
                <div className="w-12 h-12 rounded-lg bg-muted/50" />
                <div className="flex-1">
                    <div className="h-5 w-24 bg-muted/50 rounded mb-1" />
                    <div className="h-3 w-16 bg-muted/50 rounded" />
                </div>
            </div>
            <div className="h-4 w-full bg-muted/50 rounded mb-2" />
            <div className="h-4 w-3/4 bg-muted/50 rounded" />
        </div>
    );
}

export default function ModulesPage() {
    const [modules, setModules] = useState<ModuleInfo[]>([]);
    const [uptime, setUptime] = useState(0);
    const [version, setVersion] = useState("");
    const [isLoading, setIsLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");

    useEffect(() => {
        const loadStatus = async () => {
            try {
                const status = await spi.cim.getStatus();
                setModules(status.modules || []);
                setUptime(status.uptime || 0);
                setVersion(status.version || "");
            } catch { /* ignore */ } finally {
                setIsLoading(false);
            }
        };
        loadStatus();
    }, []);

    const filteredModules = useMemo(() => {
        if (!searchQuery.trim()) return modules;
        const query = searchQuery.toLowerCase();
        return modules.filter((m) => {
            const meta = moduleMetadata[m.identifier] || defaultMetadata;
            return (
                m.identifier.toLowerCase().includes(query) ||
                m.version.toLowerCase().includes(query) ||
                meta.description.toLowerCase().includes(query) ||
                m.endpoints.some((e) => e.path.toLowerCase().includes(query))
            );
        });
    }, [searchQuery, modules]);

    const totalEndpoints = useMemo(() => modules.reduce((sum, m) => sum + m.endpoints.length, 0), [modules]);

    return (
        <div className="min-h-screen py-8 px-4">
            <div className="max-w-6xl mx-auto space-y-8">

                <div className="text-center">
                    <h1 className="text-3xl font-bold mb-3">API Moduly</h1>
                    <p className="text-muted-foreground mb-6">Procházejte všechny dostupné moduly a jejich endpointy</p>
                    {!isLoading && (
                        <div className="flex items-center justify-center gap-6 text-sm text-muted-foreground flex-wrap">
                            <span className="flex items-center gap-1.5"><Server className="w-4 h-4" />v{version}</span>
                            <span className="flex items-center gap-1.5"><Clock className="w-4 h-4" />Uptime: {formatUptime(uptime)}</span>
                            <span className="flex items-center gap-1.5"><Box className="w-4 h-4" />{modules.length} modulů</span>
                            <span className="flex items-center gap-1.5"><Zap className="w-4 h-4" />{totalEndpoints} endpointů</span>
                        </div>
                    )}
                </div>

                <Card>
                    <CardContent className="pt-6">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                            <Input
                                type="text"
                                placeholder="Hledat moduly, endpointy..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="pl-10"
                            />
                        </div>
                    </CardContent>
                </Card>

                {isLoading ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {[1, 2, 3].map((i) => <ModuleCardSkeleton key={i} />)}
                    </div>
                ) : filteredModules.length === 0 ? (
                    <Card className="text-center py-12">
                        <CardContent>
                            <Search className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                            <h3 className="text-lg font-semibold mb-2">Žádné výsledky</h3>
                            <p className="text-muted-foreground">
                                Pro &quot;{searchQuery}&quot; nebyly nalezeny žádné moduly.
                            </p>
                        </CardContent>
                    </Card>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {filteredModules.map((module) => {
                            const metadata = moduleMetadata[module.identifier] || defaultMetadata;
                            const getCount = module.endpoints.filter((e) => e.method === 0).length;
                            const postCount = module.endpoints.filter((e) => e.method === 1).length;
                            return (
                                <Link href={`/module/${module.identifier}`} key={module.identifier}>
                                    <Card className="p-5 rounded-2xl border h-full border-white/20 dark:border-zinc-700/50 backdrop-blur-lg bg-white/10 dark:bg-zinc-800/30 group transition-all duration-300 hover:border-emerald-500/50 hover:shadow-lg cursor-pointer">
                                        <div className="flex items-center justify-between mb-3">
                                            <div className="flex items-center gap-3">
                                                <div className="p-2.5 rounded-lg bg-gray-200 dark:bg-zinc-700/50 group-hover:bg-emerald-500/10 transition-colors [&_svg]:w-5 [&_svg]:h-5 [&_svg]:text-primary [&_svg]:group-hover:text-emerald-500 [&_svg]:transition-colors">
                                                    {metadata.icon}
                                                </div>
                                                <div>
                                                    <h3 className="text-base font-semibold capitalize">{module.identifier}</h3>
                                                    <span className="text-xs text-muted-foreground">v{module.version}</span>
                                                </div>
                                            </div>
                                            <ArrowRight className="w-5 h-5 text-muted-foreground group-hover:text-emerald-500 group-hover:translate-x-1 transition-all" />
                                        </div>
                                        <p className="text-muted-foreground text-sm line-clamp-2 mb-4">{metadata.description}</p>
                                        <div className="flex items-center gap-2 flex-wrap">
                                            <Badge variant="outline" className="text-xs">{module.endpoints.length} endpointů</Badge>
                                            <Badge variant="secondary" className="text-xs bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">{getCount} GET</Badge>
                                            <Badge variant="secondary" className="text-xs bg-blue-500/10 text-blue-600 dark:text-blue-400">{postCount} POST</Badge>
                                        </div>
                                    </Card>
                                </Link>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
}
