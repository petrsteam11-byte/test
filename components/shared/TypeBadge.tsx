import { Code, Link } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { ModuleType } from "@/lib/types/modules";

export function TypeBadge({ type }: { type: ModuleType }) {
    if (type === "code") {
        return (
            <Badge variant="secondary" className="text-xs bg-orange-500/10 text-orange-600 dark:text-orange-400">
                <Code className="w-3 h-3 mr-1" /> HTML/CSS/JS
            </Badge>
        );
    }
    return (
        <Badge variant="secondary" className="text-xs bg-blue-500/10 text-blue-600 dark:text-blue-400">
            <Link className="w-3 h-3 mr-1" /> URL
        </Badge>
    );
}
