// Central API Types and Enums
// Based on: https://prestizni-intranet.gitbook.io/central-api

export enum StatusCode {
  SUCCESS = 0,
  UNAUTHORIZED = 103,
  INVALID_CREDENTIALS = 1,
  USER_NOT_FOUND = 2,
  EMAIL_ALREADY_EXISTS = 3,
  USERNAME_ALREADY_EXISTS = 4,
  INVALID_VERIFICATION_CODE = 5,
  EMAIL_NOT_VERIFIED = 6,
  ACCOUNT_SUSPENDED = 7,
  INSUFFICIENT_PERMISSIONS = 8,
  RATE_LIMIT_EXCEEDED = 9,
  INTERNAL_SERVER_ERROR = 500,
}

export enum UserGroup {
  SYSTEM = "system",
  MODULE = "module",
  ADMINISTRATOR = "administrator",
  MODERATOR = "moderator",
  TEACHER = "teacher",
  STUDENT = "student",
}

export enum AccessLevel {
  NONE = 0,
  READ = 10,
  READ_DELETE = 20,
  READ_DELETE_WRITE = 30,
  FULL_ACCESS = 100,
}

export interface APIResponse<T = unknown> {
  message: {
    content: string;
    code: StatusCode;
  };
  data?: T;
}

export interface UserProfile {
  identifier: string;
  email: string;
  discord?: string;  // API returns "discord" not "discordId"
  accessGroup: number;  // API returns numeric accessGroup
  accessLevel: number;  // API returns numeric accessLevel
}

export interface ServerStatus {
  status: number;
  version: string;
  modules: ModuleInfo[];
  uptime: number;
  timestamp: number;
}

export interface ModuleEndpoint {
  path: string;
  method: number;  // 0 = GET, 1 = POST
  accessGroup: number;
  accessLevel: number;
  params: string[];
  userWhitelist: string[];
}

export interface ModuleInfo {
  identifier: string;
  version: string;
  endpoints: ModuleEndpoint[];
  timeOut: number;
}

export interface ServerInfo {
  version: string;
  nodeModules?: Record<string, string>;
  ram?: {
    total: number;
    used: number;
    free: number;
  };
}

export interface OAuthProvider {
  provider: "discord" | "google" | "github";
  authUrl: string;
  state: string;
}

export interface LoginResponse {
  message?: string;
}

export interface RegisterResponse {
  message: string;
}

export interface VerifyResponse {
  message: string;
}

export interface IsLoggedInResponse {
  message: {
    code: StatusCode;
  };
}

export interface UpdateEmailRequest {
  newEmail: string;
  password: string;
}

export interface UpdateDiscordRequest {
  discordId: string;
}

export interface DeleteAccountRequest {
  code?: string;
}

export interface DiscordUserData {
  display_name: string;
  global_name: string;
  user_name: string;
  avatar: string;
  join_date: string;
  user_id: string;
  owned_project: string | null;
  highest_role: string;
}

// Database Module Types
// Based on: https://xx0055.gitbook.io/modul-verejne-databaze

export interface SkolaAccount {
  fullname: string;
  bakaID: string;
  email: string;
  skupiny?: string[];  // Array of group identifiers (not IDs!)
  zakemOd?: string;  // Student start date
  phones?: number[];   // Array of phone numbers (teachers only)
}

export interface Student {
  _id?: string;
  displayName?: string;
  skolaAcc?: SkolaAccount;
  discord?: string;  // Discord ID (numeric string, not mention format)
  apiAcc?: {
    accessGroup: number;
    accessLevel: number;
    email: string;
    identifier: string;
  };
  lastModified?: number;
}

export interface Group {
  _id?: string;
  identifier: string;  // Short code like "9C", "AN", "B3"
  fullname: string;    // Display name like "2.C", "3.H"
  head?: string;       // Teacher name
  trida: boolean;      // Is this a class (vs other group type)
  category?: string;   // Study program code
  ucebna?: string;     // Classroom number
  obor?: string;       // Field of study (classes only)
  lastModified?: number;
}

export interface Teacher {
  _id?: string;
  here: boolean;  // Whether teacher is currently at school
  skolaAcc: SkolaAccount;
}
