import { Lock } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import LoginRegister from "@/components/loginRegister";

interface AuthGateProps {
    message?: string;
}

export function AuthGate({ message = "Pro přístup se musíte přihlásit." }: AuthGateProps) {
    return (
        <div className="min-h-screen py-8 px-4 flex items-center justify-center">
            <Card className="border-white/20 dark:border-zinc-700/50 bg-white/10 dark:bg-zinc-800/30 backdrop-blur-lg max-w-sm w-full">
                <CardContent className="py-12 text-center space-y-5">
                    <div className="flex justify-center">
                        <div className="p-4 rounded-2xl bg-emerald-500/10">
                            <Lock className="w-8 h-8 text-emerald-500" />
                        </div>
                    </div>
                    <div>
                        <h2 className="text-xl font-semibold mb-2">Přihlášení vyžadováno</h2>
                        <p className="text-muted-foreground text-sm">{message}</p>
                    </div>
                    <div className="flex justify-center">
                        <LoginRegister />
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
