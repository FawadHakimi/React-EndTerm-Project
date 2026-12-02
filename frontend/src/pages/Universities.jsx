import { useEffect, useState } from "react";
import UniversityCard from "../components/universities/UniversityCard";
import UniversityFilters from "../components/universities/UniversityFilters";
import Button from "../components/ui/Button";
import EmptyState from "../components/ui/EmptyState";
import ErrorMessage from "../components/ui/ErrorMessage";
import Icon from "../components/ui/Icon";
import Pagination from "../components/ui/Pagination";
import Select from "../components/ui/Select";
import useFetch from "../hooks/useFetch";
import useUniversities, { PAGE_SIZE_OPTIONS } from "../hooks/useUniversities";
import { getFilterOptions } from "../services/universityService";
import { formatNumber } from "../utils/format";

const PAGE_SIZE_CHOICES = PAGE_SIZE_OPTIONS.map((size) => ({
  value: size,
  label: `${size} per page`,
}));

const SORT_OPTIONS = [
  { value: "rank", label: "Most popular" },
  { value: "name", label: "Name (A–Z)" },
  { value: "-name", label: "Name (Z–A)" },
  { value: "tuition_per_year", label: "Tuition: low to high" },
  { value: "-tuition_per_year", label: "Tuition: high to low" },
  { value: "-students_count", label: "Most students" },
  { value: "founded_year", label: "Oldest first" },
  { value: "-founded_year", label: "Newest first" },
];

function SkeletonGrid() {
  return (
    <div className="uni-grid" aria-hidden="true">
      {Array.from({ length: 6 }, (_, index) => (
        <div key={index} className="card uni-card">
          {/* Same rows and heights as a real card, so nothing jumps */}
          <div className="skeleton" style={{ height: 44, width: "75%" }} />
          <div className="skeleton" style={{ height: 24, width: "45%" }} />
          <div className="skeleton" style={{ height: 68 }} />
          <div className="skeleton" style={{ height: 20, width: "60%" }} />
          <div className="skeleton" style={{ height: 32 }} />
        </div>
      ))}
    </div>
  );
}

