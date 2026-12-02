import { MAX_COMPARE } from "../../context/compareContext";
import useCompare from "../../hooks/useCompare";
import Icon from "../ui/Icon";

// Adds / removes a university from the comparison. withLabel shows text too.
export default function CompareButton({ university, withLabel = false }) {
  const { isCompared, isFull, toggleCompare } = useCompare();
  const added = isCompared(university.id);
  const blocked = !added && isFull;

  const label = added
    ? `Remove ${university.name} from comparison`
    : blocked
      ? `You can compare up to ${MAX_COMPARE} universities`
      : `Add ${university.name} to comparison`;

  return (
    <button
      type="button"
      className={[
        withLabel ? "btn btn-outlined has-icon compare-btn" : "icon-btn compare-btn",
        added && "is-added",
      ]
        .filter(Boolean)
        .join(" ")}
      aria-pressed={added}
      aria-label={withLabel ? undefined : label}
      title={label}
      disabled={blocked}
      onClick={() => toggleCompare(university)}
    >
      <Icon name="compare_arrows" filled={added} size={withLabel ? "md" : "lg"} />
      {withLabel && <span>{added ? "Comparing" : "Compare"}</span>}
    </button>
  );
}
