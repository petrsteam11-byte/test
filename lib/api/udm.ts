import { APIClient } from ".";
import {
    UserProfile,
    UpdateEmailRequest,
    UpdateDiscordRequest,
    DeleteAccountRequest,
    APIResponse
} from "./types";

export class UDMAPI {
    private client: APIClient;

    constructor(client: APIClient) {
        this.client = client;
    }

    async getProfile(): Promise<UserProfile> {
        return await this.client.request<UserProfile>("/udm");
    }

    async updateEmail(newEmail: string, password: string): Promise<APIResponse> {
        const payload: UpdateEmailRequest = { newEmail, password };
        return await this.client.request<APIResponse>("/udm/email", {
            method: "POST",
            body: JSON.stringify(payload)
        });
    }

    async updateDiscord(discordId: string): Promise<APIResponse> {
        const payload: UpdateDiscordRequest = { discordId };
        return await this.client.request<APIResponse>("/udm/discord", {
            method: "POST",
            body: JSON.stringify(payload)
        });
    }

    async terminateAccount(code?: string): Promise<APIResponse> {
        const payload: DeleteAccountRequest = { code };
        return await this.client.request<APIResponse>("/udm/terminateAccount", {
            method: "POST",
            body: JSON.stringify(payload)
        });
    }

    async updatePassword(oldPassword: string, newPassword: string): Promise<APIResponse> {
        const payload = { oldPassword, newPassword };
        return await this.client.request<APIResponse>("/udm/password", {
            method: "POST",
            body: JSON.stringify(payload)
        });
    }
}
