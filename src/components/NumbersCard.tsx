import { RULES } from "@/lib/rules";
import { FIELDS } from "@/lib/validate";

type FieldProps = (typeof FIELDS)[number];

function Field({ name, label, required }: FieldProps) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-2">
        <label htmlFor={name} className="text-sm font-semibold">
          {label}
        </label>
        <span className="text-xs text-muted">
          {required ? "Required" : "Optional"}
        </span>
      </div>
      <div className="relative mt-1.5">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-3 grid place-items-center text-muted"
        >
          $
        </span>
        <input
          id={name}
          type="text"
          inputMode="decimal"
          autoComplete="off"
          placeholder="0"
          className="w-full rounded-lg border border-field bg-surface py-2.5 pr-3 pl-7 tabular-nums placeholder:text-muted"
        />
      </div>
    </div>
  );
}

export function NumbersCard() {
  const [income, ...expenses] = FIELDS;

  return (
    <section
      aria-labelledby="form-heading"
      className="rounded-2xl bg-surface p-6 shadow-lg ring-1 ring-line sm:p-8"
    >
      <h2 id="form-heading" className="font-heading text-2xl font-semibold">
        Your numbers
      </h2>
      <p className="mt-2 text-muted">
        Amounts for {RULES.taxYear}, in dollars. Leave an expense blank if it
        does not apply.
      </p>

      <form noValidate className="mt-6 space-y-6">
        <Field {...income} />

        <fieldset>
          <legend className="text-xs font-semibold tracking-widest text-muted uppercase">
            Expenses you paid
          </legend>
          <div className="mt-3 grid gap-4 sm:grid-cols-2">
            {expenses.map((field) => (
              <Field key={field.name} {...field} />
            ))}
          </div>
        </fieldset>

        <button
          type="button"
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-accent px-5 py-3 font-heading font-semibold text-primary transition hover:brightness-95"
        >
          Compare deductions
          <svg
            aria-hidden="true"
            viewBox="0 0 20 20"
            className="size-4"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M4 10h12M11 5l5 5-5 5" />
          </svg>
        </button>
      </form>
    </section>
  );
}
