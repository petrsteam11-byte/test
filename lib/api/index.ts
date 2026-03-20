import { StatusCode } from "./types";

export class APIError extends Error {
    constructor(
        public status: number,
        public statusText: string,
        public data?: any,
        public code?: StatusCode
    ) {
        super(`API Error: ${status} ${statusText}`);
        this.name = 'APIError';
    }
}

export class APIClient{
    private baseUrl: string;

    constructor(baseUrl: string){
        this.baseUrl = baseUrl;
    }

    async request<T>(endpoint: string, options?: RequestInit): Promise<T>{
        try {
            const headers: HeadersInit = {
                "Content-Type": "application/json",
            };

            const res = await fetch(`${this.baseUrl}${endpoint}`, {
                headers,
                credentials: "include",
                ...options,
            })

            let data: any;

            try {
                const text = await res.text();
                if (!text || text.trim() === '') {
                    // Empty response
                    if (!res.ok) {
                        throw new APIError(res.status, res.statusText);
                    }
                    return {} as T;
                }
                data = JSON.parse(text);
            } catch (parseError) {
                if (!res.ok) {
                    throw new APIError(res.status, res.statusText);
                }
                console.error('Failed to parse response:', parseError);
                throw new Error('Failed to parse response as JSON');
            }

            if(!res.ok){
                const errorCode = data?.message?.code as StatusCode | undefined;
                throw new APIError(res.status, res.statusText, data, errorCode);
            }

            return data;
        } catch (error) {
            if (error instanceof APIError) {
                throw error;
            }
            throw new Error(`Network request failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
    }

    async requestText(endpoint: string, options?: RequestInit): Promise<string>{
        try {
            const headers: HeadersInit = {
                "Content-Type": "application/json",
            };

            const res = await fetch(`${this.baseUrl}${endpoint}`, {
                headers,
                credentials: "include",
                ...options,
            })

            if(!res.ok){
                throw new APIError(res.status, res.statusText);
            }

            return await res.text();
        } catch (error) {
            if (error instanceof APIError) {
                throw error;
            }
            throw new Error(`Network request failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
    }
}