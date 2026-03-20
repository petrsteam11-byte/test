"use client";

import { useState, useCallback } from "react";
import type { ModuleAccount } from "@/lib/types/modules";

export function useModuleAccounts() {
    const [accounts, setAccounts] = useState<ModuleAccount[]>([]);
    const [isLoading, setIsLoading] = useState(false);

    const fetch_ = useCallback(async () => {
        setIsLoading(true);
        try {
            const res = await fetch("/api/module-accounts");
            if (res.ok) setAccounts(await res.json());
        } catch { /* ignore */ } finally {
            setIsLoading(false);
        }
    }, []);

    const deleteAccount = useCallback(async (identifier: string) => {
        await fetch(`/api/module-accounts?identifier=${encodeURIComponent(identifier)}`, {
            method: "DELETE",
        });
        setAccounts((prev) => prev.filter((a) => a.accountIdentifier !== identifier));
    }, []);

    return { accounts, isLoading, refresh: fetch_, deleteAccount };
}
