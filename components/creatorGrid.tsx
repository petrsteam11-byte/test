import { LayoutGrid, Code, Globe, CheckCircle } from "lucide-react";

const methods = [
    {
        icon: <Code className="w-7 h-7" />,
        title: "Vlastní HTML / CSS / JS",
        description: "Napište nebo vložte existující kód přímo do vestavěného editoru. Live náhled ukazuje výsledek v reálném čase — bez potřeby lokálního serveru.",
        bullets: [
            "Tři záložky: HTML, CSS, JavaScript",
            "Live iframe náhled v editoru",
            "Ukládání a načítání uložených verzí",
        ],
        accent: "orange",
        colSpan: "md:col-span-1",
        rowSpan: "",
    },
    {
        icon: <Globe className="w-7 h-7" />,
        title: "Propojit existující web",
        description: "Hostujete projekt někde jinde — na Vercelu, Netlify, GitHub Pages nebo vlastním serveru? Stačí uložit URL a modul se v katalogu zobrazí jako plnohodnotný odkaz.",
        bullets: [
            "Žádný přesun souborů",
            "Okamžité propojení přes URL",
            "Aktualizace webu se projeví automaticky",
        ],
        accent: "blue",
        colSpan: "md:col-span-1",
        rowSpan: "",
    },
    {
        icon: <LayoutGrid className="w-7 h-7" />,
        title: "Vizuální editor",
        description: "Sestavte modul přetažením komponent — bez řádku kódu. Ideální pro dashboardy, prezentace nebo jednoduché nástroje. Editor generuje čistý HTML/CSS výstup.",
        bullets: [
            "Drag & drop rozhraní",
            "Připravené komponenty a bloky",
            "Export do kódu kdykoliv",
        ],
        accent: "emerald",
        colSpan: "md:col-span-1 md:row-span-1",
        rowSpan: "",
    },
];

const accentMap: Record<string, { border: string; icon: string; dot: string; bg: string }> = {
    orange: {
        border: "hover:border-orange-500/50",
        icon: "bg-orange-500/10 text-orange-500",
        dot: "bg-orange-500",
        bg: "group-hover:bg-orange-500/5",
    },
    blue: {
        border: "hover:border-blue-500/50",
        icon: "bg-blue-500/10 text-blue-500",
        dot: "bg-blue-500",
        bg: "group-hover:bg-blue-500/5",
    },
    emerald: {
        border: "hover:border-emerald-500/50",
        icon: "bg-emerald-500/10 text-emerald-500",
        dot: "bg-emerald-500",
        bg: "group-hover:bg-emerald-500/5",
    },
};

export default function CreatorGrid() {
    return (
        <section className="px-3 sm:px-4 py-20 relative overflow-hidden">
            {/* Decorative right-side blur */}
            <div className="pointer-events-none absolute right-0 top-1/4 w-72 h-72 rounded-full bg-primary/5 blur-[100px]" />
            <div className="pointer-events-none absolute left-0 bottom-1/4 w-72 h-72 rounded-full bg-primary/5 blur-[100px]" />

            <div className="max-w-6xl mx-auto relative">
                <div className="text-center mb-16 reveal">
                    <span className="inline-block text-xs font-semibold tracking-widest uppercase text-primary mb-3 opacity-70">
                        Způsoby vytvoření
                    </span>
                    <h2 className="text-3xl sm:text-4xl font-bold mb-4">
                        Dejte svému projektu domov
                    </h2>
                    <p className="dark:text-gray-400 text-gray-600 max-w-2xl mx-auto text-sm sm:text-base">
                        Ať už máte hotový kód, existující web, nebo jen nápad — vyberte způsob, který vám sedí nejlépe.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {methods.map((m, i) => {
                        const a = accentMap[m.accent];
                        return (
                            <div
                                key={m.title}
                                className={`group relative p-6 rounded-2xl border border-white/20 dark:border-zinc-700/50 reveal reveal-delay-${i + 1} backdrop-blur-lg bg-white/5 dark:bg-zinc-800/20 transition-all duration-300 ${a.border} ${a.bg} ${m.colSpan} ${m.rowSpan} flex flex-col`}
                            >
                                {/* Icon */}
                                <div className={`mb-5 p-3 w-fit rounded-xl ${a.icon}`}>
                                    {m.icon}
                                </div>

                                <h3 className="text-lg font-semibold mb-2">{m.title}</h3>
                                <p className="dark:text-gray-400 text-gray-600 text-sm leading-relaxed mb-5">
                                    {m.description}
                                </p>

                                {/* Feature bullets */}
                                <ul className="mt-auto space-y-2">
                                    {m.bullets.map((b) => (
                                        <li key={b} className="flex items-center gap-2.5 text-sm dark:text-gray-300 text-gray-700">
                                            <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${a.dot}`} />
                                            {b}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}
