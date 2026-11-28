import { Link, useParams } from "react-router-dom";

export default function UniversityDetails() {
  const { id } = useParams();

  return (
    <section>
      <Link to="/universities">← Back to universities</Link>
      <h1>University #{id}</h1>
      <p className="muted">The full details page is built in Step 12.</p>
    </section>
  );
}