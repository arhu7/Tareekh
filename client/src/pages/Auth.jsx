import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../lib/auth.jsx";
import { Star8 } from "../components/Icons.jsx";

import { assetFor } from "../lib/images.js";
export default function Auth({ mode }) {
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const next = params.get("next")?.startsWith("/") ? params.get("next") : "/gallery";
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const isLogin = mode === "login";

  const submit = async (e) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      await signIn(isLogin ? "login" : "register", username.trim(), password);
      navigate(next);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth">
      <div className="auth-art" style={{ backgroundImage: `url(${assetFor("shahjahan")})` }} aria-hidden="true" />
      <form className="auth-card" onSubmit={submit}>
        <Star8 size={34} className="auth-mark" />
        <h1 className="display display--md">{isLogin ? "Return to court" : "Join the court"}</h1>
        <p className="muted">{isLogin ? "Sign in to publish chronicles and cast your votes." : "Create an account to publish your alternate histories."}</p>
        <div className="field">
          <label htmlFor="u">Username</label>
          <input id="u" autoComplete="username" value={username} onChange={(e) => setUsername(e.target.value)} required minLength={3} maxLength={24} pattern="[A-Za-z0-9_]+" title="Letters, numbers and underscores" />
        </div>
        <div className="field">
          <label htmlFor="p">Password</label>
          <input id="p" type="password" autoComplete={isLogin ? "current-password" : "new-password"} value={password} onChange={(e) => setPassword(e.target.value)} required minLength={8} maxLength={72} />
        </div>
        {error && <p className="form-error" role="alert">{error}</p>}
        <button className="btn btn--gold btn--block btn--lg" disabled={busy}>{busy ? "One moment…" : isLogin ? "Sign in" : "Create account"}</button>
        <p className="auth-switch">
          {isLogin ? <>New here? <Link to={`/join?next=${encodeURIComponent(next)}`}>Create an account</Link></> : <>Already a member? <Link to={`/signin?next=${encodeURIComponent(next)}`}>Sign in</Link></>}
        </p>
        {isLogin && <p className="muted small center">Demo account: <code>chronicler</code> / <code>chronicler123</code></p>}
      </form>
    </div>
  );
}
