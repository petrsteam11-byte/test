"use client";

import { useState } from "react";
import {
    UserCog, CheckCircle2, Code, ExternalLink, LayoutTemplate,
    Eye, EyeOff, ArrowLeft, ArrowRight, RefreshCw,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ErrorBox } from "@/components/shared/ErrorBox";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogFooter,
} from "@/components/ui/dialog";
import type { WizardStep } from "@/lib/types/modules";

interface CreateModuleWizardProps {
    open: boolean;
    onClose: () => void;
    onCodeCreate: (accountIdentifier: string) => void;
    onUrlCreate: (accountIdentifier: string) => void;
    onVisualCreate: (accountIdentifier: string) => void;
}

export function CreateModuleWizard({
    open,
    onClose,
    onCodeCreate,
    onUrlCreate,
    onVisualCreate,
}: CreateModuleWizardProps) {
    const [step, setStep] = useState<WizardStep>("account");
    const [identifier, setIdentifier] = useState("");
    const [pass, setPass] = useState("");
    const [passConfirm, setPassConfirm] = useState("");
    const [showPass, setShowPass] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [createdIdentifier, setCreatedIdentifier] = useState("");

    const reset = () => {
        setStep("account");
        setIdentifier("");
        setPass("");
        setPassConfirm("");
        setShowPass(false);
        setIsSubmitting(false);
        setError(null);
        setCreatedIdentifier("");
    };

    const handleClose = () => { reset(); onClose(); };

    const handleCreateAccount = async () => {
        setError(null);
        if (!identifier.trim() || !pass) { setError("Vyplňte identifier a heslo."); return; }
        if (pass !== passConfirm) { setError("Hesla se neshodují."); return; }

        setIsSubmitting(true);
        try {
            const res = await fetch("/api/module-account", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ identifier: identifier.trim(), pass }),
            });
            const data = await res.json();
            if (!res.ok) { setError(data.error ?? "Neočekávaná chyba."); return; }
            setCreatedIdentifier(data.identifier);
            setStep("content");
        } catch {
            setError("Nepodařilo se připojit k serveru.");
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={(v) => { if (!v) handleClose(); }}>
            <DialogContent className="max-w-sm">
                {step === "account" ? (
                    <>
                        <DialogHeader>
                            <div className="flex items-center gap-3 mb-1">
                                <div className="p-2 rounded-lg bg-violet-500/10">
                                    <UserCog className="w-5 h-5 text-violet-500" />
                                </div>
                                <DialogTitle>Vytvořit modul</DialogTitle>
                            </div>
                            <DialogDescription>
                                Krok 1 ze 2 — Nejprve zaregistrujte API účet modulu
                            </DialogDescription>
                        </DialogHeader>

                        <div className="space-y-4">
                            <div className="space-y-1.5">
                                <Label>Identifier účtu</Label>
                                <Input
                                    value={identifier}
                                    onChange={(e) => setIdentifier(e.target.value)}
                                    placeholder="muj_modul"
                                    className="bg-white/50 dark:bg-zinc-800/50 font-mono"
                                    autoComplete="off"
                                    spellCheck={false}
                                />
                                <p className="text-xs text-muted-foreground">5–19 znaků, písmena / číslice / podtržítko</p>
                            </div>
                            <div className="space-y-1.5">
                                <Label>Heslo</Label>
                                <div className="relative">
                                    <Input
                                        value={pass}
                                        onChange={(e) => setPass(e.target.value)}
                                        type={showPass ? "text" : "password"}
                                        placeholder="Alespoň 8 znaků"
                                        className="bg-white/50 dark:bg-zinc-800/50 pr-10"
                                        autoComplete="new-password"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPass((v) => !v)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                                    >
                                        {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                    </button>
                                </div>
                            </div>
                            <div className="space-y-1.5">
                                <Label>Potvrdit heslo</Label>
                                <Input
                                    value={passConfirm}
                                    onChange={(e) => setPassConfirm(e.target.value)}
                                    type={showPass ? "text" : "password"}
                                    placeholder="Zopakujte heslo"
                                    className="bg-white/50 dark:bg-zinc-800/50"
                                    autoComplete="new-password"
                                    onKeyDown={(e) => { if (e.key === "Enter") handleCreateAccount(); }}
                                />
                            </div>
                            {error && <ErrorBox message={error} />}
                        </div>

                        <DialogFooter>
                            <Button variant="outline" onClick={handleClose} disabled={isSubmitting}>Zrušit</Button>
                            <Button
                                onClick={handleCreateAccount}
                                disabled={isSubmitting || !identifier.trim() || !pass || !passConfirm}
                                className="bg-violet-600 hover:bg-violet-700 text-white gap-2"
                            >
                                {isSubmitting
                                    ? <RefreshCw className="w-4 h-4 animate-spin" />
                                    : <ArrowRight className="w-4 h-4" />
                                }
                                Vytvořit účet
                            </Button>
                        </DialogFooter>
                    </>
                ) : (
                    <>
                        <DialogHeader>
                            <div className="flex items-center gap-3 mb-1">
                                <div className="p-2 rounded-lg bg-emerald-500/10">
                                    <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                                </div>
                                <DialogTitle>Vyberte typ obsahu</DialogTitle>
                            </div>
                            <DialogDescription>
                                Krok 2 ze 2 — Účet{" "}
                                <span className="font-mono font-semibold text-violet-600 dark:text-violet-400">
                                    {createdIdentifier}
                                </span>{" "}
                                byl vytvořen. Zvolte způsob vytvoření modulu.
                            </DialogDescription>
                        </DialogHeader>

                        <div className="space-y-3">
                            <button
                                onClick={() => { handleClose(); onCodeCreate(createdIdentifier); }}
                                className="w-full flex items-center gap-4 p-4 rounded-xl border border-white/20 dark:border-zinc-700/50 bg-white/10 dark:bg-zinc-800/30 hover:border-orange-500/50 hover:bg-orange-500/5 transition-all text-left cursor-pointer"
                            >
                                <div className="p-2.5 rounded-lg bg-orange-500/10 shrink-0">
                                    <Code className="w-5 h-5 text-orange-600 dark:text-orange-400" />
                                </div>
                                <div>
                                    <div className="font-semibold text-sm">Vlastní HTML / CSS / JS</div>
                                    <div className="text-xs text-muted-foreground mt-0.5">Napište nebo importujte vlastní kód s live náhledem</div>
                                </div>
                            </button>

                            <button
                                onClick={() => { onUrlCreate(createdIdentifier); handleClose(); }}
                                className="w-full flex items-center gap-4 p-4 rounded-xl border border-white/20 dark:border-zinc-700/50 bg-white/10 dark:bg-zinc-800/30 hover:border-blue-500/50 hover:bg-blue-500/5 transition-all text-left cursor-pointer"
                            >
                                <div className="p-2.5 rounded-lg bg-blue-500/10 shrink-0">
                                    <ExternalLink className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                                </div>
                                <div>
                                    <div className="font-semibold text-sm">Propojit existující web</div>
                                    <div className="text-xs text-muted-foreground mt-0.5">Uložte odkaz na existující webovou stránku</div>
                                </div>
                            </button>

                            <button
                                onClick={() => { handleClose(); onVisualCreate(createdIdentifier); }}
                                className="w-full flex items-center gap-4 p-4 rounded-xl border border-white/20 dark:border-zinc-700/50 bg-white/10 dark:bg-zinc-800/30 hover:border-emerald-500/50 hover:bg-emerald-500/5 transition-all text-left cursor-pointer"
                            >
                                <div className="p-2.5 rounded-lg bg-emerald-500/10 shrink-0">
                                    <LayoutTemplate className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                                </div>
                                <div>
                                    <div className="font-semibold text-sm">Vizuální editor</div>
                                    <div className="text-xs text-muted-foreground mt-0.5">Sestavte modul přetažením komponent bez psaní kódu</div>
                                </div>
                            </button>
                        </div>

                        <DialogFooter>
                            <Button variant="ghost" size="sm" onClick={() => { setStep("account"); setError(null); }} className="gap-1.5 text-muted-foreground cursor-pointer">
                                <ArrowLeft className="w-3.5 h-3.5" /> Zpět
                            </Button>
                            <Button variant="outline" onClick={handleClose}>Zavřít</Button>
                        </DialogFooter>
                    </>
                )}
            </DialogContent>
        </Dialog>
    );
}
