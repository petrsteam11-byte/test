import { APIClient } from ".";
import { ServerStatus, ServerInfo } from "./types";

export class CIMAPI{
    private client: APIClient;

    constructor(client: APIClient){
        this.client = client;
    }

    async getStatus(): Promise<ServerStatus>{
        return await this.client.request<ServerStatus>("/cim/status");
    }


    async whoAreYou(): Promise<ServerInfo>{
        return await this.client.request<ServerInfo>("/cim/whoAreYou", {
            method: "POST"
        });
    }

    async getModuleEndpoints(moduleId: string): Promise<string[]>{
        return await this.client.request<string[]>("/cim/moduleEndpoints", {
            method: "POST",
            body: JSON.stringify({ moduleId })
        });
    }

    async isModuleActive(moduleId: string): Promise<boolean>{
        const response = await this.client.request<{ active: boolean }>("/cim/moduleActive", {
            method: "POST",
            body: JSON.stringify({ moduleId })
        });
        return response.active;
    }
}