"use client";

import { useState, useCallback } from "react";
import type { ModuleMeta } from "@/lib/types/modules";

export function useModules() {
    const [modules, setModules] = useState<ModuleMeta[]>([]);
    const [isLoading, setIsLoading] = useState(false);

    const fetch_ = useCallback(async () => {
        setIsLoading(true);
        try {
            const res = await fetch("/api/modules");
            if (res.ok) setModules(await res.json());
        } catch { /* network error */ } finally {
            setIsLoading(false);
        }
    }, []);

    const deleteModule = useCallback(async (id: string) => {
        await fetch(`/api/modules?id=${id}`, { method: "DELETE" });
        setModules((prev) => prev.filter((m) => m._id !== id));
    }, []);

    return { modules, isLoading, refresh: fetch_, deleteModule };
}
