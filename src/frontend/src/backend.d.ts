import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export type Time = bigint;
export interface AnonQuestion {
    id: bigint;
    createdAt: Time;
    answer?: string;
    questionText: string;
    isAnswered: boolean;
    answeredBy?: Principal;
}
export interface HealthArticle {
    id: bigint;
    title: string;
    topic: string;
    postedBy: Principal;
    body: string;
    createdAt: Time;
}
export interface UserProfile {
    name: string;
}
export interface Opportunity {
    id: bigint;
    title: string;
    postedBy: Principal;
    createdAt: Time;
    description: string;
    deadline: string;
    category: OpportunityCategory;
    applicationLink: string;
}
export enum OpportunityCategory {
    job = "job",
    scholarship = "scholarship",
    fellowship = "fellowship",
    training = "training"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    answerAnonQuestion(id: bigint, answer: string): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    assignPeerEducator(user: Principal): Promise<void>;
    createHealthArticle(title: string, body: string, topic: string): Promise<void>;
    createOpportunity(title: string, description: string, category: OpportunityCategory, deadline: string, applicationLink: string): Promise<void>;
    deleteHealthArticle(id: bigint): Promise<void>;
    deleteOpportunity(id: bigint): Promise<void>;
    getAllQuestions(): Promise<Array<AnonQuestion>>;
    getAnsweredQuestions(): Promise<Array<AnonQuestion>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getHealthArticle(id: bigint): Promise<HealthArticle>;
    getHealthArticles(): Promise<Array<HealthArticle>>;
    getOpportunities(): Promise<Array<Opportunity>>;
    getOpportunity(id: bigint): Promise<Opportunity>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    initialize(): Promise<void>;
    isCallerAdmin(): Promise<boolean>;
    isPeerEducator(user: Principal): Promise<boolean>;
    revokePeerEducator(user: Principal): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    submitAnonQuestion(questionText: string): Promise<void>;
    updateHealthArticle(id: bigint, title: string, body: string, topic: string): Promise<void>;
    updateOpportunity(id: bigint, title: string, description: string, category: OpportunityCategory, deadline: string, applicationLink: string): Promise<void>;
}
