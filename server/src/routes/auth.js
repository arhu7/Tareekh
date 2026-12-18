import { Router } from "express";
import User from "../models/User.js";
import { requireAuth, signToken } from "../middleware/auth.js";
import { passwordProblem, burnTime } from "../lib/password.js";

const router = Router();

// Brute-force guard: bcrypt makes stolen hashes slow to crack, and this makes
// online guessing slow too. 8 failed sign-ins for one name from one address
// lock that pair out for 15 minutes.
const WINDOW_MS = 15 * 60 * 1000;
const MAX_FAILS = 8;
const fails = new Map();
const failKey = (req, username) => `${req.ip}|${username.toLowerCase()}`;
function lockedFor(key) {
  const f = fails.get(key);
  if (!f || Date.now() - f.first > WINDOW_MS) return 0;
  return f.count >= MAX_FAILS ? Math.ceil((f.first + WINDOW_MS - Date.now()) / 60000) : 0;
}
function recordFail(key) {
  const f = fails.get(key);
  if (!f || Date.now() - f.first > WINDOW_MS) fails.set(key, { first: Date.now(), count: 1 });
  else f.count += 1;
  if (fails.size > 10000) fails.clear(); // keep memory bounded
}

router.post("/register", async (req, res) => {
  const username = String(req.body?.username ?? "");
  const password = req.body?.password;
  if (!/^[a-zA-Z0-9_]{3,24}$/.test(username)) {
    return res.status(400).json({ error: "Username must be 3–24 letters, numbers or underscores." });
  }
  const problem = passwordProblem(password);
  if (problem) return res.status(400).json({ error: problem });
  if (password.toLowerCase().includes(username.toLowerCase())) {
    return res.status(400).json({ error: "Password cannot contain your username." });
  }
  if (await User.exists({ username: new RegExp(`^${username}$`, "i") })) {
    return res.status(409).json({ error: "That name is already taken in the court registry." });
  }
  const user = await User.create({ username, passwordHash: await User.hashPassword(password) });
  res.status(201).json({ token: signToken(user), user });
});

router.post("/login", async (req, res) => {
  const username = String(req.body?.username ?? "");
  const password = String(req.body?.password ?? "");
  const key = failKey(req, username);
  const wait = lockedFor(key);
  if (wait) return res.status(429).json({ error: `Too many failed attempts. Try again in ${wait} minute${wait === 1 ? "" : "s"}.` });

  const user = await User.findOne({ username }).select("+passwordHash");
  // Always run bcrypt once, so unknown names take as long as wrong passwords.
  const ok = user ? await user.checkPassword(password) : await burnTime(password);
  if (!ok) {
    recordFail(key);
    return res.status(401).json({ error: "Wrong username or password." });
  }
  fails.delete(key);
  await user.upgradeHash(password);
  res.json({ token: signToken(user), user });
});

router.get("/me", requireAuth, async (req, res) => {
  const user = await User.findById(req.user.id);
  if (!user) return res.status(401).json({ error: "Account not found." });
  res.json({ user });
});

export default router;
