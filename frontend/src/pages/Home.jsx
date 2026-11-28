import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Button from "../components/ui/Button";
import Icon from "../components/ui/Icon";

// These use the same query names as our API filters
const quickFilters = [
  { label: "Almaty", query: "city=Almaty" },
  { label: "Astana", query: "city=Astana" },
  { label: "Scholarships", query: "has_scholarship=true" },
  { label: "Dormitory", query: "has_dormitory=true" },
  { label: "English taught", query: "language=English" },
];

const steps = [
  {
    title: "Explore",
    text: "Search and filter universities by city, tuition, language, dormitory and scholarships.",
  },
  {
    title: "Apply once",
    text: "Fill in your details, language test score and motivation text one time.",
  },
  {
    title: "Track results",
    text: "Send to many universities and follow each status on your dashboard.",
  },
];

export default function Home() {
  const [query, setQuery] = useState("");
  const navigate = useNavigate();

  function handleSearch(event) {
    event.preventDefault();
    const text = query.trim();
    navigate(
      text ? `/universities?search=${encodeURIComponent(text)}` : "/universities"
    );
  }

  return (
    <>
      <section className="hero">
        <h1>
          One application.
          <br />
          Many Kazakhstan universities.
        </h1>
        <p className="hero-subtitle">
          Browse universities, write your application once, and send it to as
          many as you want. Follow every decision in one place.
        </p>

        <form className="hero-search" role="search" onSubmit={handleSearch}>
          <Icon name="search" size="lg" />
          <input
            type="search"
            aria-label="Search universities or cities"
            placeholder="Search universities or cities"
            autoComplete="off"
            enterKeyHint="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          <Button variant="primary" type="submit">
            Search
          </Button>
        </form>

        <div className="quick-filters">
          {quickFilters.map((filter) => (
            <Link
              key={filter.label}
              to={`/universities?${filter.query}`}
              className="chip"
            >
              {filter.label}
            </Link>
          ))}
        </div>
      </section>

      <section className="section">
        <h2>How it works</h2>
        <div className="steps">
          {steps.map((step, index) => (
            <article key={step.title} className="card">
              <span className="step-number">{index + 1}</span>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}