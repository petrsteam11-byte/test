"use client";

import { useEffect, useState, useMemo } from "react";
import { useParams, useRouter } from "next/navigation";
import { spi } from "@/lib/api/sdk";
import { type ModuleInfo, type ModuleEndpoint } from "@/lib/api/types";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    ArrowLeft, Box, Database, MessageSquare, Calendar,
    Server, Clock, Zap, Users, Lock, Unlock, FileCode, Hash,
} from "lucide-react";
import Link from "next/link";

const moduleMetadata: Record<string, { icon: React.ReactNode; description: string; color: string }> = {
    database: {
        icon: <Database className="w-8 h-8" />,
        description: "Veřejná databáze studentů, tříd a učitelů školy. Poskytuje přístup k datům o studentech, skupinách a dalším školním informacím.",
        color: "emerald",
    },
    discord: {
        icon: <MessageSquare className="w-8 h-8" />,
        description: "Integrace s Discord serverem školy. Umožňuje propojení účtů, získání informací o uživatelích a správu Discord serveru.",
        color: "indigo",
    },
    bakalari: {
        icon: <Calendar className="w-8 h-8" />,
        description: "Přístup k datům z Bakalářů. Poskytuje rozvrhy, cache data a další informace ze školního systému.",
        color: "orange",
    },
};

const defaultMetadata = {
    icon: <Box className="w-8 h-8" />,
    description: "Modul poskytující různé funkce přes API.",
    color: "gray",
};

const accessGroupNames: Record<number, string> = {
    1: "System", 2: "Admin", 3: "Moderator", 4: "Teacher", 5: "Student", 6: "Public",
};

function formatMethod(method: number): { name: string; color: string } {
    return method === 0
        ? { name: "GET", color: "bg-emerald-600" }
        : { name: "POST", color: "bg-blue-600" };
}

function ModuleDetailSkeleton() {
    return (
        <div className="min-h-screen py-8 px-4">
            <div className="max-w-4xl mx-auto space-y-6">
                <div className="h-8 w-32 bg-muted/50 rounded animate-pulse" />
                <div className="h-12 w-64 bg-muted/50 rounded animate-pulse" />
                <div className="h-24 bg-muted/30 rounded-xl animate-pulse" />
                <div className="space-y-3">
                    {[1, 2, 3, 4, 5].map((i) => (
                        <div key={i} className="h-16 bg-muted/30 rounded-lg animate-pulse" />
                    ))}
                </div>
            </div>
        </div>
    );
}

