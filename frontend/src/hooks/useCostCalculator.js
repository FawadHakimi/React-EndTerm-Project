import { useMemo, useState } from "react";
import { estimateCost } from "../utils/costs";

const DEFAULT_YEARS = { bachelor: 4, master: 2 };

/*
  Business logic of the tuition calculator for one university.
  The page only shows the inputs and the result.

  Returns { programs, programId, setProgramId, housing, setHousing,
            currency, setCurrency, housingOptions, estimate }
*/
export default function useCostCalculator(university, housingOptions) {
  const programs = university.programs ?? [];

  const [programId, setProgramId] = useState(programs[0] ? String(programs[0].id) : "");
  // A university without a dormitory starts with renting
  const [housing, setHousing] = useState(university.has_dormitory ? "dormitory" : "rent");
  const [currency, setCurrency] = useState("USD");

  const options = useMemo(
    () => housingOptions.filter((option) => option.value !== "dormitory" || university.has_dormitory),
    [housingOptions, university.has_dormitory]
  );

  const program = programs.find((item) => String(item.id) === programId) ?? null;
  const years = program?.duration_years ?? DEFAULT_YEARS.bachelor;

  // Recalculated only when an input changes
  const estimate = useMemo(
    () =>
      estimateCost({
        tuitionPerYear: university.tuition_per_year,
        city: university.city,
        years,
        housing,
      }),
    [university.tuition_per_year, university.city, years, housing]
  );

  return {
    programs,
    program,
    programId,
    setProgramId,
    housing,
    setHousing,
    currency,
    setCurrency,
    housingOptions: options,
    estimate,
  };
}
