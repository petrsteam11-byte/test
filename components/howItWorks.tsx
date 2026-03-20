"use client";

import { UserPlus, KeyRound, Rocket } from "lucide-react";

const steps = [
    {
        icon: <UserPlus className="w-6 h-6" />,
        number: "01",
        title: "Přihlaste se",
        description: "Přihlaste se svým SPI API účtem — stejnými přihlašovacími údaji, které používáte v ostatních školních systémech SPŠE.",
        chip: "Cookie-based auth",
        color: "from-violet-500/20 to-violet-500/0",
        iconColor: "text-violet-500",
        chipColor: "bg-violet-500/10 text-violet-500",
    },
    {
        icon: <KeyRound className="w-6 h-6" />,
        number: "02",
        title: "Vytvořte modulový účet",
        description: "Systém za vás automaticky zaregistruje nový API účet, přihlásí se systémovým tokenem a přidělí mu skupinu přístupu module.",
        chip: "3 kroky automaticky",
        color: "from-blue-500/20 to-blue-500/0",
        iconColor: "text-blue-500",
        chipColor: "bg-blue-500/10 text-blue-500",
    },
    {
        icon: <Rocket className="w-6 h-6" />,
        number: "03",
        title: "Publikujte modul",
        description: "Napište HTML/CSS/JS s live náhledem, propojte existující web přes URL, nebo sestavte modul přetažením komponent ve vizuálním editoru.",
        chip: "Kód · URL · Vizuální editor",
        color: "from-emerald-500/20 to-emerald-500/0",
        iconColor: "text-emerald-500",
        chipColor: "bg-emerald-500/10 text-emerald-500",
    },
];

export default function HowItWorks() {
    return (
        <section className="px-3 sm:px-4 py-20 relative overflow-hidden">
            {/* Decorative blob */}
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                <div className="w-[700px] h-[250px] rounded-full bg-primary/5 blur-[100px]" />
            </div>

            <div className="max-w-6xl mx-auto relative">
                <div className="text-center mb-16 reveal">
                    <span className="inline-block text-xs font-semibold tracking-widest uppercase text-primary mb-3 opacity-70">
                        Jak to funguje
                    </span>
                    <h2 className="text-3xl sm:text-4xl font-bold mb-4">
                        Od přihlášení k modulu<br />
                        <span className="text-primary">ve třech krocích</span>
                    </h2>
                    <p className="dark:text-gray-400 text-gray-600 max-w-xl mx-auto text-sm sm:text-base">
                        Celý proces jsme navrhli tak, aby nezabral víc než pár minut.
                    </p>
                </div>

                {/* Steps — horizontal timeline na desktopu */}
                <div className="relative">
                    {/* Connecting dashed line */}
                    <div className="hidden md:block absolute top-9 left-[calc(16.666%+32px)] right-[calc(16.666%+32px)] h-px border-t border-dashed border-primary/25" />

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-6">
                        {steps.map((s, i) => (
                            <div key={i} className={`flex flex-col items-center text-center group reveal reveal-delay-${i + 1}`}>
                                {/* Icon circle */}
                                <div className="relative mb-6 z-10">
                                    <div className={`w-[68px] h-[68px] rounded-full bg-background border-2 border-border flex items-center justify-center group-hover:border-primary/50 transition-all duration-300 ${s.iconColor}`}>
                                        {s.icon}
                                    </div>
                                    {/* Step badge */}
                                    <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-primary text-primary-foreground text-[10px] font-bold flex items-center justify-center">
                                        {i + 1}
                                    </span>
                                </div>

                                {/* Card */}
                                <div className={`w-full p-5 rounded-2xl bg-linear-to-b ${s.color} border border-white/10 dark:border-zinc-700/40 group-hover:border-primary/30 transition-all duration-300`}>
                                    <h3 className="text-base font-semibold mb-2">{s.title}</h3>
                                    <p className="dark:text-gray-400 text-gray-600 text-sm leading-relaxed mb-3">
                                        {s.description}
                                    </p>
                                    <span className={`inline-block text-xs font-medium px-2.5 py-1 rounded-full ${s.chipColor}`}>
                                        {s.chip}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
}
