"use client";

import { DiscordUserData } from "@/lib/api/types";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar, User } from "lucide-react";

interface DiscordUserCardProps {
    discordData: DiscordUserData | null;
    isLoading?: boolean;
    isConnected: boolean;
    onConnect: () => void;
    onUpdate: () => void;
}

export default function DiscordUserCard({
    discordData,
    isLoading = false,
    isConnected,
    onConnect,
    onUpdate
}: DiscordUserCardProps) {
    const DiscordIcon = () => (
        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
            <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515a.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0a12.64 12.64 0 0 0-.617-1.25a.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057a19.9 19.9 0 0 0 5.993 3.03a.078.078 0 0 0 .084-.028a14.09 14.09 0 0 0 1.226-1.994a.076.076 0 0 0-.041-.106a13.107 13.107 0 0 1-1.872-.892a.077.077 0 0 1-.008-.128a10.2 10.2 0 0 0 .372-.292a.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127a12.299 12.299 0 0 1-1.873.892a.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028a19.839 19.839 0 0 0 6.002-3.03a.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419c0-1.333.956-2.419 2.157-2.419c1.21 0 2.176 1.096 2.157 2.42c0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419c0-1.333.955-2.419 2.157-2.419c1.21 0 2.176 1.096 2.157 2.42c0 1.333-.946 2.418-2.157 2.418z"/>
        </svg>
    );

    // Pokud není propojený Discord
    if (!isConnected) {
        return (
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <DiscordIcon />
                        Discord
                    </CardTitle>
                    <CardDescription>Propojení s Discord účtem</CardDescription>
                </CardHeader>
                <CardContent>
                    <Button
                        onClick={onConnect}
                        variant="outline"
                        className="w-full sm:w-auto whitespace-nowrap"
                    >
                        Propojit Discord
                    </Button>
                </CardContent>
            </Card>
        );
    }

    // Pokud je propojený, ale ještě se načítají data
    if (isLoading || !discordData) {
        return (
            <Card>
                <CardHeader>
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                        <div>
                            <CardTitle className="flex items-center gap-2">
                                <DiscordIcon />
                                Discord profil
                            </CardTitle>
                            <CardDescription>Informace o vašem propojeném Discord účtu</CardDescription>
                        </div>
                        <Button
                            onClick={onUpdate}
                            variant="outline"
                            size="sm"
                            className="whitespace-nowrap"
                        >
                            Změnit Discord
                        </Button>
                    </div>
                </CardHeader>
                <CardContent className="py-8">
                    <p className="text-center text-muted-foreground">Načítám Discord data...</p>
                </CardContent>
            </Card>
        );
    }

    // Pokud je propojený a máme data
    const joinDate = new Date(discordData.join_date);
    const formattedDate = joinDate.toLocaleDateString('cs-CZ', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });

    return (
        <Card>
            <CardHeader>
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                    <div>
                        <CardTitle className="flex items-center gap-2">
                            <DiscordIcon />
                            Discord profil
                        </CardTitle>
                        <CardDescription>Informace o vašem propojeném Discord účtu</CardDescription>
                    </div>
                    <Button
                        onClick={onUpdate}
                        variant="outline"
                        size="sm"
                        className="whitespace-nowrap"
                    >
                        Změnit Discord
                    </Button>
                </div>
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                    <Avatar className="h-16 w-16 sm:h-20 sm:w-20">
                        <AvatarImage src={discordData.avatar} alt={discordData.global_name} />
                        <AvatarFallback>
                            {discordData.global_name.charAt(0).toUpperCase()}
                        </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 space-y-2">
                        <div>
                            <h3 className="text-xl font-bold">{discordData.display_name}</h3>
                            <p className="text-sm text-muted-foreground">@{discordData.user_name}</p>
                        </div>
                        {discordData.highest_role && (
                            <Badge variant="secondary" className="text-xs">
                                {discordData.highest_role}
                            </Badge>
                        )}
                    </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t">
                    <div className="space-y-1">
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <User className="h-4 w-4" />
                            <span>Globální jméno</span>
                        </div>
                        <p className="font-medium">{discordData.global_name}</p>
                    </div>
                    <div className="space-y-1">
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <Calendar className="h-4 w-4" />
                            <span>Připojen</span>
                        </div>
                        <p className="font-medium">{formattedDate}</p>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}
