import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <section className="center-block">
      <h1>404</h1>
      <p>Sorry, this page does not exist.</p>
      <Link to="/" className="btn btn-primary">
        Go to home
      </Link>
    </section>
  );
}