export default function ModuleDetailPage() {
    const params = useParams();
    const router = useRouter();
    const moduleId = params.id as string;

    const [module, setModule] = useState<ModuleInfo | null>(null);
    const [serverVersion, setServerVersion] = useState("");
    const [uptime, setUptime] = useState(0);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const loadModule = async () => {
            try {
                const status = await spi.cim.getStatus();
                const found = status.modules.find((m) => m.identifier === moduleId);
                if (found) {
                    setModule(found);
                    setServerVersion(status.version);
                    setUptime(status.uptime);
                } else {
                    setError("Modul nenalezen");
                }
            } catch {
                setError("Nepodařilo se načíst data modulu");
            } finally {
                setIsLoading(false);
            }
        };
        loadModule();
    }, [moduleId]);

    const stats = useMemo(() => {
        if (!module) return null;
        return {
            get: module.endpoints.filter((e) => e.method === 0).length,
            post: module.endpoints.filter((e) => e.method === 1).length,
            public: module.endpoints.filter((e) => e.accessGroup === 6).length,
            protected: module.endpoints.filter((e) => e.accessGroup < 6).length,
        };
    }, [module]);

    if (isLoading) return <ModuleDetailSkeleton />;

    if (error || !module) {
        return (
            <div className="min-h-screen py-8 px-4">
                <div className="max-w-4xl mx-auto">
                    <Button variant="ghost" onClick={() => router.back()} className="mb-6 cursor-pointer">
                        <ArrowLeft className="w-4 h-4 mr-2" />Zpět
                    </Button>
                    <Card className="text-center py-12">
                        <CardContent>
                            <Box className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
                            <h2 className="text-xl font-semibold mb-2">{error || "Modul nenalezen"}</h2>
                            <p className="text-muted-foreground">Modul &quot;{moduleId}&quot; nebyl nalezen v API.</p>
                            <Link href="/"><Button className="mt-4">Zpět na hlavní stránku</Button></Link>
                        </CardContent>
                    </Card>
                </div>
            </div>
        );
    }

    const metadata = moduleMetadata[module.identifier] || defaultMetadata;

    return (
        <div className="min-h-screen py-8 px-4">
            <div className="max-w-4xl mx-auto space-y-6">
                <Button variant="ghost" onClick={() => router.back()} className="cursor-pointer">
                    <ArrowLeft className="w-4 h-4 mr-2" />Zpět
                </Button>

                {/* Module header */}
                <Card>
                    <CardHeader>
                        <div className="flex items-start gap-4">
                            <div className={`p-4 rounded-xl bg-${metadata.color}-500/10`}>
                                {metadata.icon}
                            </div>
                            <div className="flex-1">
                                <div className="flex items-center gap-3 flex-wrap">
                                    <CardTitle className="text-2xl capitalize">{module.identifier}</CardTitle>
                                    <Badge variant="secondary">v{module.version}</Badge>
                                </div>
                                <CardDescription className="mt-2 text-base">{metadata.description}</CardDescription>
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                            <span className="flex items-center gap-1.5"><Zap className="w-4 h-4" />{module.endpoints.length} endpointů</span>
                            <span className="flex items-center gap-1.5"><Clock className="w-4 h-4" />Timeout: {module.timeOut === 0 ? "Žádný" : `${module.timeOut}ms`}</span>
                            <span className="flex items-center gap-1.5"><Server className="w-4 h-4" />Server: v{serverVersion}</span>
                        </div>
                    </CardContent>
                </Card>

                {/* Endpoints */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <FileCode className="w-5 h-5" />
                            Endpointy
                        </CardTitle>
                        <CardDescription>Seznam všech dostupných API endpointů tohoto modulu</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-3">
                        {module.endpoints.map((endpoint: ModuleEndpoint, idx: number) => {
                            const methodInfo = formatMethod(endpoint.method);
                            const accessGroupName = accessGroupNames[endpoint.accessGroup] || `Group ${endpoint.accessGroup}`;
                            const isPublic = endpoint.accessGroup === 6;
                            return (
                                <div key={idx} className="p-4 rounded-lg border bg-muted/20 hover:bg-muted/40 transition-colors">
                                    <div className="flex items-start gap-3 flex-wrap">
                                        <Badge className={`${methodInfo.color} text-white font-mono`}>{methodInfo.name}</Badge>
                                        <code className="flex-1 text-sm font-mono break-all">/{endpoint.path}</code>
                                    </div>
                                    <div className="flex flex-wrap items-center gap-3 mt-3 text-xs text-muted-foreground">
                                        <Badge variant="outline" className={`text-xs ${isPublic ? "border-emerald-500/50 text-emerald-500" : "border-orange-500/50 text-orange-500"}`}>
                                            {isPublic ? <Unlock className="w-3 h-3 mr-1" /> : <Lock className="w-3 h-3 mr-1" />}
                                            {accessGroupName}
                                        </Badge>
                                        {endpoint.params && endpoint.params.length > 0 && (
                                            <span className="flex items-center gap-1"><Hash className="w-3.5 h-3.5" />{endpoint.params.length} parametrů</span>
                                        )}
                                        {endpoint.userWhitelist && endpoint.userWhitelist.filter((u) => u).length > 0 && (
                                            <span className="flex items-center gap-1"><Users className="w-3.5 h-3.5" />Whitelist: {endpoint.userWhitelist.filter((u) => u).length}</span>
                                        )}
                                    </div>
                                    {endpoint.params && endpoint.params.length > 0 && (
                                        <div className="mt-2 pt-2 border-t">
                                            <span className="text-xs text-muted-foreground">Parametry: </span>
                                            {endpoint.params.map((param, pIdx) => (
                                                <Badge key={pIdx} variant="outline" className="text-xs mr-1">{param}</Badge>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </CardContent>
                </Card>

                {/* Stats */}
                {stats && (
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <Card><CardContent className="pt-6 text-center"><div className="text-3xl font-bold text-emerald-500">{stats.get}</div><div className="text-sm text-muted-foreground mt-1">GET endpointů</div></CardContent></Card>
                        <Card><CardContent className="pt-6 text-center"><div className="text-3xl font-bold text-blue-500">{stats.post}</div><div className="text-sm text-muted-foreground mt-1">POST endpointů</div></CardContent></Card>
                        <Card><CardContent className="pt-6 text-center"><div className="text-3xl font-bold text-emerald-500">{stats.public}</div><div className="text-sm text-muted-foreground mt-1">Veřejných</div></CardContent></Card>
                        <Card><CardContent className="pt-6 text-center"><div className="text-3xl font-bold text-orange-500">{stats.protected}</div><div className="text-sm text-muted-foreground mt-1">Chráněných</div></CardContent></Card>
                    </div>
                )}
            </div>
        </div>
    );
}
