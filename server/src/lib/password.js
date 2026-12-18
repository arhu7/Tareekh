// Password hashing with bcrypt.
//
// - Passwords are never stored: only a salted bcrypt hash ("$2b$12$<salt><hash>").
//   bcrypt generates a fresh random salt for every hash, so two users with the
//   same password get different hashes.
// - The cost factor (BCRYPT_ROUNDS, default 12 = 2^12 rounds) makes every guess
//   slow for an attacker who steals the database. It can be raised later:
//   older hashes are upgraded automatically the next time their owner signs in.
// - bcrypt only reads the first 72 bytes of a password, so longer ones are
//   refused instead of being silently truncated.
import bcrypt from "bcrypt";

export const ROUNDS = Math.min(15, Math.max(10, Number(process.env.BCRYPT_ROUNDS) || 12));
export const MIN_LENGTH = 8;
export const MAX_BYTES = 72;

/** Returns an error message, or null when the password is acceptable. */
export function passwordProblem(password) {
  if (typeof password !== "string" || password.length < MIN_LENGTH) return `Password must be at least ${MIN_LENGTH} characters.`;
  if (Buffer.byteLength(password, "utf8") > MAX_BYTES) return `Password must be at most ${MAX_BYTES} bytes.`;
  if (/^(.)\1*$/.test(password)) return "Password cannot be one repeated character.";
  return null;
}

export const hashPassword = (password) => bcrypt.hash(password, ROUNDS);

export const verifyPassword = (password, hash) =>
  typeof password === "string" && typeof hash === "string" ? bcrypt.compare(password, hash) : Promise.resolve(false);

/** True when a hash was made with fewer rounds than the current setting. */
export const needsRehash = (hash) => bcrypt.getRounds(hash) < ROUNDS;

// When a username does not exist, we still run one bcrypt comparison against
// this dummy hash, so the response takes as long as a real wrong password and
// response times do not reveal which usernames are registered.
const DUMMY_HASH = bcrypt.hashSync("tareekh-timing-guard", ROUNDS);
export const burnTime = (password) => bcrypt.compare(String(password), DUMMY_HASH).then(() => false);

export const BCRYPT_HASH = /^\$2[aby]\$\d{2}\$[./A-Za-z0-9]{53}$/;
