import type { Assessment } from "@/lib/assess";
import { money } from "@/lib/explain";
import { RULES } from "@/lib/rules";
import type { CalculationResult, Explanation } from "@/lib/types";

function Tile({
  label,
  value,
  dark,
}: {
  label: string;
  value: string;
  dark?: boolean;
}) {
  return (
    <div className={`rounded-xl p-4 ${dark ? "bg-primary" : "bg-canvas"}`}>
      <p className={`text-xs ${dark ? "text-white/80" : "text-muted"}`}>
        {label}
      </p>
      <p
        className={`mt-1 font-heading text-lg font-semibold sm:text-xl ${
          dark ? "text-accent" : ""
        }`}
      >
        {value}
      </p>
    </div>
  );
}

function Bar({
  label,
  amount,
  max,
  winner,
}: {
  label: string;
  amount: number;
  max: number;
  winner: boolean;
}) {
  const percent = max > 0 ? (amount / max) * 100 : 0;

  return (
    <div>
      <p className="text-sm font-semibold">{label}</p>
      <div aria-hidden="true" className="mt-1.5 h-3 rounded-full bg-canvas">
        <div
          className={`h-3 rounded-full ${winner ? "bg-primary" : "bg-field"}`}
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}

function Outcome({
  result,
  explanation,
}: {
  result: CalculationResult;
  explanation: Explanation;
}) {
  const max = Math.max(result.itemizedTotal, result.standardDeduction);

  return (
    <div className="mt-4 space-y-6">
      <p className="font-heading text-xl font-semibold">
        {explanation.headline}
      </p>

      <div className="grid grid-cols-3 gap-3">
        <Tile label="Itemized" value={money(result.itemizedTotal)} />
        <Tile label="Standard" value={money(result.standardDeduction)} />
        <Tile label="Difference" value={money(result.difference)} dark />
      </div>

      <div className="space-y-3">
        <Bar
          label="Itemized deductions"
          amount={result.itemizedTotal}
          max={max}
          winner={result.recommendation === "itemized"}
        />
        <Bar
          label="Standard deduction"
          amount={result.standardDeduction}
          max={max}
          winner={result.recommendation === "standard"}
        />
      </div>

      <div>
        <h3 className="text-xs font-semibold tracking-widest text-muted uppercase">
          How we got there
        </h3>
        <ul className="mt-3 space-y-2 text-sm">
          {explanation.details.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      </div>

      {explanation.notes.length > 0 ? (
        <div className="rounded-xl bg-canvas p-4 text-sm">
          <h3 className="text-xs font-semibold tracking-widest text-muted uppercase">
            Good to know
          </h3>
          <ul className="mt-2 space-y-1">
            {explanation.notes.map((note) => (
              <li key={note}>{note}</li>
            ))}
          </ul>
        </div>
      ) : null}

      <p className="text-xs text-muted">{explanation.disclaimer}</p>
    </div>
  );
}

function EmptyState() {
  return (
    <>
      <p className="mt-2 text-muted">
        Fill in your numbers and press Compare to see which deduction is bigger.
      </p>
      <div className="mt-6 space-y-5 rounded-xl border-2 border-dashed border-line bg-canvas p-5">
        <div>
          <div className="flex items-baseline justify-between gap-2 text-sm">
            <span className="font-semibold">Standard deduction</span>
            <span className="font-heading text-lg font-semibold">
              {money(RULES.standardDeduction)}
            </span>
          </div>
          <div className="mt-2 h-3 rounded-full bg-primary" />
        </div>
        <div>
          <div className="flex items-baseline justify-between gap-2 text-sm">
            <span className="font-semibold">Itemized deductions</span>
            <span className="text-muted">Waiting for your numbers</span>
          </div>
          <div className="mt-2 h-3 rounded-full border border-dashed border-field" />
        </div>
        <p className="text-sm text-muted">
          The standard deduction is a fixed amount. Itemizing depends on your
          expenses, so we add them up for you.
        </p>
      </div>
    </>
  );
}

/** Shows the empty state, or the recommendation once there is one. */
export function ResultCard({ assessment }: { assessment: Assessment | null }) {
  return (
    <section
      aria-labelledby="result-heading"
      className="rounded-2xl bg-surface p-6 shadow-lg ring-1 ring-line sm:p-8"
    >
      <h2 id="result-heading" className="font-heading text-2xl font-semibold">
        Your result
      </h2>
      <div aria-live="polite">
        {assessment?.ok ? (
          <Outcome
            result={assessment.result}
            explanation={assessment.explanation}
          />
        ) : (
          <EmptyState />
        )}
      </div>
    </section>
  );
}
