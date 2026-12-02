import { Fragment } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import CompareButton from "../components/universities/CompareButton";
import CostCalculator from "../components/universities/CostCalculator";
import FavoriteButton from "../components/universities/FavoriteButton";
import Button from "../components/ui/Button";
import Card from "../components/ui/Card";
import EmptyState from "../components/ui/EmptyState";
import ErrorMessage from "../components/ui/ErrorMessage";
import Icon from "../components/ui/Icon";
import Loader from "../components/ui/Loader";
import useFetch from "../hooks/useFetch";
import { getUniversity } from "../services/universityService";
import {
  DEGREE_LABELS,
  formatMoney,
  formatNumber,
  labelFor,
  UNIVERSITY_TYPE_LABELS,
} from "../utils/format";

// "12" -> 12; "abc", "0", "-3", "1.5" -> null
function parseId(value) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

function YesNo({ value }) {
  return (
    <span className={value ? "yes" : "no"}>
      <Icon name={value ? "check_circle" : "cancel"} />
      {value ? "Yes" : "No"}
    </span>
  );
}

function NotFound({ backTo }) {
  return (
    <EmptyState
      icon="school"
      title="University not found"
      action={<Button to={backTo}>Back to universities</Button>}
    >
      This university does not exist or the link is wrong.
    </EmptyState>
  );
}

export default function UniversityDetails() {
  const params = useParams();
  const location = useLocation();
  const id = parseId(params.id);

  // Go back to the same filtered list the user came from
  const backTo = `/universities${location.state?.fromList ?? ""}`;

  // An invalid id never reaches the API (key = null skips loading)
  const { data: university, loading, error, reload } = useFetch(
    id === null ? null : `universities/${id}`,
    (signal) => getUniversity(id, { signal })
  );

  if (id === null) return <NotFound backTo={backTo} />;
  if (error?.status === 404) return <NotFound backTo={backTo} />;
  if (error) {
    return <ErrorMessage error={error} title="Could not load this university" onRetry={reload} />;
  }
  if (loading || !university) return <Loader text="Loading university..." />;

  const facts = [
    { label: "City", value: university.city },
    { label: "Type", value: labelFor(UNIVERSITY_TYPE_LABELS, university.type) },
    { label: "Founded", value: university.founded_year },
    { label: "Tuition per year", value: formatMoney(university.tuition_per_year) },
    { label: "Students", value: formatNumber(university.students_count) },
    { label: "Languages", value: university.languages.join(", ") },
    { label: "Dormitory", value: <YesNo value={university.has_dormitory} /> },
    { label: "Scholarships", value: <YesNo value={university.has_scholarships} /> },
  ];

  return (
    <article className="details">
      <Link to={backTo} className="back-link">
        <Icon name="arrow_back" />
        Back to universities
      </Link>

      <header className="details-head">
        <div className="details-title">
          <h1>{university.name}</h1>
          <p className="details-sub">
            <Icon name="location_on" />
            {university.city}
            <span className="tag">{labelFor(UNIVERSITY_TYPE_LABELS, university.type)}</span>
          </p>
        </div>

        <div className="details-actions">
          <CompareButton university={university} withLabel />
          <FavoriteButton university={university} withLabel />
          <Button variant="primary" icon="send" to={`/applications?university=${university.id}`}>
            Apply
          </Button>
        </div>
      </header>

      <div className="details-layout">
        <div className="details-main">
          {university.description && (
            <Card as="section" aria-labelledby="about-title">
              <h2 id="about-title">About</h2>
              <p className="details-description">{university.description}</p>
              {university.website && (
                <a
                  className="details-website"
                  href={university.website}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Icon name="open_in_new" />
                  Visit the official website
                </a>
              )}
            </Card>
          )}

          <CostCalculator key={university.id} university={university} />

          <Card as="section" aria-labelledby="programs-title">
            <h2 id="programs-title">
              Programs <span className="muted">({university.programs.length})</span>
            </h2>
            {university.programs.length === 0 ? (
              <p className="muted">This university has no programs listed yet.</p>
            ) : (
              <ul className="program-list">
                {university.programs.map((program) => (
                  <li key={program.id} className="program">
                    <div>
                      <h3 className="program-name">{program.name}</h3>
                      <p className="muted">{program.field_of_study}</p>
                    </div>
                    <ul className="program-tags" aria-label="Program details">
                      <li className="tag">{labelFor(DEGREE_LABELS, program.degree_level)}</li>
                      <li className="tag">{program.language}</li>
                      <li className="tag">
                        {program.duration_years} {program.duration_years === 1 ? "year" : "years"}
                      </li>
                    </ul>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>

        <Card as="aside" className="details-facts" aria-labelledby="facts-title">
          <h2 id="facts-title">Key facts</h2>
          <dl className="info-list">
            {facts.map((fact) => (
              <Fragment key={fact.label}>
                <dt>{fact.label}</dt>
                <dd>{fact.value}</dd>
              </Fragment>
            ))}
          </dl>
        </Card>
      </div>
    </article>
  );
}
