"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { spi } from "@/lib/api/sdk";
import { type UserProfile, type DiscordUserData, StatusCode } from "@/lib/api/types";
import { APIError } from "@/lib/api";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { ErrorBox } from "@/components/shared/ErrorBox";
import { EmailDialog } from "./_components/EmailDialog";
import { PasswordDialog } from "./_components/PasswordDialog";
import { DeleteAccountDialog } from "./_components/DeleteAccountDialog";
import { ProfileSkeleton, DiscordCardSkeleton } from "@/components/ui/skeleton";
import DiscordUserCard from "@/components/discordUserCard";
import { User, Mail, LogOut, Trash2, Key } from "lucide-react";

export default function AccountPage() {
    const router = useRouter();
    const [profile, setProfile] = useState<UserProfile | null>(null);
    const [discordData, setDiscordData] = useState<DiscordUserData | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isLoadingDiscord, setIsLoadingDiscord] = useState(false);
    const [error, setError] = useState("");

    const loadProfile = async () => {
        try {
            setIsLoading(true);
            const data = await spi.udm.getProfile();
            setProfile(data);
            if (data.discord) loadDiscordData();
        } catch (err) {
            if (err instanceof APIError && err.code === StatusCode.UNAUTHORIZED) {
                router.push("/");
            } else {
                setError("Nepodařilo se načíst profil");
            }
        } finally {
            setIsLoading(false);
        }
    };

    const loadDiscordData = async () => {
        setIsLoadingDiscord(true);
        try {
            const data = await spi.discord.getUser();
            setDiscordData(data);
        } catch { /* ignore — discord is optional */ } finally {
            setIsLoadingDiscord(false);
        }
    };

    useEffect(() => { loadProfile(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

    const handleLogout = async () => {
        try {
            await spi.users.logout();
            window.dispatchEvent(new Event("authStateChanged"));
            router.push("/");
        } catch {
            setError("Nepodařilo se odhlásit");
        }
    };

    const handleUpdateEmail = async (newEmail: string, password: string) => {
        setError("");
        try {
            await spi.udm.updateEmail(newEmail, password);
            await loadProfile();
        } catch (err) {
            const msg = err instanceof APIError ? err.data?.message?.content || "Nepodařilo se změnit email" : "Nepodařilo se změnit email";
            setError(msg);
        }
    };

    const handleUpdatePassword = async (oldPassword: string, newPassword: string) => {
        setError("");
        try {
            await spi.udm.updatePassword(oldPassword, newPassword);
        } catch (err) {
            const msg = err instanceof APIError ? err.data?.message?.content || "Nepodařilo se změnit heslo" : "Nepodařilo se změnit heslo";
            setError(msg);
            throw new Error(msg);
        }
    };

    const handleConnectDiscord = async () => {
        setError("");
        try {
            const res = await spi.discord.auth(profile?.email || "");
            router.push(res);
            await loadProfile();
        } catch (err) {
            const msg = err instanceof APIError ? err.data?.message?.content || "Nepodařilo se připojit Discord" : "Nepodařilo se připojit Discord";
            setError(msg);
        }
    };

    const handleRequestDeleteCode = async () => {
        await spi.udm.terminateAccount();
    };

    const handleDeleteAccount = async (code: string) => {
        setError("");
        try {
            await spi.udm.terminateAccount(code);
            router.push("/");
        } catch (err) {
            const msg = err instanceof APIError ? err.data?.message?.content || "Nepodařilo se smazat účet" : "Nepodařilo se smazat účet";
            setError(msg);
            throw new Error(msg);
        }
    };

    if (isLoading) {
        return (
            <div className="min-h-screen py-4 sm:py-8 md:py-12 px-3 sm:px-4">
                <div className="max-w-6xl mx-auto space-y-4 sm:space-y-6">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                        <div className="h-9 w-32 bg-gray-200/60 dark:bg-zinc-700/40 rounded animate-pulse" />
                        <div className="h-10 w-32 bg-gray-200/60 dark:bg-zinc-700/40 rounded animate-pulse" />
                    </div>
                    <ProfileSkeleton />
                    <DiscordCardSkeleton />
                    <ProfileSkeleton />
                </div>
            </div>
        );
    }

    if (!profile) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <p className="text-lg text-red-500">Profil se nepodařilo načíst</p>
            </div>
        );
    }

    return (
        <div className="min-h-screen py-4 sm:py-8 md:py-12 px-3 sm:px-4">
            <div className="max-w-6xl mx-auto space-y-4 sm:space-y-6">

                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                    <h1 className="text-2xl sm:text-3xl font-bold">Můj účet</h1>
                    <Button variant="destructive" onClick={handleLogout} className="w-full sm:w-auto cursor-pointer">
                        <LogOut className="mr-2 h-4 w-4" />
                        Odhlásit se
                    </Button>
                </div>

                {error && <ErrorBox message={error} />}

                {/* Základní info */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <User className="h-5 w-5" />
                            Základní informace
                        </CardTitle>
                        <CardDescription>Vaše uživatelské údaje</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <Label className="text-sm font-medium text-muted-foreground">Username</Label>
                                <p className="text-base sm:text-lg font-semibold break-all">{profile.identifier}</p>
                            </div>
                            <div>
                                <Label className="text-sm font-medium text-muted-foreground">Skupina</Label>
                                <p className="text-base sm:text-lg font-semibold">{profile.accessGroup}</p>
                            </div>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <Label className="text-sm font-medium text-muted-foreground">Úroveň přístupu</Label>
                                <p className="text-base sm:text-lg font-semibold">{profile.accessLevel}</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Email */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Mail className="h-5 w-5" />
                            Email
                        </CardTitle>
                        <CardDescription>Správa emailové adresy</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                            <p className="text-base sm:text-lg font-semibold break-all">{profile.email}</p>
                            <EmailDialog onSave={handleUpdateEmail} />
                        </div>
                    </CardContent>
                </Card>

                {/* Discord */}
                <DiscordUserCard
                    discordData={discordData}
                    isLoading={isLoadingDiscord}
                    isConnected={!!profile.discord}
                    onConnect={handleConnectDiscord}
                    onUpdate={handleConnectDiscord}
                />

                {/* Bezpečnost */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Key className="h-5 w-5" />
                            Bezpečnost
                        </CardTitle>
                        <CardDescription>Změna hesla a správa účtu</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <PasswordDialog onSave={handleUpdatePassword} />
                    </CardContent>
                </Card>

                {/* Nebezpečná zóna */}
                <Card className="border-red-500">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-red-500">
                            <Trash2 className="h-5 w-5" />
                            Nebezpečná zóna
                        </CardTitle>
                        <CardDescription>Nevratné akce</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <DeleteAccountDialog
                            onRequestCode={handleRequestDeleteCode}
                            onConfirm={handleDeleteAccount}
                        />
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
