import { APIClient } from ".";
import { DiscordUserData } from "./types";

export class DISCORDAPI{
    private client: APIClient;

    constructor(client: APIClient){
        this.client = client;
    }

    async auth(email: string): Promise<string>{
        const payload = { mail: email };
        return this.client.requestText("/discord/v0/auth", {
            method: "POST",
            body: JSON.stringify(payload)
        });
    }

    async getUser(): Promise<DiscordUserData>{
        return this.client.request<DiscordUserData>("/discord/v0/user");
    }

}