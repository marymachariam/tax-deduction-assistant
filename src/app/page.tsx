import { RULES } from "@/lib/rules";

function CheckIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 20 20"
      className="size-4 shrink-0 text-accent"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M4 10.5l4 4 8-9" />
    </svg>
  );
}

function Wordmark() {
  return (
    <div className="flex items-center gap-3">
      <span
        aria-hidden="true"
        className="grid size-9 place-items-center rounded-full bg-accent text-primary"
      >
        <svg
          viewBox="0 0 20 20"
          className="size-5"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M4 10.5l4 4 8-9" />
        </svg>
      </span>
      <span className="font-heading text-lg font-semibold">
        Deduction Check
      </span>
    </div>
  );
}

const REASSURANCES = [
  "Nothing is saved",
  "Takes about a minute",
  "Every step explained",
];

export default function Home() {
  const context = `${RULES.taxYear} · ${RULES.filingStatus}`;

  return (
    <>
      <a
        href="#calculator"
        className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-10 focus:rounded-lg focus:bg-surface focus:px-4 focus:py-2 focus:font-semibold"
      >
        Skip to the calculator
      </a>

      <div className="bg-primary text-white">
        <header className="border-b border-white/10">
          <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
            <Wordmark />
            <p className="hidden rounded-full border border-accent/60 px-3 py-1 text-sm text-accent sm:block">
              {context}
            </p>
          </div>
        </header>

        <section className="mx-auto max-w-5xl px-6 pt-10 pb-24 sm:pt-14">
          <p className="text-sm font-semibold tracking-widest text-accent uppercase">
            Tax year {RULES.taxYear}
          </p>
          <h1 className="mt-3 max-w-2xl font-heading text-4xl leading-tight font-bold sm:text-5xl">
            Standard or itemized?{" "}
            <span className="text-accent">Find the bigger deduction.</span>
          </h1>
          <p className="mt-5 max-w-xl text-lg text-white/85">
            Enter your numbers and we compare both options, then explain the
            result in plain words.
          </p>
          <ul className="mt-6 flex flex-wrap gap-3 text-sm">
            {REASSURANCES.map((text) => (
              <li
                key={text}
                className="flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-3 py-1.5"
              >
                <CheckIcon />
                {text}
              </li>
            ))}
          </ul>
        </section>
      </div>

      <main
        id="calculator"
        className="mx-auto -mt-14 flex w-full max-w-5xl flex-1 flex-col px-6 pb-12"
      >
        <div className="grid flex-1 gap-6 lg:grid-cols-2">
          <section
            aria-labelledby="form-heading"
            className="rounded-2xl bg-surface p-6 shadow-lg ring-1 ring-line sm:p-8"
          >
            <h2
              id="form-heading"
              className="font-heading text-2xl font-semibold"
            >
              Your numbers
            </h2>
            <p className="mt-2 text-muted">The form goes here.</p>
          </section>

          <section
            aria-labelledby="result-heading"
            className="rounded-2xl bg-surface p-6 shadow-lg ring-1 ring-line sm:p-8"
          >
            <h2
              id="result-heading"
              className="font-heading text-2xl font-semibold"
            >
              Your result
            </h2>
            <p className="mt-2 text-muted">
              Your recommendation will appear here.
            </p>
          </section>
        </div>
      </main>

      <footer className="bg-primary text-white">
        <div className="mx-auto grid max-w-5xl gap-8 px-6 py-10 sm:grid-cols-2">
          <div>
            <Wordmark />
            <p className="mt-4 max-w-sm text-sm text-white/80">
              Compare the standard deduction with itemizing, with every step
              explained in plain words.
            </p>
          </div>
          <div className="space-y-2 text-sm text-white/80 sm:text-right">
            <p>
              Educational tool using the {RULES.taxYear}{" "}
              {RULES.filingStatus.toLowerCase()} rules; not tax advice.
            </p>
            <p>
              Compares deductions only. It does not work out tax owed or
              credits.
            </p>
          </div>
        </div>
      </footer>
    </>
  );
}
