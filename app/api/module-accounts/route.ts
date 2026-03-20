import { NextResponse } from "next/server";
import clientPromise from "@/lib/mongodb";

const SPI_BASE = process.env.SPI_API_BASE!;

async function getCallerIdentifier(request: Request): Promise<string | null> {
    const cookie = request.headers.get("cookie") ?? "";
    try {
        const res = await fetch(`${SPI_BASE}/udm`, {
            headers: { "Content-Type": "application/json", cookie },
            credentials: "include",
        });
        if (!res.ok) return null;
        const data = await res.json();
        return data?.identifier ?? null;
    } catch {
        return null;
    }
}

// GET /api/module-accounts → list all module accounts owned by the logged-in user
export async function GET(request: Request) {
    const ownerIdentifier = await getCallerIdentifier(request);
    if (!ownerIdentifier) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
        const client = await clientPromise;
        const db = client.db("editor_db");
        const accounts = await db
            .collection("module_accounts")
            .find({ ownerIdentifier })
            .project({ accountIdentifier: 1, createdAt: 1, _id: 0 })
            .sort({ createdAt: -1 })
            .toArray();
        return NextResponse.json(accounts);
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

// DELETE /api/module-accounts?identifier=xxx
export async function DELETE(request: Request) {
    const ownerIdentifier = await getCallerIdentifier(request);
    if (!ownerIdentifier) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const accountIdentifier = searchParams.get("identifier");
    if (!accountIdentifier) {
        return NextResponse.json({ error: "identifier is required" }, { status: 400 });
    }

    try {
        const client = await clientPromise;
        const db = client.db("editor_db");
        const result = await db
            .collection("module_accounts")
            .deleteOne({ ownerIdentifier, accountIdentifier });

        if (result.deletedCount === 0) {
            return NextResponse.json({ error: "Not found or not yours" }, { status: 404 });
        }
        return NextResponse.json({ message: "Deleted" });
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
