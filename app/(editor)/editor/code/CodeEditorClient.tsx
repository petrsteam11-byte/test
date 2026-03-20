"use client";

import { useEffect, useState, useRef, useMemo } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { spi } from "@/lib/api/sdk";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
    DialogDescription,
} from "@/components/ui/dialog";
import {
    ArrowLeft,
    Save,
    FolderOpen,
    Eye,
    Maximize2,
    Upload,
    RefreshCw,
    Code,
} from "lucide-react";

type TabType = "html" | "css" | "js";

const TAB_COLORS: Record<TabType, string> = {
    html: "bg-orange-600 text-white",
    css:  "bg-blue-600 text-white",
    js:   "bg-yellow-500 text-black",
};

const TAB_PLACEHOLDERS: Record<TabType, string> = {
    html: `<!-- HTML kód modulu -->
<div class="container">
  <h1>Můj modul</h1>
  <p>Obsah modulu...</p>
</div>`,
    css: `/* Styly modulu */
body {
  font-family: sans-serif;
  margin: 0;
  padding: 1rem;
}`,
    js: `// JavaScript kód modulu
document.addEventListener('DOMContentLoaded', () => {
  console.log('Modul načten');
});`,
};

export default function CodeEditorClient() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const idFromUrl = searchParams.get("id");
    const accountFromUrl = searchParams.get("account");

    const [isAuthChecking, setIsAuthChecking] = useState(true);

    const [activeTab, setActiveTab] = useState<TabType>("html");
    const [html, setHtml] = useState("");
    const [css, setCss]   = useState("");
    const [js,  setJs]    = useState("");
    const [projectName, setProjectName] = useState("Nový modul");
    const [projectId, setProjectId] = useState<string | null>(idFromUrl);
    const [accountIdentifier] = useState<string | null>(accountFromUrl);

    const [preview, setPreview] = useState("");
    const [isSaving, setIsSaving] = useState(false);
    const [saveMsg, setSaveMsg] = useState<{ text: string; ok: boolean } | null>(null);
    const [isLoadDialogOpen, setIsLoadDialogOpen] = useState(false);
    const [allModules, setAllModules] = useState<any[]>([]);
    const [isLoadingModules, setIsLoadingModules] = useState(false);

    const savedModules = useMemo(() => allModules.filter((m) => m.type === "code"), [allModules]);

    const fileInputRef = useRef<HTMLInputElement>(null);

    // ── Auth check ──────────────────────────────────────────────────────────
    useEffect(() => {
        const check = async () => {
            try {
                const ok = await spi.users.isLoggedIn();
                if (!ok) router.push("/");
            } catch {
                router.push("/");
            } finally {
                setIsAuthChecking(false);
            }
        };
        check();
    }, [router]);

    // ── Auto-load from URL param ─────────────────────────────────────────────
    useEffect(() => {
        if (idFromUrl && !isAuthChecking) loadLayout(idFromUrl);
    }, [idFromUrl, isAuthChecking]); // eslint-disable-line react-hooks/exhaustive-deps

    // ── Debounced preview (500 ms) ───────────────────────────────────────────
    useEffect(() => {
        const t = setTimeout(() => setPreview(buildHtml(html, css, js)), 500);
        return () => clearTimeout(t);
    }, [html, css, js]);

    const buildHtml = (h: string, c: string, j: string) =>
        `<!DOCTYPE html>\n<html lang="cs">\n<head>\n<meta charset="UTF-8">\n<meta name="viewport" content="width=device-width,initial-scale=1">\n<style>${c}</style>\n</head>\n<body>\n${h}\n<script>${j}</script>\n</body>\n</html>`;

    // ── Open in new tab ──────────────────────────────────────────────────────
    const openInNewTab = () => {
        const blob = new Blob([buildHtml(html, css, js)], { type: "text/html" });
        const url  = URL.createObjectURL(blob);
        window.open(url, "_blank");
        setTimeout(() => URL.revokeObjectURL(url), 5000);
    };

    // ── Save ─────────────────────────────────────────────────────────────────
    const saveLayout = async () => {
        setIsSaving(true);
        setSaveMsg(null);
        try {
            const res = await fetch("/api/modules", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ id: projectId || undefined, name: projectName, type: "code", html, css, js, accountIdentifier: accountIdentifier || undefined }),
            });
            const result = await res.json();
            if (res.ok) {
                if (result.id) setProjectId(String(result.id));
                setSaveMsg({ text: "Uloženo!", ok: true });
                setTimeout(() => setSaveMsg(null), 3000);
            } else {
                setSaveMsg({ text: result.error || "Chyba při ukládání", ok: false });
            }
        } catch {
            setSaveMsg({ text: "Chyba při ukládání", ok: false });
        } finally {
            setIsSaving(false);
        }
    };

    // ── Load list ────────────────────────────────────────────────────────────
    const openLoadDialog = async () => {
        setIsLoadDialogOpen(true);
        setIsLoadingModules(true);
        try {
            const res = await fetch("/api/modules");
            if (res.ok) setAllModules(await res.json());
        } catch { /* ignore */ } finally {
            setIsLoadingModules(false);
        }
    };

    const loadLayout = async (id: string) => {
        try {
            const res = await fetch(`/api/modules?id=${id}`);
            if (res.ok) {
                const m = await res.json();
                setHtml(m.html || "");
                setCss(m.css  || "");
                setJs(m.js   || "");
                setProjectName(m.name || "Načtený modul");
                setProjectId(String(m._id));
                setIsLoadDialogOpen(false);
            }
        } catch { /* ignore */ }
    };

    // ── File import ──────────────────────────────────────────────────────────
    const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (ev) => {
            const text = ev.target?.result as string;
            if (activeTab === "html") setHtml(text);
            else if (activeTab === "css") setCss(text);
            else setJs(text);
        };
        reader.readAsText(file);
        e.target.value = "";
    };

    const currentValue = activeTab === "html" ? html : activeTab === "css" ? css : js;
    const setCurrentValue = (v: string) => {
        if (activeTab === "html") setHtml(v);
        else if (activeTab === "css") setCss(v);
        else setJs(v);
    };

    if (isAuthChecking) {
        return (
            <div className="flex items-center justify-center h-screen bg-gray-50">
                <RefreshCw className="w-5 h-5 animate-spin text-gray-400" />
            </div>
        );
    }

    return (
        <div className="flex flex-col h-screen bg-gray-100 overflow-hidden">

            {/* ── Top bar ── */}
            <div className="flex items-center gap-2 px-3 py-2 bg-white border-b border-gray-200 shadow-sm shrink-0">
                <Button variant="ghost" size="sm" onClick={() => router.push("/my-modules")} className="gap-1.5 text-gray-600">
                    <ArrowLeft className="w-4 h-4" /> Zpět
                </Button>
                <div className="w-px h-5 bg-gray-200 mx-1" />
                <Code className="w-4 h-4 text-gray-400 shrink-0" />
                <Input
                    value={projectName}
                    onChange={(e) => setProjectName(e.target.value)}
                    className="w-48 h-8 text-sm border-gray-200"
                    placeholder="Název modulu"
                />
                <div className="ml-auto flex items-center gap-2">
                    {saveMsg && (
                        <span className={`text-xs font-medium ${saveMsg.ok ? "text-emerald-600" : "text-red-500"}`}>
                            {saveMsg.text}
                        </span>
                    )}
                    <Button variant="outline" size="sm" onClick={openLoadDialog} className="gap-1.5">
                        <FolderOpen className="w-3.5 h-3.5" /> Načíst
                    </Button>
                    <Button size="sm" onClick={saveLayout} disabled={isSaving} className="gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white">
                        {isSaving ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
                        Uložit
                    </Button>
                </div>
            </div>

            {/* ── Split view ── */}
            <div className="flex flex-1 overflow-hidden">

                {/* Left – code */}
                <div className="w-1/2 flex flex-col border-r border-gray-200">
                    {/* Tabs */}
                    <div className="flex items-stretch border-b border-gray-200 bg-gray-50 shrink-0">
                        {(["html", "css", "js"] as TabType[]).map((tab) => (
                            <button
                                key={tab}
                                onClick={() => setActiveTab(tab)}
                                className={`px-5 py-2 text-xs font-semibold uppercase tracking-wider border-r border-gray-200 transition-colors cursor-pointer ${
                                    activeTab === tab ? TAB_COLORS[tab] : "text-gray-500 hover:bg-gray-100"
                                }`}
                            >
                                {tab}
                            </button>
                        ))}
                        <label className="ml-auto flex items-center gap-1 px-3 text-xs text-gray-400 cursor-pointer hover:text-gray-600 transition-colors" title={`Importovat .${activeTab} soubor`}>
                            <Upload className="w-3 h-3" /> Importovat
                            <input
                                ref={fileInputRef}
                                type="file"
                                className="hidden"
                                accept={activeTab === "html" ? ".html,.htm" : activeTab === "css" ? ".css" : ".js"}
                                onChange={handleFileImport}
                            />
                        </label>
                    </div>

                    {/* Textarea */}
                    <textarea
                        value={currentValue}
                        onChange={(e) => setCurrentValue(e.target.value)}
                        className="flex-1 p-4 font-mono text-sm resize-none outline-none leading-relaxed"
                        style={{ background: "#1e1e1e", color: "#d4d4d4", tabSize: 2 }}
                        placeholder={TAB_PLACEHOLDERS[activeTab]}
                        spellCheck={false}
                        autoCapitalize="off"
                        autoCorrect="off"
                        onKeyDown={(e) => {
                            if (e.key === "Tab") {
                                e.preventDefault();
                                const ta = e.currentTarget;
                                const s = ta.selectionStart;
                                const newVal = currentValue.substring(0, s) + "  " + currentValue.substring(ta.selectionEnd);
                                setCurrentValue(newVal);
                                requestAnimationFrame(() => { ta.selectionStart = ta.selectionEnd = s + 2; });
                            }
                        }}
                    />
                </div>

                {/* Right – preview */}
                <div className="w-1/2 flex flex-col">
                    <div className="flex items-center gap-2 px-3 py-1.5 bg-gray-50 border-b border-gray-200 text-xs text-gray-500 shrink-0">
                        <Eye className="w-3.5 h-3.5" />
                        <span>Live náhled</span>
                        <button onClick={openInNewTab} className="ml-auto hover:text-gray-700 transition-colors cursor-pointer" title="Otevřít v nové záložce">
                            <Maximize2 className="w-3.5 h-3.5" />
                        </button>
                    </div>
                    <iframe
                        srcDoc={preview}
                        className="flex-1 w-full border-0 bg-white"
                        sandbox="allow-scripts allow-same-origin"
                        title="Náhled modulu"
                    />
                </div>
            </div>

            {/* ── Load dialog ── */}
            <Dialog open={isLoadDialogOpen} onOpenChange={setIsLoadDialogOpen}>
                <DialogContent className="max-w-md">
                    <DialogHeader>
                        <DialogTitle>Načíst kódový modul</DialogTitle>
                        <DialogDescription>Vyberte modul, který chcete otevřít</DialogDescription>
                    </DialogHeader>

                    {isLoadingModules ? (
                        <div className="flex justify-center py-6">
                            <RefreshCw className="w-5 h-5 animate-spin text-gray-400" />
                        </div>
                    ) : savedModules.length === 0 ? (
                        <p className="text-sm text-center text-gray-500 py-4">Žádné uložené kódové moduly.</p>
                    ) : (
                        <div className="space-y-2 max-h-72 overflow-y-auto">
                            {savedModules.map((m) => (
                                <button
                                    key={m._id}
                                    onClick={() => loadLayout(m._id)}
                                    className="w-full text-left px-4 py-3 rounded-lg border border-gray-200 hover:border-emerald-400 hover:bg-emerald-50 transition-all cursor-pointer group"
                                >
                                    <div className="font-medium text-sm text-gray-800 group-hover:text-emerald-700">{m.name || "Bez názvu"}</div>
                                    <div className="text-xs text-gray-400 mt-0.5">
                                        {m.updatedAt ? new Date(m.updatedAt).toLocaleDateString("cs-CZ", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "—"}
                                    </div>
                                </button>
                            ))}
                        </div>
                    )}

                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsLoadDialogOpen(false)}>Zavřít</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
