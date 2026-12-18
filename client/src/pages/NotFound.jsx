import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="container pad center notfound">
      <p className="eyebrow">Lost in the archives</p>
      <h1 className="display display--xl">This page was never written.</h1>
      <p className="muted">Perhaps it belongs to another timeline.</p>
      <Link to="/chronicle" className="btn btn--gold">Return to the chronicle</Link>
    </div>
  );
}
