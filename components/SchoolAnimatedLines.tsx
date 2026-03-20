"use client";

/**
 * Animated SVG overlay using the REAL building silhouette
 * from school-fill.svg (viewBox 0 0 1256 835).
 *
 * Verified coordinate profile (band-min analysis of outer outline path):
 *   Left outer wall:       x=0,   y=621
 *   Left wing step 1:      x=120, y=542
 *   Left wing step 2:      x=220, y=450  ← left block flat roof
 *   Connector dip:         x=430, y=483
 *   Tall block left wall:  x=560, y=261  → (646,195) → (758,119) → (865,48)
 *   Peak (tall block top): x=865, y=48
 *   Right descent:         (926,118) → (996,198) → (1060,232) → (1150,350) → (1256,430)
 *   Ground:                y≈742
 */
export default function SchoolAnimatedLines() {
    return (
        <svg
            className="absolute inset-0 w-full h-full pointer-events-none"
            viewBox="0 0 1256 835"
            preserveAspectRatio="xMidYMid slice"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
        >
            <defs>
                <style>{`
                    /* Draw-in then fade out — one-shot per cycle */
                    @keyframes sch-draw {
                        0%   { stroke-dashoffset: var(--l); opacity: 0; }
                        8%   { opacity: 1; }
                        55%  { stroke-dashoffset: 0; opacity: 1; }
                        82%  { stroke-dashoffset: 0; opacity: 0.7; }
                        100% { stroke-dashoffset: 0; opacity: 0; }
                    }
                    /* Continuous scan loop */
                    @keyframes sch-scan {
                        0%   { stroke-dashoffset: var(--l); }
                        48%  { stroke-dashoffset: 0; }
                        52%  { stroke-dashoffset: 0; }
                        100% { stroke-dashoffset: calc(-1 * var(--l)); }
                    }
                    .sch { stroke-dasharray: var(--l); stroke-dashoffset: var(--l); }
                    .sch-d { animation: sch-draw var(--d,18s) var(--t,0s) ease-in-out infinite; }
                    .sch-s { animation: sch-scan var(--d,14s) var(--t,0s) linear infinite; }
                    @media (prefers-reduced-motion: reduce) {
                        .sch { animation: none !important; stroke-dashoffset: 0; opacity: 0.08; }
                    }
                `}</style>
            </defs>

            {/* ═══════════════════════════════════════════
                1. LEFT STEPPED WING
                Three descending steps — the short left block
            ═══════════════════════════════════════════ */}

            {/* Outer left wall + top of first step */}
            <polyline
                className="sch sch-d"
                points="0,742 0,621 120,621"
                stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" opacity="0.28"
                style={{ "--l": "742", "--d": "18s", "--t": "0s" } as React.CSSProperties}
            />
            {/* Second step */}
            <polyline
                className="sch sch-d"
                points="120,621 120,542 220,542"
                stroke="currentColor" strokeWidth="1.1" strokeLinejoin="round" opacity="0.24"
                style={{ "--l": "299", "--d": "14s", "--t": "2s" } as React.CSSProperties}
            />
            {/* Left block flat roof — the dominant horizontal */}
            <polyline
                className="sch sch-d"
                points="220,542 220,450 390,450"
                stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" opacity="0.26"
                style={{ "--l": "340", "--d": "15s", "--t": "1s" } as React.CSSProperties}
            />

            {/* ═══════════════════════════════════════════
                2. CONNECTOR + RISE TO TALL BLOCK
                The building dips briefly then the tall
                block's left face rises sharply to the peak
            ═══════════════════════════════════════════ */}

            <polyline
                className="sch sch-d"
                points="390,450 430,483 560,261 646,195 758,119 865,48"
                stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" opacity="0.30"
                style={{ "--l": "1150", "--d": "22s", "--t": "4s" } as React.CSSProperties}
            />

            {/* ═══════════════════════════════════════════
                3. TALL BLOCK — flat top + right descent
            ═══════════════════════════════════════════ */}

            {/* Flat roof of main tall block */}
            <line
                className="sch sch-d"
                x1="840" y1="48" x2="965" y2="48"
                stroke="currentColor" strokeWidth="1.6" opacity="0.35"
                style={{ "--l": "125", "--d": "12s", "--t": "10s" } as React.CSSProperties}
            />

            {/* Right descent from tall block */}
            <polyline
                className="sch sch-d"
                points="965,48 1000,118 1060,200 1110,248 1160,350 1220,420 1256,430"
                stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" opacity="0.24"
                style={{ "--l": "900", "--d": "20s", "--t": "7s" } as React.CSSProperties}
            />

            {/* ═══════════════════════════════════════════
                4. HORIZONTAL FLOOR BANDS
                Scanning lines at real structural y-levels
            ═══════════════════════════════════════════ */}

            {/* Ground line */}
            <line className="sch sch-s" x1="0" y1="742" x2="1180" y2="742"
                stroke="currentColor" strokeWidth="0.7" opacity="0.16"
                style={{ "--l": "1180", "--d": "20s", "--t": "0s" } as React.CSSProperties}
            />
            {/* Left wing levels */}
            <line className="sch sch-s" x1="0" y1="621" x2="430" y2="621"
                stroke="currentColor" strokeWidth="0.5" opacity="0.13"
                style={{ "--l": "430", "--d": "13s", "--t": "2.5s" } as React.CSSProperties}
            />
            <line className="sch sch-s" x1="120" y1="542" x2="430" y2="542"
                stroke="currentColor" strokeWidth="0.5" opacity="0.12"
                style={{ "--l": "310", "--d": "11s", "--t": "5s" } as React.CSSProperties}
            />
            <line className="sch sch-s" x1="220" y1="450" x2="430" y2="450"
                stroke="currentColor" strokeWidth="0.5" opacity="0.12"
                style={{ "--l": "210", "--d": "10s", "--t": "1s" } as React.CSSProperties}
            />
            {/* Tall block floor bands — 6 floors, spacing ≈116 units */}
            {[116, 232, 348, 464, 580].map((offset, i) => (
                <line key={`fl-${i}`} className="sch sch-s"
                    x1={430} y1={48 + offset} x2={1000} y2={48 + offset}
                    stroke="currentColor" strokeWidth="0.45" opacity="0.10"
                    style={{ "--l": "570", "--d": "17s", "--t": `${3 + i * 1.8}s` } as React.CSSProperties}
                />
            ))}

            {/* ═══════════════════════════════════════════
                5. VERTICAL STRUCTURAL EDGES
                Wall corners and column rhythm
            ═══════════════════════════════════════════ */}

            {/* Left block right edge */}
            <line className="sch sch-d" x1="390" y1="450" x2="390" y2="742"
                stroke="currentColor" strokeWidth="0.6" opacity="0.12"
                style={{ "--l": "292", "--d": "13s", "--t": "6s" } as React.CSSProperties}
            />
            {/* Tall block left wall (where it meets ground) */}
            <line className="sch sch-d" x1="430" y1="483" x2="430" y2="742"
                stroke="currentColor" strokeWidth="0.6" opacity="0.12"
                style={{ "--l": "259", "--d": "13s", "--t": "9s" } as React.CSSProperties}
            />
            {/* Tall block right edge */}
            <line className="sch sch-d" x1="965" y1="48" x2="965" y2="742"
                stroke="currentColor" strokeWidth="0.6" opacity="0.12"
                style={{ "--l": "694", "--d": "15s", "--t": "3s" } as React.CSSProperties}
            />
            {/* Left wing inner step */}
            <line className="sch sch-d" x1="220" y1="450" x2="220" y2="742"
                stroke="currentColor" strokeWidth="0.45" opacity="0.10"
                style={{ "--l": "292", "--d": "11s", "--t": "7s" } as React.CSSProperties}
            />

            {/* ═══════════════════════════════════════════
                6. WINDOW GRID — subtle rhythm
                Vertical dividers on the tall block facade
            ═══════════════════════════════════════════ */}
            {[530, 625, 720, 815, 910].map((cx, i) => (
                <line key={`col-${i}`} className="sch sch-d"
                    x1={cx} y1={48} x2={cx} y2={742}
                    stroke="currentColor" strokeWidth="0.35" opacity="0.08"
                    style={{ "--l": "694", "--d": "14s", "--t": `${2 + i * 1.4}s` } as React.CSSProperties}
                />
            ))}
            {/* Left wing window columns */}
            {[80, 160, 300].map((cx, i) => (
                <line key={`lwc-${i}`} className="sch sch-d"
                    x1={cx} y1={450} x2={cx} y2={742}
                    stroke="currentColor" strokeWidth="0.35" opacity="0.08"
                    style={{ "--l": "292", "--d": "11s", "--t": `${4 + i * 1.2}s` } as React.CSSProperties}
                />
            ))}
        </svg>
    );
}
