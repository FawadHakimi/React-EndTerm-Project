import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <p>© 2026 Kazakhstan Applications Hub · KBTU React project</p>
        <nav className="footer-links" aria-label="Footer">
          <Link to="/universities">Universities</Link>
          <Link to="/applications">My application</Link>
          <Link to="/about">About</Link>
        </nav>
      </div>
    </footer>
  );
}