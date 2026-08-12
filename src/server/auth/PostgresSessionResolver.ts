import type { SessionResolver } from "@/server/runtime/session";
import type { AuthRepository } from "@/server/repositories/contracts";
import { hashSessionToken, readSessionToken } from "./sessionToken";

export class PostgresSessionResolver implements SessionResolver {
  constructor(private readonly auth: AuthRepository) {}
  async resolve(request: Request) {
    const token = readSessionToken(request);
    return token ? this.auth.findSessionByTokenHash(hashSessionToken(token)) : null;
  }
}
