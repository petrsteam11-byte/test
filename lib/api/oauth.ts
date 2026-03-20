import { APIClient } from ".";
import { OAuthProvider, APIResponse } from "./types";

export class OAuth2API {
    private client: APIClient;

    constructor(client: APIClient) {
        this.client = client;
    }

    async requestOAuth(provider: "discord" | "google" | "github"): Promise<OAuthProvider> {
        return await this.client.request<OAuthProvider>("/oauth2/request", {
            method: "POST",
            body: JSON.stringify({ provider })
        });
    }

    async oauthLogin(code: string, state: string): Promise<APIResponse> {
        return await this.client.request<APIResponse>("/oauth2/login", {
            method: "POST",
            body: JSON.stringify({ code, state })
        });
    }

    async unlinkProvider(provider: "discord" | "google" | "github"): Promise<APIResponse> {
        return await this.client.request<APIResponse>("/oauth2/unlink", {
            method: "POST",
            body: JSON.stringify({ provider })
        });
    }

    async getLinkedProviders(): Promise<string[]> {
        return await this.client.request<string[]>("/oauth2/linked");
    }
}
