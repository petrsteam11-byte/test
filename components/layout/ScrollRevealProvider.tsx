"use client";

import { useScrollReveal } from "@/lib/hooks/useScrollReveal";

/** Mount this once in the layout — wires up scroll-reveal for the whole page. */
export default function ScrollRevealProvider() {
    useScrollReveal();
    return null;
}
