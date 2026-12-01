import { Link, useLocation } from "react-router-dom";
import Card from "../ui/Card";
import FavoriteButton from "./FavoriteButton";
import Icon from "../ui/Icon";
import {
  formatMoney,
  formatNumber,
  labelFor,
  UNIVERSITY_TYPE_LABELS,
} from "../../utils/format";

export default function UniversityCard({ university }) {
  const location = useLocation();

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
          <FavoriteButton university={university} />
        </div>
      </div>

      <p className="uni-card-city">
        <Icon name="location_on" />
        {university.city}
        <span className="tag">{labelFor(UNIVERSITY_TYPE_LABELS, university.type)}</span>
      </p>

      <dl className="uni-card-facts">
        <div>
          <dt>Tuition</dt>
          <dd>{formatMoney(university.tuition_per_year)} / year</dd>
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

      <ul className="uni-card-tags" aria-label="Features">
        {university.languages.map((language) => (
          <li key={language} className="tag">
            {language}
          </li>
        ))}
        {university.has_dormitory && (
          <li className="tag tag-feature">
            <Icon name="bed" />
            Dormitory
          </li>
        )}
        {university.has_scholarships && (
          <li className="tag tag-feature">
            <Icon name="workspace_premium" />
            Scholarships
          </li>
        )}
      </ul>
    </Card>
  );
}
