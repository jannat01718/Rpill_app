export type RpillObjectKind = "token-artwork" | "profile-avatar" | "export";

export interface StoredObject {
  key: string;
  kind: RpillObjectKind;
  contentType: string;
  sizeBytes: number;
  sha256: string;
  createdAt: string;
}

export interface PutObjectInput {
  key: string;
  kind: RpillObjectKind;
  contentType: string;
  body: Uint8Array;
  sha256: string;
}

export interface ObjectStorage {
  put(input: PutObjectInput): Promise<StoredObject>;
  createReadUrl(key: string, expiresInSeconds: number): Promise<string>;
  delete(key: string): Promise<void>;
}
