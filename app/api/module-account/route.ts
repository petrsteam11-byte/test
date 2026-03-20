import { NextResponse } from "next/server";
import clientPromise from "@/lib/mongodb";

const BASE = process.env.SPI_API_BASE!;
const SYSTEM_ID = process.env.SPI_SYSTEM_IDENTIFIER!;
const SYSTEM_PASS = process.env.SPI_SYSTEM_PASS!;


async function spiPost(endpoint: string, body: object, token?: string): Promise<{ ok: boolean; status: number; data: any }> {
    const headers: Record<string, string> = { "Content-Type": "application/json", "user": "module-account-service" };
    if (token) headers["Authorization"] = `Bearer ${token}`;

    const res = await fetch(`${BASE}${endpoint}`, {
        method: "POST",
        headers,
        body: JSON.stringify(body),
    });

    let data: any = null;
    try {
        const text = await res.text();
        if (text.trim()) data = JSON.parse(text);
    } catch { /* non-json body */ }

    return { ok: res.ok, status: res.status, data };
}

async function getSystemToken(): Promise<string> {
    const result = await spiPost("/auth/login", { identifier: SYSTEM_ID, pass: SYSTEM_PASS });
    if (!result.ok) {
        throw new Error(`SYSTEM login failed: ${result.status}`);
    }
    const token = result.data?.token ?? result.data?.message?.token ?? result.data?.data?.token;
    if (!token) {
        throw new Error(`SYSTEM token not found in response`);
    }
    return token;
}

export async function POST(request: Request) {
    try {
        const { identifier, pass } = await request.json();

        if (!identifier || !pass) {
            return NextResponse.json({ error: "Identifier a heslo jsou povinné." }, { status: 400 });
        }

        const identifierRegex = /^(?!_)[A-Za-z0-9](?!.*__)[A-Za-z0-9_]{3,18}(?<!_)$/;
        if (!identifierRegex.test(identifier)) {
            return NextResponse.json(
                { error: "Identifier musí mít 5–19 znaků, pouze písmena, číslice a podtržítka (ne na začátku/konci/za sebou)." },
                { status: 400 }
            );
        }

        if (pass.length < 8) {
            return NextResponse.json({ error: "Heslo musí mít alespoň 8 znaků." }, { status: 400 });
        }

        const email = `${identifier}@modul.local`;

        // Step 1: Register account
        const registerResult = await spiPost("/auth/register", { identifier, pass, email });
        if (!registerResult.ok) {
            const code = registerResult.data?.message?.code;
            if (code === 4) return NextResponse.json({ error: "Tento identifier je již obsazen." }, { status: 400 });
            const msg = registerResult.data?.message?.content ?? "Registrace selhala.";
            return NextResponse.json({ error: msg }, { status: 400 });
        }

        // Step 2: Obtain SYSTEM token
        let systemToken: string;
        try {
            systemToken = await getSystemToken();
        } catch {
            return NextResponse.json({ error: "Interní chyba: nelze ověřit systémový účet. Kontaktujte správce." }, { status: 500 });
        }

        // Step 3: Promote to accessGroup 'module' (value: 1)
        const promoteResult = await spiPost(
            "/udm/userMod",
            { field: "accessGroup", value: 1, otherUser: identifier },
            systemToken
        );
        if (!promoteResult.ok) {
            return NextResponse.json(
                { error: `Nepodařilo se nastavit oprávnění modulu (${promoteResult.status}).` },
                { status: 500 }
            );
        }

        // Step 4: Determine owner and save linkage to MongoDB
        const cookie = request.headers.get("cookie") ?? "";
        let ownerIdentifier: string | null = null;
        try {
            const udmRes = await fetch(`${BASE}/udm`, {
                headers: { "Content-Type": "application/json", cookie },
                credentials: "include",
            });
            if (udmRes.ok) {
                const udmData = await udmRes.json();
                ownerIdentifier = udmData?.identifier ?? null;
            }
        } catch { /* ignore — linkage is best-effort */ }

        if (ownerIdentifier) {
            try {
                const client = await clientPromise;
                const db = client.db("editor_db");
                await db.collection("module_accounts").insertOne({
                    ownerIdentifier,
                    accountIdentifier: identifier,
                    createdAt: new Date(),
                });
            } catch { /* ignore — don't fail the whole request */ }
        }

        return NextResponse.json({ ok: true, identifier });
    } catch (err: any) {
        return NextResponse.json({ error: err.message ?? "Neočekávaná chyba." }, { status: 500 });
    }
}
