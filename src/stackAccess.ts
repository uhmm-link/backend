import { createHmac, pbkdf2Sync, randomBytes, timingSafeEqual } from "crypto";

const PASSWORD_ITERATIONS = 100000;
const PASSWORD_KEYLEN = 64;
const PASSWORD_SALT_LEN = 16;
const TOKEN_TTL_MS = 12 * 60 * 60 * 1000;

export function hashLinkPassword(password: string, salt?: string): { hash: string; salt: string } {
  const saltBytes = salt ? Buffer.from(salt, "hex") : randomBytes(PASSWORD_SALT_LEN);
  const saltHex = saltBytes.toString("hex");
  const hash = pbkdf2Sync(password, saltBytes, PASSWORD_ITERATIONS, PASSWORD_KEYLEN, "sha256");
  return { hash: hash.toString("hex"), salt: saltHex };
}

export function verifyLinkPassword(password: string, storedHash: string, salt: string): boolean {
  const { hash } = hashLinkPassword(password, salt);
  if (hash.length !== storedHash.length) return false;
  try {
    return timingSafeEqual(Buffer.from(hash, "hex"), Buffer.from(storedHash, "hex"));
  } catch {
    return false;
  }
}

export function signStackAccess(stackId: string, passwordHash: string): string {
  const exp = Date.now() + TOKEN_TTL_MS;
  const payload = `${stackId}.${exp}`;
  const sig = createHmac("sha256", passwordHash).update(payload).digest("base64url");
  return `${payload}.${sig}`;
}

export function verifyStackAccessToken(token: string, stackId: string, passwordHash: string): boolean {
  const parts = token.split(".");
  if (parts.length !== 3) return false;
  const [id, expStr, sig] = parts;
  if (id !== stackId) return false;
  const exp = Number(expStr);
  if (!Number.isFinite(exp) || exp < Date.now()) return false;
  const expected = createHmac("sha256", passwordHash).update(`${id}.${expStr}`).digest("base64url");
  try {
    return timingSafeEqual(Buffer.from(sig), Buffer.from(expected));
  } catch {
    return false;
  }
}
