import { useState } from "react";
import UniversityCard from "../components/universities/UniversityCard";
import UniversityFilters from "../components/universities/UniversityFilters";
import Button from "../components/ui/Button";
import EmptyState from "../components/ui/EmptyState";
import ErrorMessage from "../components/ui/ErrorMessage";
import Icon from "../components/ui/Icon";
import Pagination from "../components/ui/Pagination";
import useFetch from "../hooks/useFetch";
import useUniversities, { PAGE_SIZE } from "../hooks/useUniversities";
import { getFilterOptions } from "../services/universityService";
import { formatNumber } from "../utils/format";

const SORT_OPTIONS = [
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
          <div className="skeleton" style={{ height: 24, width: "70%" }} />
          <div className="skeleton" style={{ height: 16, width: "35%", marginTop: 12 }} />
          <div className="skeleton" style={{ height: 48, marginTop: 20 }} />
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

  function changePage(page) {
    list.setPage(page);
    window.scrollTo({ top: 0, behavior: "smooth" });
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

    const first = (list.page - 1) * PAGE_SIZE + 1;
    const last = Math.min(list.page * PAGE_SIZE, list.count);

    return (
      <>
        <p className="results-range muted">
          Showing {first}–{last} of {formatNumber(list.count)}
        </p>
        <div className={list.loading ? "uni-grid is-stale" : "uni-grid"} aria-busy={list.loading}>
          {list.universities.map((university) => (
            <UniversityCard key={university.id} university={university} />
          ))}
        </div>
        <Pagination
          page={list.page}
          totalPages={list.totalPages}
          onChange={changePage}
          disabled={list.loading}
        />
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
              ? "No results to show"
              : list.hasLoaded
                ? `${formatNumber(list.count)} ${list.count === 1 ? "university" : "universities"} found`
                : "Loading universities..."}
          </p>
        </div>
      </header>

      <div className="uni-toolbar">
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

        <div className="uni-toolbar-row">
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

          <label className="sort">
            <span className="sort-label">Sort by</span>
            <select
              className="field-input sort-select"
              value={list.ordering}
              onChange={(event) => list.setOrdering(event.target.value)}
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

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
          </div>
          <UniversityFilters
            filters={list.filters}
            options={filterOptions}
            onChange={list.setFilter}
          />
        </aside>

        <div className="uni-results">{renderResults()}</div>
      </div>
    </section>
  );
}
