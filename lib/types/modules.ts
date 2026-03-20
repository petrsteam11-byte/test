export type ModuleType = "code" | "url";
export type WizardStep = "account" | "content";

export interface ModuleMeta {
    _id: string;
    name: string;
    type: ModuleType;
    url?: string;
    accountIdentifier?: string;
    createdAt?: string;
    updatedAt?: string;
}

export interface ModuleAccount {
    accountIdentifier: string;
    createdAt?: string;
}
