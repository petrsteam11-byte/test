import { Users, BookOpen, MessageSquare, ArrowRight } from "lucide-react";
import Link from "next/link";

const modules = [
    {
        id: "database",
        icon: <Users className="w-5 h-5" />,
        label: "database",
        title: "Databáze školy",
        description: "Veřejná databáze studentů, tříd a učitelů bez nutnosti přihlášení. Vyhledávejte podle jména, třídy nebo BakaID.",
        endpoints: [
            { method: "GET", path: "/database/studenti" },
            { method: "GET", path: "/database/skupiny" },
            { method: "GET", path: "/database/ucitele" },
            { method: "POST", path: "/database/studenti/search" },
        ],
        accent: "emerald",
        href: "/module/database",
    },
    {
        id: "bakalari",
        icon: <BookOpen className="w-5 h-5" />,
        label: "bakalari",
        title: "Bakaláři",
        description: "Data ze školního systému Bakaláři — rozvrhy hodin, suplování a cache dat aktualizovaných v pravidelných intervalech.",
        endpoints: [
            { method: "GET", path: "/bakalari/timetable" },
            { method: "GET", path: "/bakalari/substitutions" },
            { method: "GET", path: "/bakalari/cache" },
        ],
        accent: "orange",
        href: "/module/bakalari",
    },
    {
        id: "discord",
        icon: <MessageSquare className="w-5 h-5" />,
        label: "discord",
        title: "Discord integrace",
        description: "Propojení školního Discord serveru se SPI účtem. Získejte informace o uživatelích, rolích a členství na serveru.",
        endpoints: [
            { method: "GET", path: "/discord/user" },
            { method: "POST", path: "/discord/auth" },
        ],
        accent: "indigo",
        href: "/module/discord",
    },
];

const methodColor: Record<string, string> = {
    GET: "text-emerald-500",
    POST: "text-blue-500",
};

const accentBorder: Record<string, string> = {
    emerald: "border-emerald-500/30 dark:border-emerald-500/20",
    orange:  "border-orange-500/30 dark:border-orange-500/20",
    indigo:  "border-indigo-500/30 dark:border-indigo-500/20",
};

const accentIcon: Record<string, string> = {
    emerald: "bg-emerald-500/10 text-emerald-500",
    orange:  "bg-orange-500/10 text-orange-500",
    indigo:  "bg-indigo-500/10 text-indigo-500",
};

const accentLink: Record<string, string> = {
    emerald: "text-emerald-500 hover:text-emerald-400",
    orange:  "text-orange-500 hover:text-orange-400",
    indigo:  "text-indigo-500 hover:text-indigo-400",
};

export default function CoreApiShowcase() {
    return (
        <section className="px-3 sm:px-4 py-20">
            <div className="max-w-6xl mx-auto">
                <div className="text-center mb-16 reveal">
                    <span className="inline-block text-xs font-semibold tracking-widest uppercase text-primary mb-3 opacity-70">
                        Dostupné moduly
                    </span>
                    <h2 className="text-3xl sm:text-4xl font-bold mb-4">
                        Školní data jako REST API
                    </h2>
                    <p className="dark:text-gray-400 text-gray-600 max-w-2xl mx-auto text-sm sm:text-base">
                        Přistupujte k datům ze školních systémů přes jednoduché HTTP endpointy.
                        Žádné scraping, žádné nezdokumentované triky — jen čistá JSON odpověď.
                    </p>
                </div>

                <div className="space-y-5">
                    {modules.map((mod, i) => (
                        <div
                            key={mod.id}
                            className={`group relative rounded-2xl border ${accentBorder[mod.accent]} reveal reveal-delay-${i + 1} bg-white/5 dark:bg-zinc-800/20 backdrop-blur-lg overflow-hidden transition-all duration-300 hover:bg-white/10 dark:hover:bg-zinc-800/30`}
                        >
                            {/* Decorative number */}
                            <span className="pointer-events-none absolute right-6 top-1/2 -translate-y-1/2 text-[6rem] font-black text-primary/5 select-none leading-none">
                                {String(i + 1).padStart(2, "0")}
                            </span>

                            <div className="relative grid grid-cols-1 md:grid-cols-2 gap-0">
                                {/* Left — info */}
                                <div className="p-6 sm:p-8 flex flex-col justify-between gap-4">
                                    <div>
                                        <div className="flex items-center gap-3 mb-3">
                                            <div className={`p-2 rounded-lg ${accentIcon[mod.accent]}`}>
                                                {mod.icon}
                                            </div>
                                            <div>
                                                <h3 className="font-semibold text-lg leading-tight">{mod.title}</h3>
                                                <code className="text-xs text-muted-foreground">
                                                    /api/v1/{mod.label}/...
                                                </code>
                                            </div>
                                        </div>
                                        <p className="dark:text-gray-400 text-gray-600 text-sm leading-relaxed">
                                            {mod.description}
                                        </p>
                                    </div>
                                    <Link
                                        href={mod.href}
                                        className={`inline-flex items-center gap-1.5 text-sm font-medium ${accentLink[mod.accent]} transition-colors`}
                                    >
                                        Zobrazit detail modulu
                                        <ArrowRight className="w-3.5 h-3.5" />
                                    </Link>
                                </div>

                                {/* Right — endpoints */}
                                <div className="border-t md:border-t-0 md:border-l border-white/10 dark:border-zinc-700/40 p-6 sm:p-8 flex flex-col justify-center">
                                    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-3">
                                        Endpointy
                                    </p>
                                    <ul className="space-y-2">
                                        {mod.endpoints.map((ep) => (
                                            <li key={ep.path} className="flex items-center gap-3">
                                                <span className={`text-xs font-bold font-mono w-10 ${methodColor[ep.method]}`}>
                                                    {ep.method}
                                                </span>
                                                <code className="text-xs dark:text-gray-300 text-gray-700 bg-muted/40 dark:bg-zinc-900/50 px-2 py-0.5 rounded">
                                                    {ep.path}
                                                </code>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
