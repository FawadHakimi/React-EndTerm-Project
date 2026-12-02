import useFavorites from "../../hooks/useFavorites";
import Icon from "../ui/Icon";

// A heart toggle. withLabel shows "Save" / "Saved" next to the heart.
export default function FavoriteButton({ university, withLabel = false }) {
  const { isFavorite, isPending, toggleFavorite, loading } = useFavorites();
  const saved = isFavorite(university.id);
  // Wait until the list is loaded, so a click is not overwritten by it
  const disabled = loading || isPending(university.id);

  const label = saved
    ? `Remove ${university.name} from favorites`
    : `Save ${university.name} to favorites`;

  return (
    <button
      type="button"
      className={[
        withLabel ? "btn btn-outlined has-icon fav-btn" : "icon-btn fav-btn",
        saved && "is-saved",
      ]
        .filter(Boolean)
        .join(" ")}
      aria-pressed={saved}
      aria-label={withLabel ? undefined : label}
      title={label}
      disabled={disabled}
      onClick={() => toggleFavorite(university)}
    >
      <Icon name="favorite" filled={saved} size={withLabel ? "md" : "lg"} />
      {withLabel && <span>{saved ? "Saved" : "Save"}</span>}
    </button>
  );
}
