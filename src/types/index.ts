export type Role = 'admin' | 'analyst';
export type PageKey = 'overview' | 'assistant' | 'queries' | 'automations' | 'builder' | 'permissions' | 'audit';
export interface User { name: string; role: Role; email: string; }
export interface QueryProposal {
  interpretation: string;
  clarificationNeeded: boolean;
  clarificationQuestion: string | null;
  tables: string[];
  fields: string[];
  filters: string[];
  orderBy: string[];
  sql: string;
  explanation: string;
}
export interface ValidationResult { valid: boolean; errors: string[]; warnings: string[]; tables: string[]; }
export interface AuditEntry {
  id: string; action: string; description: string; actor: string; timestamp: string;
  status: 'success' | 'blocked' | 'pending' | 'info'; sql?: string; question?: string;
}
export interface QueryRecord {
  id: string; question: string; sql: string; createdAt: string; status: 'executed' | 'blocked' | 'cancelled';
  rows: number; durationMs: number; explanation: string;
}
