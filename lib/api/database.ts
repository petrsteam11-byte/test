import { APIClient } from ".";
import { Student, Group, Teacher } from "./types";

export class DatabaseAPI {
    private client: APIClient;

    constructor(client: APIClient) {
        this.client = client;
    }

    async getAllStudents(): Promise<Student[]> {
        return this.client.request<Student[]>("/database/studenti");
    }

    async searchStudents(filter: any = {}, options: any = {}): Promise<Student[]> {
        return this.client.request<Student[]>("/database/studenti/search", {
            method: "POST",
            body: JSON.stringify({ filter, ...options })
        });
    }

    async getAllGroups(): Promise<Group[]> {
        return this.client.request<Group[]>("/database/skupiny");
    }

    async getAllTeachers(): Promise<Teacher[]> {
        return this.client.request<Teacher[]>("/database/ucitele");
    }

    async createRecord<T>(collection: string, data: T): Promise<any> {
        return this.client.request<any>(`/database/${collection}`, {
            method: "POST",
            body: JSON.stringify(data),
        });
    }

    async editRecord(collection: string, query: object, document: object): Promise<any> {
        return this.client.request<any>(`/database/${collection}/edit`, {
            method: "POST",
            body: JSON.stringify({ query, document }),
        });
    }

    async deleteRecord(collection: string, filter: object | string[]): Promise<any> {
        return this.client.request<any>(`/database/${collection}/delete`, {
            method: "POST",
            body: JSON.stringify(filter),
        });
    }

    async findStudentByDiscordId(discordId: string): Promise<Student | null> {
        try {
            try {
                const results = await this.searchStudents({ discord: discordId });
                if (results && results.length > 0) {
                    return results[0];
                }
            } catch (searchError) {
                console.warn("Search endpoint failed, falling back to getAllStudents:", searchError);
            }

            const allStudents = await this.getAllStudents();
            const found = allStudents.find(s => s.discord === discordId);
            return found || null;
        } catch (err) {
            console.error("Error finding student by Discord ID:", err);
            return null;
        }
    }

    async findGroupsByIdentifiers(identifiers: string[]): Promise<Group[]> {
        try {
            const allGroups = await this.getAllGroups();
            return allGroups.filter(group => identifiers.includes(group.identifier));
        } catch (err) {
            console.error("Error finding groups by identifiers:", err);
            return [];
        }
    }

    async findStudentClass(studentGroupIdentifiers: string[]): Promise<Group | null> {
        try {
            const groups = await this.findGroupsByIdentifiers(studentGroupIdentifiers);
            const classGroup = groups.find(g => g.trida === true);
            return classGroup || null;
        } catch (err) {
            console.error("Error finding student class:", err);
            return null;
        }
    }
}
