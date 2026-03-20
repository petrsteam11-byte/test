import { APIClient } from ".";
import {
    LoginResponse,
    VerifyResponse
} from "./types";

export class UsersAPI{
    private client: APIClient;

    constructor(client: APIClient){
        this.client = client;
    }

    async login(identifier: string, pass: string): Promise<LoginResponse>{
        const payload = {identifier, pass}
        const response = await this.client.request<LoginResponse>("/auth/login", {
            method: "POST",
            body: JSON.stringify(payload)
        });

        return response;
    }

    async register(identifier: string, pass: string, email: string): Promise<string>{
        const payload = {identifier, pass, email}
        return await this.client.request<string>("/auth/register", {
            method: "POST",
            body: JSON.stringify(payload)
        })
    }

    async verify(email: string, code: string): Promise<VerifyResponse>{
        const payload = {email, code}
        return await this.client.request<VerifyResponse>("/auth/verifyEmail", {
            method: "POST",
            body: JSON.stringify(payload)
        })
    }

    async isLoggedIn(): Promise<boolean>{
        try {
            await this.client.request("/udm");
            return true;
        } catch (error) {
            return false;
        }
    }

    async logout(): Promise<void>{
        try{
            await this.client.request("/auth/logout", {
                method: "POST"
            })
        } catch (error) {
            console.log(error)
        }
    }


}
