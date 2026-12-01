import { useMemo } from "react";
import { getApplications } from "../services/applicationService";
import { getSubmissions } from "../services/submissionService";
import useFavorites from "./useFavorites";
import useFetch from "./useFetch";

export const STATUS_ORDER = ["submitted", "under_review", "accepted", "rejected"];
const TOP_CITIES = 8;

/*
  The signed-in user's activity, with the numbers already calculated.
  Used by the Dashboard and the Profile page.
*/
export default function useActivity() {
  const favorites = useFavorites();
  const applications = useFetch("applications", (signal) => getApplications({ signal }));
  const submissions = useFetch("submissions", (signal) => getSubmissions({}, { signal }));

  const submissionList = useMemo(() => submissions.data?.results ?? [], [submissions.data]);

  const stats = useMemo(() => {
    const byStatusCount = Object.fromEntries(STATUS_ORDER.map((status) => [status, 0]));
    const byCityCount = {};
    for (const submission of submissionList) {
      byStatusCount[submission.status] = (byStatusCount[submission.status] ?? 0) + 1;
      byCityCount[submission.university_city] = (byCityCount[submission.university_city] ?? 0) + 1;
    }

    const accepted = byStatusCount.accepted;
    const decided = accepted + byStatusCount.rejected;

    // Biggest first; ties in name order so the list does not jump around
    const cities = Object.entries(byCityCount)
      .map(([city, count]) => ({ city, count }))
      .sort((a, b) => b.count - a.count || a.city.localeCompare(b.city));

    return {
      totalApplications: applications.data?.length ?? 0,
      totalSubmissions: submissionList.length,
      favoritesCount: favorites.count,
      accepted,
      decided,
      pending: byStatusCount.submitted + byStatusCount.under_review,
      // Share of decided submissions that were accepted (null = nothing decided yet)
      acceptanceRate: decided > 0 ? accepted / decided : null,
      byStatus: STATUS_ORDER.map((status) => ({ status, count: byStatusCount[status] })),
      byCity: cities.slice(0, TOP_CITIES),
      otherCitiesCount: Math.max(0, cities.length - TOP_CITIES),
    };
  }, [submissionList, applications.data, favorites.count]);

  const error = applications.error || submissions.error;

  return {
    stats,
    applications: applications.data ?? [],
    submissions: submissionList,
    favorites: favorites.favorites,
    loading: applications.loading || submissions.loading || favorites.loading,
    hasLoaded: applications.data !== null && submissions.data !== null,
    error,
    reload: () => {
      applications.reload();
      submissions.reload();
      if (favorites.error) favorites.reload();
    },
  };
}
