import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { getUniversities, toQueryString } from "../services/universityService";
import useDebounce from "./useDebounce";
import useFetch from "./useFetch";

export const DEFAULT_ORDERING = "rank";

// How many universities one page shows. Chosen in the UI, kept in the URL
// (?page_size=24). Only these values are allowed; anything else falls back to 12.
export const PAGE_SIZE_OPTIONS = [12, 24, 48];
export const DEFAULT_PAGE_SIZE = 12;

// Every filter the API understands (same names in the URL and in the API)
export const FILTER_KEYS = [
  "city",
  "type",
  "language",
  "degree_level",
  "min_tuition",
  "max_tuition",
  "has_dormitory",
  "has_scholarship",
];

function readPage(searchParams) {
  const page = Number(searchParams.get("page"));
  return Number.isInteger(page) && page > 0 ? page : 1;
}

function readPageSize(searchParams) {
  const size = Number(searchParams.get("page_size"));
  return PAGE_SIZE_OPTIONS.includes(size) ? size : DEFAULT_PAGE_SIZE;
}

/*
  The URL is the single source of truth: /universities?search=kaz&city=Almaty&page=2
  - refresh and the back button keep the same list
  - a link to a filtered list can be shared
  The search box has its own fast state; it is written to the URL after a
  400 ms pause (useDebounce), so we do not send a request on every key.
*/
export default function useUniversities() {
  const [searchParams, setSearchParams] = useSearchParams();

  // ---------- Read everything from the URL ----------
  const urlSearch = searchParams.get("search") ?? "";
  // Default: most famous universities first (the API's own default order)
  const ordering = searchParams.get("ordering") ?? DEFAULT_ORDERING;
  const page = readPage(searchParams);
  const pageSize = readPageSize(searchParams);

  const filters = useMemo(() => {
    const result = {};
    for (const key of FILTER_KEYS) result[key] = searchParams.get(key) ?? "";
    return result;
  }, [searchParams]);

  // ---------- Change the URL ----------
  // React Router gives setSearchParams a new identity on every URL change.
  // We keep it in a ref so updateParams never changes; otherwise the search
  // effect below would re-run with an old value and undo "Clear all" or
  // the back button.
  const setSearchParamsRef = useRef(setSearchParams);
  useEffect(() => {
    setSearchParamsRef.current = setSearchParams;
  });

  // changes = { city: "Almaty", type: "" }; empty values are removed.
  // Any change except the page itself goes back to page 1.
  const updateParams = useCallback(
    (changes, { replace = false } = {}) => {
      setSearchParamsRef.current(
        (previous) => {
          const next = new URLSearchParams(previous);
          for (const [key, value] of Object.entries(changes)) {
            if (value === "" || value === null || value === undefined) next.delete(key);
            else next.set(key, String(value));
          }
          if (!("page" in changes)) next.delete("page");
          if (next.get("page") === "1") next.delete("page");
          return next;
        },
        { replace }
      );
    },
    []
  );

  const setFilter = useCallback((key, value) => updateParams({ [key]: value }), [updateParams]);
  const setOrdering = useCallback(
    (value) => updateParams({ ordering: value === DEFAULT_ORDERING ? "" : value }),
    [updateParams]
  );
  const setPage = useCallback((value) => updateParams({ page: value }), [updateParams]);
  // A new page size goes back to page 1 (the old page number may not exist)
  const setPageSize = useCallback(
    (value) => updateParams({ page_size: Number(value) === DEFAULT_PAGE_SIZE ? "" : value }),
    [updateParams]
  );

  // ---------- Search box (debounced) ----------
  const [searchText, setSearchText] = useState(urlSearch);
  const [lastUrlSearch, setLastUrlSearch] = useState(urlSearch);

  // The URL changed from outside (back button, a link): show its value in the box.
  // (Adjusting state during render is React's recommended way for this.)
  if (urlSearch !== lastUrlSearch) {
    setLastUrlSearch(urlSearch);
    // Same text (maybe with a space still being typed): leave the box alone
    if (searchText.trim() !== urlSearch) setSearchText(urlSearch);
  }

  const debouncedSearch = useDebounce(searchText.trim(), 400);

  const urlSearchRef = useRef(urlSearch);
  useEffect(() => {
    urlSearchRef.current = urlSearch;
  });

  // After the pause, write the text to the URL. `replace` keeps the history
  // clean: one back press does not undo one letter.
  useEffect(() => {
    if (debouncedSearch !== urlSearchRef.current) {
      updateParams({ search: debouncedSearch }, { replace: true });
    }
  }, [debouncedSearch, updateParams]);

  const clearAll = useCallback(() => {
    setSearchText("");
    const cleared = { search: "", ordering: "" };
    for (const key of FILTER_KEYS) cleared[key] = "";
    updateParams(cleared);
  }, [updateParams]);

  // ---------- Load from the API ----------
  const apiParams = useMemo(
    () => ({
      ...filters,
      search: urlSearch,
      ordering,
      page,
      page_size: pageSize,
    }),
    [filters, urlSearch, ordering, page, pageSize]
  );

  // The key only changes when a value really changes -> no duplicate requests
  const requestKey = toQueryString(apiParams);
  const { data, loading, error, reload } = useFetch(
    requestKey,
    (signal) => getUniversities(apiParams, { signal }),
    { keepPreviousData: true }
  );

  const count = data?.count ?? 0;
  const activeFilterCount = FILTER_KEYS.filter((key) => filters[key] !== "").length;

  return {
    // values
    searchText,
    filters,
    ordering,
    page,
    pageSize,
    activeFilterCount,
    hasQuery: activeFilterCount > 0 || urlSearch !== "",
    // results
    universities: data?.results ?? [],
    count,
    totalPages: Math.max(1, Math.ceil(count / pageSize)),
    loading,
    error,
    hasLoaded: data !== null,
    reload,
    // actions
    setSearchText,
    setFilter,
    setOrdering,
    setPage,
    setPageSize,
    clearAll,
  };
}
