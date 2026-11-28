import { Link } from "react-router-dom";

export default function Home() {
  return (
    <>
      <section className="hero">
        <h1>One application. Many Kazakhstan universities.</h1>
        <p>
          Browse more than 130 universities, write your application once, and
          send it to as many universities as you want. Follow every decision in
          one place.
        </p>
        <div className="hero-actions">
          <Link to="/universities" className="btn btn-gold">
            Browse universities
          </Link>
          <Link to="/signup" className="btn btn-outline-light">
            Create account
          </Link>
        </div>
      </section>

      <section className="card-grid">
        <article className="card">
          <h3>1. Explore</h3>
          <p>
            Search and filter universities by city, tuition, language,
            dormitory and scholarships.
          </p>
        </article>
        <article className="card">
          <h3>2. Apply once</h3>
          <p>
            Fill in your details, language test score and motivation text one
            time.
          </p>
        </article>
        <article className="card">
          <h3>3. Track results</h3>
          <p>
            Send to many universities and watch each status change on your
            dashboard.
          </p>
        </article>
      </section>
    </>
  );
}