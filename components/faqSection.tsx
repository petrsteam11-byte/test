import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from "@/components/ui/accordion";

const faqs = [
    {
        q: "Je platforma opravdu zdarma?",
        a: "Ano, zcela. Platforma je vyvíjena studenty pro studenty SPŠE — žádné poplatky, žádné limity na počet modulů. Cílem je podpořit technické projekty na škole.",
    },
    {
        q: "Jak se přihlásím?",
        a: "Přihlášení probíhá přes SPI API systém školy. Přihlásíte se uživatelským jménem a heslem vašeho SPI účtu — stejně jako do ostatních školních systémů.",
    },
    {
        q: "Co je modulový účet a proč ho potřebuji?",
        a: "Modulový účet je samostatný API účet se skupinou přístupu 'module'. Slouží k autentizaci požadavků z vašeho modulu vůči školnímu API. Stačí zadat identifier a heslo — systém se postará o registraci, přihlášení systémovým tokenem a přidělení oprávnění automaticky.",
    },
    {
        q: "Potřebuji umět programovat?",
        a: "Ne nutně. Pokud máte hotový web jinde (Vercel, Netlify, GitHub Pages…), stačí propojit URL. Kdo chce psát kód, může použít editor s HTML/CSS/JS a live náhledem. K dispozici je také vizuální drag & drop editor.",
    },
    {
        q: "Jaké jsou skutečné cesty k API endpointům?",
        a: "Základní URL je https://api3000.spseplzen.cz/api/v1. Moduly: /database/studenti, /database/skupiny, /database/ucitele pro databázi školy; /bakalari/timetable a /bakalari/substitutions pro Bakaláře; /discord/user pro Discord integraci. Kompletní dokumentaci najdete na detail stránce každého modulu.",
    },
    {
        q: "Mohu na svém modulu vydělávat peníze?",
        a: "Platforma je primárně vzdělávací nástroj pro studenty SPŠE. Komerční provoz modulů není v souladu s podmínkami použití.",
    },
];

export default function FaqSection() {
    return (
        <section className="px-3 sm:px-4 py-20 relative overflow-hidden">
            {/* Decorative blob */}
            <div className="pointer-events-none absolute left-1/2 -translate-x-1/2 bottom-0 w-[500px] h-[200px] rounded-full bg-primary/5 blur-[100px]" />

            <div className="max-w-3xl mx-auto relative">
                <div className="text-center mb-12 reveal">
                    <span className="inline-block text-xs font-semibold tracking-widest uppercase text-primary mb-3 opacity-70">
                        FAQ
                    </span>
                    <h2 className="text-3xl sm:text-4xl font-bold mb-4">
                        Časté dotazy
                    </h2>
                    <p className="dark:text-gray-400 text-gray-600 text-sm sm:text-base">
                        Nenašli jste odpověď? Napište nám na Discord.
                    </p>
                </div>

                <div className="space-y-3">
                    {faqs.map((faq, i) => (
                        <div
                            key={i}
                            className="rounded-xl border border-white/15 dark:border-zinc-700/40 bg-white/5 dark:bg-zinc-800/20 overflow-hidden reveal"
                        >
                            <Accordion type="single" collapsible>
                                <AccordionItem value={`item-${i}`} className="border-0">
                                    <AccordionTrigger className="px-5 py-4 text-base font-medium hover:no-underline hover:bg-white/5 dark:hover:bg-zinc-700/20 transition-colors">
                                        {faq.q}
                                    </AccordionTrigger>
                                    <AccordionContent className="px-5 pb-4 dark:text-gray-400 text-gray-600 text-sm leading-relaxed">
                                        {faq.a}
                                    </AccordionContent>
                                </AccordionItem>
                            </Accordion>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
