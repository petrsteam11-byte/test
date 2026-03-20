"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/**
 * Observes all .reveal elements and adds "is-visible" when they enter the
 * viewport. Re-runs on every route change so client-side navigation works
 * correctly (ScrollRevealProvider lives in the layout and never unmounts).
 */
export function useScrollReveal() {
    const pathname = usePathname();

    useEffect(() => {
        let observer: IntersectionObserver;

        // Small delay so Next.js finishes DOM updates before we query elements
        const timer = setTimeout(() => {
            const elements = document.querySelectorAll<HTMLElement>(".reveal");

            if (!("IntersectionObserver" in window)) {
                elements.forEach((el) => el.classList.add("is-visible"));
                return;
            }

            observer = new IntersectionObserver(
                (entries) => {
                    entries.forEach((entry) => {
                        if (entry.isIntersecting) {
                            entry.target.classList.add("is-visible");
                            observer.unobserve(entry.target);
                        }
                    });
                },
                { threshold: 0.05, rootMargin: "0px 0px 20px 0px" }
            );

            elements.forEach((el) => observer.observe(el));
        }, 50);

        return () => {
            clearTimeout(timer);
            observer?.disconnect();
        };
    }, [pathname]); // re-run on every route change
}
