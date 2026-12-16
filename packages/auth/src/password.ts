import { hash, verify, type Options } from "@node-rs/argon2";

/**
 * OWASP minimum Argon2id setting: 19 MiB memory, 2 iterations, 1 lane.
 * The encoded hash carries its own parameters, so verification remains stable if the
 * defaults change later.
 */
export const argon2Options: Options = {
  // @node-rs/argon2 uses 2 for Argon2id. The enum is ambient and cannot be used with
  // verbatimModuleSyntax, so the documented numeric value is used.
  algorithm: 2,
  memoryCost: 19_456,
  timeCost: 2,
  parallelism: 1,
  outputLen: 32,
};

export async function hashPassword(password: string): Promise<string> {
  return hash(password, argon2Options);
}

export async function verifyPassword({
  hash: storedHash,
  password,
}: {
  hash: string;
  password: string;
}): Promise<boolean> {
  try {
    return await verify(storedHash, password, argon2Options);
  } catch {
    return false;
  }
}
