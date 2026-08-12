export type IdempotentOperation = "token-launch" | "trade" | "claim" | "admin-action";

export interface IdempotencyRecord<T = unknown> {
  key: string;
  subject: string;
  operation: IdempotentOperation;
  requestHash: string;
  response?: T;
  createdAt: string;
  expiresAt: string;
}

export interface IdempotencyStore {
  find<T>(key: string, subject: string, operation: IdempotentOperation): Promise<IdempotencyRecord<T> | null>;
  reserve(input: Omit<IdempotencyRecord, "createdAt">): Promise<boolean>;
  complete<T>(key: string, subject: string, operation: IdempotentOperation, response: T): Promise<void>;
}
