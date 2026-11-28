import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <p>© 2026 Kazakhstan Applications Hub · KBTU React project</p>
        <nav className="footer-links" aria-label="Footer">
          <Link to="/about">About</Link>
          <Link to="/universities">Universities</Link>
        </nav>
      </div>
    </footer>
  );
}