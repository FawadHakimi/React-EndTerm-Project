import { Link, useLocation } from "react-router-dom";
import UniversityCard from "../components/universities/UniversityCard";
import Button from "../components/ui/Button";
import EmptyState from "../components/ui/EmptyState";
import ErrorMessage from "../components/ui/ErrorMessage";
import Icon from "../components/ui/Icon";
import Loader from "../components/ui/Loader";
import useFavorites from "../hooks/useFavorites";

export default function Favorites() {
  const { favorites, count, loading, error, isGuest, reload } = useFavorites();
  const location = useLocation();

  function renderList() {
    if (loading) return <Loader text="Loading your favorites..." />;
    if (error) return <ErrorMessage error={error} title="Could not load favorites" onRetry={reload} />;
    if (count === 0) {
      return (
        <EmptyState
          icon="favorite"
          title="No favorites yet"
          action={<Button to="/universities" variant="primary">Browse universities</Button>}
        >
          Tap the heart on a university to save it here.
        </EmptyState>
      );
    }
    return (
      <div className="uni-grid fav-grid">
        {favorites.map((university) => (
          <UniversityCard key={university.id} university={university} />
        ))}
      </div>
    );
  }

  return (
    <section>
      <header className="uni-page-head">
        <h1>Favorites</h1>
        {!loading && !error && (
          <p className="muted">
            {count} saved {count === 1 ? "university" : "universities"}
          </p>
        )}
      </header>

      {isGuest && (
        <div className="banner banner-info">
          <Icon name="info" />
          <span>
            These favorites are saved on this device only.{" "}
            <Link to="/login" state={{ from: location }}>
              Sign in
            </Link>{" "}
            to keep them in your account.
          </span>
        </div>
      )}

      {renderList()}
    </section>
  );
}
