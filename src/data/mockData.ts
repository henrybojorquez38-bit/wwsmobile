import { ChatContact, ChatMessage, WhatsAppStatus } from '../types';

// Zero demo/seed contacts, messages or statuses — only real user-added/imported data is persisted.
export const INITIAL_CONTACTS: ChatContact[] = [];

export const INITIAL_MESSAGES: Record<string, ChatMessage[]> = {};

export const INITIAL_STATUSES: WhatsAppStatus[] = [];
