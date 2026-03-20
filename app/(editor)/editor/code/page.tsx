import { Suspense } from "react";
import CodeEditorClient from "./CodeEditorClient";

export default function CodeEditorPage() {
    return (
        <Suspense fallback={
            <div className="flex items-center justify-center h-screen bg-gray-50 text-gray-500 text-sm">
                Načítání editoru…
            </div>
        }>
            <CodeEditorClient />
        </Suspense>
    );
}
