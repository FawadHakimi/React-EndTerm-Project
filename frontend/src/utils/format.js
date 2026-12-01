// Small helpers to show API values to people.

const moneyFormat = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

const numberFormat = new Intl.NumberFormat("en-US");

export function formatMoney(value) {
  return moneyFormat.format(value);
}

export function formatNumber(value) {
  return numberFormat.format(value);
}

export const UNIVERSITY_TYPE_LABELS = {
  state: "State",
  private: "Private",
  national: "National",
};

export const DEGREE_LABELS = {
  bachelor: "Bachelor",
  master: "Master",
};

// Submission statuses: every status has a label AND an icon (never color alone)
export const STATUS_INFO = {
  submitted: { label: "Submitted", icon: "send" },
  under_review: { label: "Under review", icon: "hourglass_top" },
  accepted: { label: "Accepted", icon: "check_circle" },
  rejected: { label: "Rejected", icon: "cancel" },
};

// "national" -> "National"; unknown values are shown as they are
export function labelFor(labels, value) {
  return labels[value] ?? value;
}
