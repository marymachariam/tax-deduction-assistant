import type { FormEventHandler } from "react";
import type { FieldErrors, UseFormRegister } from "react-hook-form";
import { RULES } from "@/lib/rules";
import type { RawInputs } from "@/lib/types";
import { FIELDS } from "@/lib/validate";

type FieldProps = (typeof FIELDS)[number] & {
  register: UseFormRegister<RawInputs>;
  error?: string;
};

function Field({ name, label, required, register, error }: FieldProps) {
  const errorId = `${name}-error`;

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
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          className={`w-full rounded-lg border bg-surface py-2.5 pr-3 pl-7 tabular-nums placeholder:text-muted ${
            error ? "border-danger" : "border-field"
          }`}
          {...register(name)}
        />
      </div>
      {error ? (
        <p
          id={errorId}
          className="mt-1.5 flex items-start gap-1.5 text-xs font-medium text-danger"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 20 20"
            className="mt-px size-4 shrink-0"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          >
            <circle cx="10" cy="10" r="8" />
            <path d="M10 6v5M10 14h.01" />
          </svg>
          {error}
        </p>
      ) : null}
    </div>
  );
}

type NumbersCardProps = {
  register: UseFormRegister<RawInputs>;
  errors: FieldErrors<RawInputs>;
  onSubmit: FormEventHandler<HTMLFormElement>;
  onLoadSample: () => void;
};

/** The six input boxes, the Compare button and the sample button. */
export function NumbersCard({
  register,
  errors,
  onSubmit,
  onLoadSample,
}: NumbersCardProps) {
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

      <form onSubmit={onSubmit} noValidate className="mt-6 space-y-6">
        <Field
          {...income}
          register={register}
          error={errors[income.name]?.message}
        />

        <fieldset>
          <legend className="text-xs font-semibold tracking-widest text-muted uppercase">
            Expenses you paid
          </legend>
          <div className="mt-3 grid gap-4 sm:grid-cols-2">
            {expenses.map((field) => (
              <Field
                key={field.name}
                {...field}
                register={register}
                error={errors[field.name]?.message}
              />
            ))}
          </div>
        </fieldset>

        <div className="flex flex-col gap-3 sm:flex-row">
          <button
            type="submit"
            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-accent px-5 py-3 font-heading font-semibold text-primary transition hover:brightness-95"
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
          <button
            type="button"
            onClick={onLoadSample}
            className="rounded-xl border border-field px-5 py-3 font-semibold text-primary transition hover:bg-canvas"
          >
            Load sample numbers
          </button>
        </div>
      </form>
    </section>
  );
}
