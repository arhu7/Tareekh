import jwt from "jsonwebtoken";

export const secret = () => process.env.JWT_SECRET || "dev-only-secret-change-me";

export function signToken(user) {
  return jwt.sign({ sub: String(user._id), username: user.username }, secret(), { expiresIn: "7d" });
}

function readUser(req) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) return null;
  try {
    const payload = jwt.verify(token, secret());
    return { id: payload.sub, username: payload.username };
  } catch {
    return null;
  }
}

// Rejects the request unless it carries a valid token.
export function requireAuth(req, res, next) {
  req.user = readUser(req);
  if (!req.user) return res.status(401).json({ error: "Please sign in to continue." });
  next();
}

// Attaches req.user when a valid token is present, but never rejects.
export function optionalAuth(req, _res, next) {
  req.user = readUser(req);
  next();
}
