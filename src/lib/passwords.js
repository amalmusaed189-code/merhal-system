// Password rules (FR01.3, FR01.4, decision 36): Argon2id hashing + local list of 10,000 common passwords.
import fs from 'node:fs';
import path from 'node:path';
import argon2 from 'argon2';

const OPTIONS = {
  type: argon2.argon2id,
  memoryCost: 19456,   // 19 MiB
  timeCost: 2,
  parallelism: 1,
  saltLength: 16,
  hashLength: 32
};

// Source: SecLists "10k-most-common.txt" (Daniel Miessler et al., MIT licence).
const LIST = new Set(
  fs.readFileSync(path.resolve('data/common-passwords.txt'), 'utf8')
    .split(/\r?\n/).filter(Boolean).map((p) => p.toLowerCase())
);

export const hashPassword = (plain) => argon2.hash(plain, OPTIONS);

export async function verifyPassword(hash, plain) {
  if (!hash) return false;
  try { return await argon2.verify(hash, plain); } catch { return false; }
}

// Used for unknown usernames so that the response time does not reveal whether an account exists.
let dummyHash = null;
export async function fakeVerify(plain) {
  if (!dummyHash) dummyHash = await argon2.hash('merhal-dummy-password-0000', OPTIONS);
  await verifyPassword(dummyHash, String(plain || ''));
  return false;
}

/** Returns an error code, or null when the password is valid. The password is never trimmed. */
export function passwordProblem(password, confirm, { checkConfirm = true } = {}) {
  if (typeof password !== 'string' || password.length === 0) return { field: 'password', code: 'v_required' };
  if (password.length < 12 || password.length > 64) return { field: 'password', code: 'v_pw_len' };
  if (LIST.has(password.toLowerCase())) return { field: 'password', code: 'v_pw_common' };
  if (checkConfirm && password !== confirm) return { field: 'confirmPassword', code: 'v_pw_match' };
  return null;
}
