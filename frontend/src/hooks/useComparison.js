import { useEffect, useMemo, useRef } from "react";
import { useSearchParams } from "react-router-dom";
import { MAX_COMPARE } from "../context/compareContext";
import { getUniversity } from "../services/universityService";
import { estimateCost } from "../utils/costs";
import useCompare from "./useCompare";
import useFetch from "./useFetch";

// "1,5,abc,5,9" -> [1, 5, 9] (valid, unique, at most 3)
function parseIds(value) {
  const ids = (value ?? "")
    .split(",")
    .map(Number)
    .filter((id) => Number.isInteger(id) && id > 0);
  return [...new Set(ids)].slice(0, MAX_COMPARE);
}

// Index of the best value in a row (ties: no winner, so nothing is highlighted)
function bestIndex(values, better) {
  const usable = values.filter((value) => value !== null);
  if (usable.length < 2) return -1;
  const best = usable.reduce((a, b) => (better(a, b) ? a : b));
  const winners = values.filter((value) => value === best);
  return winners.length === 1 ? values.indexOf(best) : -1;
}

/*
  Business logic of the Compare page.
  - The URL (?ids=1,5,9) decides what is compared, so the page can be shared.
  - Without ids in the URL, the picked list from CompareContext is used.
  - Every university is loaded with the details endpoint (cached), in parallel.
  - The "best" value of each row is worked out here, not in the page.
*/
export default function useComparison() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { list, replaceCompare, removeFromCompare } = useCompare();

  const urlIds = parseIds(searchParams.get("ids"));
  const ids = urlIds.length ? urlIds : list.map((item) => item.id);
  const key = ids.length ? `compare/${ids.join(",")}` : null;

  // Keep the URL in step with what is shown (replace: no extra history entry)
  useEffect(() => {
    if (!urlIds.length && ids.length) {
      setSearchParams({ ids: ids.join(",") }, { replace: true });
    }
  }, [urlIds.length, ids, setSearchParams]);

  // One request per university; a missing one (bad id) does not break the others
  const { data, loading, error, reload } = useFetch(key, (signal) =>
    Promise.allSettled(ids.map((id) => getUniversity(id, { signal }))).then((results) => {
      if (signal.aborted) throw new DOMException("Aborted", "AbortError");
      const failed = results.find(
        (result) => result.status === "rejected" && result.reason?.status !== 404
      );
      if (failed) throw failed.reason; // offline, server error...
      return {
        key,
        universities: results.filter((r) => r.status === "fulfilled").map((r) => r.value),
        missing: ids.filter((_, index) => results[index].status === "rejected"),
      };
    })
  );

  // Only use data loaded for the ids on screen now (not an older answer)
  const current = data?.key === key ? data : null;
  const universities = useMemo(() => current?.universities ?? [], [current]);

  // A shared link should also update the picked list (so the bar matches the page).
  // Runs only when new universities arrive, not on every list change: otherwise
  // removing a column would be undone before the URL catches up.
  const listRef = useRef(list);
  useEffect(() => {
    listRef.current = list;
  });
  useEffect(() => {
    if (!universities.length) return;
    const picked = listRef.current;
    const same =
      picked.length === universities.length &&
      picked.every((item, i) => item.id === universities[i].id);
    if (!same) replaceCompare(universities.map((u) => ({ id: u.id, name: u.name })));
  }, [universities, replaceCompare]);

  const rows = useMemo(() => {
    if (!universities.length) return [];

    const cost = universities.map(
      (u) =>
        estimateCost({
          tuitionPerYear: u.tuition_per_year,
          city: u.city,
          years: 1,
          housing: u.has_dormitory ? "dormitory" : "rent",
        }).perYear
    );
    const count = (u, level) => u.programs.filter((p) => p.degree_level === level).length;

    // kind: how to show the value; better(a, b): true when a is better than b
    const spec = [
      { label: "City", kind: "text", values: universities.map((u) => u.city) },
      { label: "Type", kind: "type", values: universities.map((u) => u.type) },
      { label: "Popularity rank", kind: "rank", values: universities.map((u) => u.rank ?? null), better: (a, b) => a < b },
      { label: "Tuition per year", kind: "money", values: universities.map((u) => u.tuition_per_year), better: (a, b) => a < b },
      { label: "Estimated cost per year", hint: "Tuition + housing + daily costs", kind: "money", values: cost, better: (a, b) => a < b },
      { label: "Students", kind: "number", values: universities.map((u) => u.students_count), better: (a, b) => a > b },
      { label: "Founded", kind: "text", values: universities.map((u) => u.founded_year), better: (a, b) => a < b },
      { label: "Languages", kind: "list", values: universities.map((u) => u.languages) },
      { label: "Dormitory", kind: "bool", values: universities.map((u) => u.has_dormitory) },
      { label: "Scholarships", kind: "bool", values: universities.map((u) => u.has_scholarships) },
      { label: "Bachelor programs", kind: "number", values: universities.map((u) => count(u, "bachelor")), better: (a, b) => a > b },
      { label: "Master programs", kind: "number", values: universities.map((u) => count(u, "master")), better: (a, b) => a > b },
    ];

    return spec.map((row) => ({
      ...row,
      best: row.better ? bestIndex(row.values, row.better) : -1,
    }));
  }, [universities]);

  // Remove a column: from the picked list and from the URL (the URL decides what is shown)
  function remove(id) {
    removeFromCompare(id);
    const rest = universities.map((u) => u.id).filter((other) => other !== id);
    setSearchParams(rest.length ? { ids: rest.join(",") } : {}, { replace: true });
  }

  return {
    ids,
    remove,
    universities,
    missing: current?.missing ?? [],
    rows,
    loaded: current !== null,
    loading,
    error,
    reload,
    isEmpty: ids.length === 0,
  };
}
