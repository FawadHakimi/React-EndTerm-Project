// Approximate study costs in Kazakhstan, used by the tuition calculator.
// These are rough estimates for planning, not official prices.

// Monthly costs in USD
export const HOUSING_PER_MONTH = {
  dormitory: { default: 60 },
  rent: { Almaty: 350, Astana: 330, default: 200 }, // a room in a shared flat
  family: { default: 0 },
};

// Food, transport, phone and other daily costs
export const LIVING_PER_MONTH = { Almaty: 300, Astana: 290, default: 220 };

export const MONTHS_PER_YEAR = 12;

// Approximate exchange rates (1 USD = ...)
export const CURRENCIES = {
  USD: { rate: 1, label: "USD" },
  KZT: { rate: 510, label: "KZT" },
  EUR: { rate: 0.92, label: "EUR" },
};

export const HOUSING_OPTIONS = [
  { value: "dormitory", label: "Dormitory", icon: "bed" },
  { value: "rent", label: "Rent a room", icon: "home" },
  { value: "family", label: "With family", icon: "groups" },
];

function byCity(table, city) {
  return table[city] ?? table.default;
}

/*
  Yearly and total cost of studying at one university, in USD.
  { tuition, housing, living, perYear, years, total }
*/
export function estimateCost({ tuitionPerYear, city, years, housing }) {
  const housingPerYear = byCity(HOUSING_PER_MONTH[housing] ?? HOUSING_PER_MONTH.rent, city) * MONTHS_PER_YEAR;
  const livingPerYear = byCity(LIVING_PER_MONTH, city) * MONTHS_PER_YEAR;
  const perYear = tuitionPerYear + housingPerYear + livingPerYear;
  return {
    tuition: tuitionPerYear,
    housing: housingPerYear,
    living: livingPerYear,
    perYear,
    years,
    total: perYear * years,
  };
}

// 4200 USD -> "₸2,142,000" / "$4,200" / "€3,864"
const formatters = {};
export function formatIn(currency, amountUsd) {
  formatters[currency] ??= new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    currencyDisplay: "narrowSymbol",
    maximumFractionDigits: 0,
  });
  return formatters[currency].format(Math.round(amountUsd * CURRENCIES[currency].rate));
}
