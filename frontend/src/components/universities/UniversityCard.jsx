import { Link, useLocation } from "react-router-dom";
import Card from "../ui/Card";
import CompareButton from "./CompareButton";
import FavoriteButton from "./FavoriteButton";
import Icon from "../ui/Icon";
import {
  formatMoney,
  formatNumber,
  labelFor,
  UNIVERSITY_TYPE_LABELS,
} from "../../utils/format";

// Dormitory / scholarships are always shown, in the same place on every card:
// highlighted when the university has it, gray when it does not.
function Feature({ on, icon, label }) {
  return (
    <li className={on ? "uni-feature is-on" : "uni-feature"}>
      <Icon name={on ? icon : "remove"} />
      <span>
        {label}
        <span className="visually-hidden">: {on ? "yes" : "no"}</span>
      </span>
    </li>
  );
}

/*
  Every card has the same rows, top to bottom, so a grid of cards lines up:
  1. name (always 2 lines high) + heart
  2. city · type
  3. three facts in equal columns
  4. languages (one line)
  5. dormitory + scholarships
*/
const TOP_COUNT = 10;

export default function UniversityCard({ university }) {
  const location = useLocation();
  // The 10 best-known universities get a "Top" badge (rank comes from the API)
  const isTop = typeof university.rank === "number" && university.rank <= TOP_COUNT;

  return (
    <Card as="article" interactive className="uni-card">
      <div className="uni-card-head">
        <h3 className="uni-card-title">
          {/* The link is stretched over the whole card (see .card-link).
              `fromList` lets the details page link back to the same filters. */}
          <Link
            to={`/universities/${university.id}`}
            state={{ fromList: location.pathname === "/universities" ? location.search : "" }}
            className="card-link"
          >
            {university.name}
          </Link>
        </h3>
        {/* .card-controls sits above the stretched link, so it stays clickable */}
        <div className="card-controls">
          <CompareButton university={university} />
          <FavoriteButton university={university} />
        </div>
      </div>

      <p className="uni-card-meta">
        <Icon name="location_on" />
        <span>{university.city}</span>
        <span aria-hidden="true">·</span>
        <span>{labelFor(UNIVERSITY_TYPE_LABELS, university.type)}</span>
        {isTop && (
          <span className="uni-card-top" title="One of the best-known universities in Kazakhstan">
            <Icon name="star" filled />
            Top
          </span>
        )}
      </p>

      <dl className="uni-card-facts">
        <div>
          <dt>Tuition / year</dt>
          <dd>{formatMoney(university.tuition_per_year)}</dd>
        </div>
        <div>
          <dt>Students</dt>
          <dd>{formatNumber(university.students_count)}</dd>
        </div>
        <div>
          <dt>Founded</dt>
          <dd>{university.founded_year}</dd>
        </div>
      </dl>

      <div className="uni-card-foot">
        <p className="uni-card-langs">
          <Icon name="translate" />
          <span>{university.languages.join(", ") || "Not listed"}</span>
        </p>
        <ul className="uni-card-features" aria-label="Facilities">
          <Feature on={university.has_dormitory} icon="bed" label="Dormitory" />
          <Feature on={university.has_scholarships} icon="workspace_premium" label="Scholarships" />
        </ul>
      </div>
    </Card>
  );
}
