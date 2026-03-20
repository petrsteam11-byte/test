import LoginRegister from "./loginRegister";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function CallToAction() {
    return (
        <section className="px-3 sm:px-4 py-24">
            <div className="max-w-6xl mx-auto">
                <div className="relative rounded-3xl overflow-hidden border border-primary/20 bg-linear-to-br from-primary/10 via-primary/5 to-transparent reveal">
                    {/* Grid pattern overlay */}
                    <div
                        className="pointer-events-none absolute inset-0 opacity-[0.04] dark:opacity-[0.07]"
                        style={{
                            backgroundImage: "linear-gradient(currentColor 1px, transparent 1px), linear-gradient(90deg, currentColor 1px, transparent 1px)",
                            backgroundSize: "40px 40px",
                        }}
                    />

                    {/* Glow */}
                    <div className="pointer-events-none absolute -top-1/2 left-1/2 -translate-x-1/2 w-2/3 h-full rounded-full bg-primary/15 blur-[120px]" />

                    <div className="relative z-10 flex flex-col items-center text-center px-6 py-16 sm:py-20 gap-6">
                        <span className="inline-block text-xs font-semibold tracking-widest uppercase text-primary opacity-70">
                            Začněte ještě dnes
                        </span>

                        <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold max-w-2xl leading-tight">
                            Jste připraveni tvořit?
                        </h2>

                        <p className="dark:text-gray-400 text-gray-600 max-w-lg text-base sm:text-lg">
                            Přihlaste se svým SPI účtem, vytvořte modulový účet a publikujte první modul — celý proces zabere pár minut.
                        </p>

                        <div className="flex flex-col sm:flex-row items-center gap-3 mt-2">
                            <div className="scale-105">
                                <LoginRegister />
                            </div>
                            <Link
                                href="/modules"
                                className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
                            >
                                Nebo prohlédnout moduly
                                <ArrowRight className="w-3.5 h-3.5" />
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
