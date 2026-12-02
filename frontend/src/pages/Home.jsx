import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import UniversityCard from "../components/universities/UniversityCard";
import Button from "../components/ui/Button";
import Icon from "../components/ui/Icon";
import useAuth from "../hooks/useAuth";
import useFetch from "../hooks/useFetch";
import { getFilterOptions, getUniversities } from "../services/universityService";
import { formatNumber } from "../utils/format";

// These use the same query names as our API filters
const quickFilters = [
  { label: "Almaty", query: "city=Almaty", icon: "location_on" },
  { label: "Astana", query: "city=Astana", icon: "location_on" },
  { label: "Scholarships", query: "has_scholarship=true", icon: "workspace_premium" },
  { label: "Dormitory", query: "has_dormitory=true", icon: "bed" },
  { label: "Taught in English", query: "language=English", icon: "translate" },
];

const steps = [
  {
    icon: "search",
    title: "Find universities",
    text: "Search 130 universities and filter by city, tuition, language, dormitory and scholarships.",
  },
  {
    icon: "description",
    title: "Write one application",
    text: "Your passport details, school, GPA, language test and motivation, filled in only once.",
  },
  {
    icon: "send",
    title: "Send it everywhere",
    text: "Choose as many universities as you like and send the same application in one click.",
  },
  {
    icon: "insights",
    title: "Follow every decision",
    text: "See which universities are reviewing it, which accepted you, and your acceptance rate.",
  },
];

const features = [
  {
    icon: "tune",
    title: "Filters that matter",
    text: "Tuition range, teaching language, degree level, dormitory and scholarships.",
  },
  {
    icon: "favorite",
    title: "Save favorites",
    text: "Keep a shortlist even before you sign up. It moves to your account when you log in.",
  },
  {
    icon: "autorenew",
    title: "Live status updates",
    text: "Statuses change from Sent to Under review to a decision, without refreshing the page.",
  },
  {
    icon: "wifi_off",
    title: "Works offline",
    text: "Install it like an app. Universities you opened before still open without internet.",
  },
];

export default function Home() {
  const [query, setQuery] = useState("");
  const navigate = useNavigate();
  const { user } = useAuth();

  // The 6 best-known universities (the API sorts by rank by default)
  const popular = useFetch("home/popular", (signal) =>
    getUniversities({ ordering: "rank", page_size: 6 }, { signal })
  );
  const options = useFetch("filter-options", (signal) => getFilterOptions({ signal }));

  const universityCount = popular.data?.count;
  const cityCount = options.data?.cities?.length;

  function handleSearch(event) {
    event.preventDefault();
    const text = query.trim();
    navigate(text ? `/universities?search=${encodeURIComponent(text)}` : "/universities");
  }

  return (
    <div className="home">
      {/* ---------- Hero ---------- */}
      <section className="hero">
        <p className="eyebrow">
          <Icon name="public" />
          For international students
        </p>
        <h1>
          Apply to universities in Kazakhstan with <span className="accent">one application</span>
        </h1>
        <p className="hero-subtitle">
          Compare universities, fill in your application once, and send it to as many as you like.
          Every decision shows up in one place.
        </p>

        <form className="hero-search" role="search" onSubmit={handleSearch}>
          <Icon name="search" />
          <input
            type="search"
            aria-label="Search universities or cities"
            placeholder="Search a university or a city"
            autoComplete="off"
            enterKeyHint="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          <Button variant="primary" type="submit">
            Search
          </Button>
        </form>

        <div className="quick-filters" aria-label="Popular searches">
          {quickFilters.map((filter) => (
            <Link key={filter.label} to={`/universities?${filter.query}`} className="chip">
              <Icon name={filter.icon} />
              {filter.label}
            </Link>
          ))}
        </div>

        <dl className="hero-stats">
          <div>
            <dt>Universities</dt>
            <dd className="num">{universityCount ? formatNumber(universityCount) : "130"}</dd>
          </div>
          <div>
            <dt>Cities</dt>
            <dd className="num">{cityCount ?? "20"}</dd>
          </div>
          <div>
            <dt>Application for all</dt>
            <dd className="num">1</dd>
          </div>
          <div>
            <dt>Cost</dt>
            <dd>Free</dd>
          </div>
        </dl>
      </section>

      {/* ---------- Popular universities ---------- */}
      <section className="section">
        <div className="section-head">
          <div>
            <h2>Most popular universities</h2>
            <p className="muted">The best-known universities in Kazakhstan.</p>
          </div>
          <Button variant="outlined" to="/universities" className="only-wide">
            See all universities
          </Button>
        </div>

        {popular.error ? (
          <p className="muted">
            Could not load universities right now. <Link to="/universities">Open the full list</Link>
          </p>
        ) : (
          <div className="uni-grid home-grid" aria-busy={popular.loading}>
            {popular.data
              ? popular.data.results.map((university) => (
                  <UniversityCard key={university.id} university={university} />
                ))
              : Array.from({ length: 6 }, (_, index) => (
                  <div key={index} className="card uni-card" aria-hidden="true">
                    <div className="skeleton" style={{ height: 44, width: "75%" }} />
                    <div className="skeleton" style={{ height: 24, width: "45%" }} />
                    <div className="skeleton" style={{ height: 68 }} />
                    <div className="skeleton" style={{ height: 20, width: "60%" }} />
                    <div className="skeleton" style={{ height: 32 }} />
                  </div>
                ))}
          </div>
        )}
        <Button variant="outlined" to="/universities" className="only-compact home-see-all">
          See all universities
        </Button>
      </section>

      {/* ---------- How it works ---------- */}
      <section className="section">
        <div className="section-head">
          <div>
            <h2>How it works</h2>
            <p className="muted">From searching to a decision in four steps.</p>
          </div>
        </div>
        <ol className="steps">
          {steps.map((step, index) => (
            <li key={step.title} className="card step">
              <div className="step-top">
                <span className="step-icon">
                  <Icon name={step.icon} weight="duotone" />
                </span>
                <span className="step-number">Step {index + 1}</span>
              </div>
              <h3>{step.title}</h3>
              <p className="muted">{step.text}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* ---------- Features ---------- */}
      <section className="section">
        <div className="section-head">
          <div>
            <h2>Made for applicants</h2>
            <p className="muted">Everything you need, nothing you don't.</p>
          </div>
        </div>
        <div className="features">
          {features.map((feature) => (
            <div key={feature.title} className="feature">
              <span className="feature-icon">
                <Icon name={feature.icon} weight="duotone" />
              </span>
              <div>
                <h3>{feature.title}</h3>
                <p className="muted">{feature.text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ---------- Call to action ---------- */}
      <section className="cta">
        <div>
          <h2>Ready to start?</h2>
          <p>
            {user
              ? "Your application is one step away."
              : "Create a free account and write your application in a few minutes."}
          </p>
        </div>
        <div className="cta-actions">
          {user ? (
            <Button variant="primary" icon="description" to="/applications">
              My application
            </Button>
          ) : (
            <Button variant="primary" to="/signup">
              Create a free account
            </Button>
          )}
          <Button variant="outlined" to="/about">
            Learn more
          </Button>
        </div>
      </section>
    </div>
  );
}
