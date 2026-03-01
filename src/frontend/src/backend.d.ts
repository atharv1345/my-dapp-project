import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface IdleChatLog {
    character1: string;
    character2: string;
    conversation: string;
    timestamp: Time;
}
export type Time = bigint;
export interface Memory {
    key: string;
    value: string;
}
export interface backendInterface {
    clearIdleChatLogs(): Promise<void>;
    deleteMemory(key: string): Promise<void>;
    getAllMemories(): Promise<Array<Memory>>;
    getIdleChatLogs(): Promise<Array<IdleChatLog>>;
    saveIdleChatLog(character1: string, character2: string, conversation: string): Promise<void>;
    saveMemory(key: string, value: string): Promise<void>;
}
