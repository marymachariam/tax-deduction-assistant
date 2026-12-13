import type { Assessment } from "@/lib/assess";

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
          <p className="mt-4 font-heading text-xl font-semibold">
            {assessment.explanation.headline}
          </p>
        ) : (
          <p className="mt-2 text-muted">
            Your recommendation will appear here.
          </p>
        )}
      </div>
    </section>
  );
}
