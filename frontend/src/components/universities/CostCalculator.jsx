import useCostCalculator from "../../hooks/useCostCalculator";
import { CURRENCIES, formatIn, HOUSING_OPTIONS } from "../../utils/costs";
import { DEGREE_LABELS, labelFor } from "../../utils/format";
import Card from "../ui/Card";
import Icon from "../ui/Icon";
import Segmented from "../ui/Segmented";
import Select from "../ui/Select";

const currencyOptions = Object.keys(CURRENCIES).map((code) => ({ value: code, label: code }));

// "How much will it cost?" for one university: tuition + housing + daily life
export default function CostCalculator({ university }) {
  const calc = useCostCalculator(university, HOUSING_OPTIONS);
  const { estimate, currency } = calc;
  const money = (usd) => formatIn(currency, usd);

  const rows = [
    { key: "tuition", label: "Tuition", value: estimate.tuition },
    { key: "housing", label: "Housing", value: estimate.housing },
    { key: "living", label: "Food, transport and other", value: estimate.living },
  ];

  const programOptions = calc.programs.length
    ? calc.programs.map((program) => ({
        value: String(program.id),
        label: `${program.name} · ${labelFor(DEGREE_LABELS, program.degree_level)} · ${program.duration_years} years`,
      }))
    : [{ value: "", label: "Typical bachelor's degree · 4 years" }];

  return (
    <Card as="section" className="calc" aria-labelledby="calc-title">
      <div className="calc-head">
        <h2 id="calc-title">
          <Icon name="calculate" />
          Cost calculator
        </h2>
        <Segmented
          label="Currency"
          options={currencyOptions}
          value={currency}
          onChange={calc.setCurrency}
        />
      </div>

      <div className="calc-inputs">
        <div className="field">
          <span className="field-label">Program</span>
          <Select
            aria-label="Program"
            value={calc.programId}
            options={programOptions}
            onChange={(event) => calc.setProgramId(String(event.target.value))}
          />
        </div>
        <div className="field">
          <span className="field-label">Where you will live</span>
          <Segmented
            label="Where you will live"
            options={calc.housingOptions}
            value={calc.housing}
            onChange={calc.setHousing}
          />
        </div>
      </div>

      <div className="calc-result">
        <dl className="calc-rows">
          {rows.map((row) => (
            <div key={row.key} className="calc-row">
              <dt>
                <span className={`calc-dot calc-dot-${row.key}`} aria-hidden="true" />
                {row.label}
              </dt>
              <dd className="num">{money(row.value)} / year</dd>
            </div>
          ))}
        </dl>

        {/* Share of each part in one bar */}
        <div className="calc-bar" aria-hidden="true">
          {rows.map((row) =>
            row.value > 0 ? (
              <span
                key={row.key}
                className={`calc-bar-part calc-dot-${row.key}`}
                style={{ width: `${(row.value / estimate.perYear) * 100}%` }}
              />
            ) : null
          )}
        </div>

        <div className="calc-totals">
          <div>
            <span>Per year</span>
            <strong className="num">{money(estimate.perYear)}</strong>
          </div>
          <div>
            <span>
              Whole program ({estimate.years} {estimate.years === 1 ? "year" : "years"})
            </span>
            <strong className="num calc-total">{money(estimate.total)}</strong>
          </div>
        </div>
      </div>

      <p className="calc-note muted">
        Estimates for planning only. Living costs are averages for {university.city}; exchange rates are
        approximate.
      </p>
    </Card>
  );
}