export default function Universities() {
  const list = useUniversities();
  const { data: filterOptions } = useFetch("filter-options", (signal) =>
    getFilterOptions({ signal })
  );
  const [filtersOpen, setFiltersOpen] = useState(false);

  // Escape closes the filters sheet (small screens)
  useEffect(() => {
    if (!filtersOpen) return;
    function handleKeyDown(event) {
      if (event.key === "Escape") setFiltersOpen(false);
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [filtersOpen]);

  function changePage(page) {
    list.setPage(page);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // "Showing 1–12 of 130" (or a short status while there are no results).
  // On an error the message below the toolbar explains it, so this stays empty.
  function rangeText() {
    if (list.error) return "";
    if (!list.hasLoaded) return "Loading universities...";
    if (list.count === 0) return "0 universities";
    const first = (list.page - 1) * list.pageSize + 1;
    const last = Math.min(list.page * list.pageSize, list.count);
    return `Showing ${first}–${last} of ${formatNumber(list.count)}`;
  }

  function renderResults() {
    if (list.error) {
      // e.g. /universities?page=99 when there are only 11 pages
      if (list.error.status === 404 && list.page > 1) {
        return (
          <EmptyState
            icon="find_in_page"
            title="This page does not exist"
            action={<Button onClick={() => changePage(1)}>Go to the first page</Button>}
          >
            There are fewer results than that. Start from the first page.
          </EmptyState>
        );
      }
      // A bad value in the URL, e.g. ?type=banana: retrying will not help
      if (list.error.status === 400) {
        return (
          <EmptyState
            icon="filter_alt_off"
            title="Some filters are not valid"
            action={<Button onClick={list.clearAll}>Clear search and filters</Button>}
          >
            {list.error.message}
          </EmptyState>
        );
      }
      return <ErrorMessage error={list.error} title="Could not load universities" onRetry={list.reload} />;
    }

    if (!list.hasLoaded) return <SkeletonGrid />;

    if (list.count === 0) {
      return (
        <EmptyState
          icon="search_off"
          title="No universities match"
          action={
            list.hasQuery && (
              <Button variant="tonal" onClick={list.clearAll}>
                Clear search and filters
              </Button>
            )
          }
        >
          Try a different search or remove some filters.
        </EmptyState>
      );
    }

    return (
      <>
        <div className={list.loading ? "uni-grid is-stale" : "uni-grid"} aria-busy={list.loading}>
          {list.universities.map((university) => (
            <UniversityCard key={university.id} university={university} />
          ))}
        </div>
        <div className="uni-pager">
          <Pagination
            page={list.page}
            totalPages={list.totalPages}
            onChange={changePage}
            disabled={list.loading}
          />
          <Select
            className="page-size-select"
            aria-label="Universities per page"
            value={list.pageSize}
            options={PAGE_SIZE_CHOICES}
            onChange={(event) => {
              list.setPageSize(event.target.value);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          />
        </div>
      </>
    );
  }

  return (
    <section className="uni-page">
      <header className="uni-page-head">
        <div>
          <h1>Universities</h1>
          <p className="muted" aria-live="polite">
            {list.error
              ? ""
              : list.hasLoaded
                ? `${formatNumber(list.count)} ${list.count === 1 ? "university" : "universities"} found`
                : "Loading universities..."}
          </p>
        </div>
      </header>

      <div className="uni-layout">
        <aside
          id="university-filters"
          className={filtersOpen ? "uni-filters is-open" : "uni-filters"}
          aria-label="Filters"
        >
          <div className="uni-filters-head">
            <h2>Filters</h2>
            {list.hasQuery && (
              <Button variant="text" onClick={list.clearAll}>
                Clear all
              </Button>
            )}
            <button
              type="button"
              className="icon-btn only-compact"
              aria-label="Close filters"
              onClick={() => setFiltersOpen(false)}
            >
              <Icon name="close" />
            </button>
          </div>
          <div className="uni-filters-body">
            <UniversityFilters
              filters={list.filters}
              options={filterOptions}
              onChange={list.setFilter}
            />
          </div>
          <div className="uni-filters-foot only-compact">
            <Button variant="primary" className="btn-block" onClick={() => setFiltersOpen(false)}>
              {list.hasLoaded ? `Show ${formatNumber(list.count)} results` : "Show results"}
            </Button>
          </div>
        </aside>
        {/* Dark layer behind the filters sheet on small screens */}
        {filtersOpen && (
          <div className="scrim only-compact" aria-hidden="true" onClick={() => setFiltersOpen(false)} />
        )}

        <div className="uni-results">
          <form className="list-search" role="search" onSubmit={(event) => event.preventDefault()}>
            <Icon name="search" />
            <input
              type="search"
              aria-label="Search by university name or city"
              placeholder="Search by name or city"
              autoComplete="off"
              enterKeyHint="search"
              value={list.searchText}
              onChange={(event) => list.setSearchText(event.target.value)}
            />
            {list.loading && list.hasLoaded && <span className="spinner" aria-hidden="true" />}
          </form>

          <div className="uni-toolbar">
            <Button
              variant="outlined"
              icon="tune"
              className="only-compact"
              aria-expanded={filtersOpen}
              aria-controls="university-filters"
              onClick={() => setFiltersOpen(!filtersOpen)}
            >
              Filters{list.activeFilterCount > 0 && ` (${list.activeFilterCount})`}
            </Button>

            <p className="results-range muted">{rangeText()}</p>

            <div className="sort">
              <span className="sort-label only-wide" aria-hidden="true">
                Sort by
              </span>
              <Select
                className="sort-select"
                aria-label="Sort universities"
                value={list.ordering}
                options={SORT_OPTIONS}
                onChange={(event) => list.setOrdering(event.target.value)}
              />
            </div>
          </div>

          {renderResults()}
        </div>
      </div>
    </section>
  );
}
