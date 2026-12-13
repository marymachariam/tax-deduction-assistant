"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { assess } from "@/lib/assess";
import type { Assessment } from "@/lib/assess";
import { EMPTY_INPUTS, SAMPLE_INPUTS } from "@/lib/sample";
import type { RawInputs } from "@/lib/types";
import { NumbersCard } from "./NumbersCard";
import { ResultCard } from "./ResultCard";

export function Calculator() {
  const {
    register,
    handleSubmit,
    reset,
    setError,
    setFocus,
    clearErrors,
    formState: { errors },
  } = useForm<RawInputs>({ defaultValues: EMPTY_INPUTS });
  const [assessment, setAssessment] = useState<Assessment | null>(null);

  function onSubmit(values: RawInputs) {
    clearErrors();
    const outcome = assess(values);

    if (outcome.ok) {
      setAssessment(outcome);
      return;
    }

    setAssessment(null);
    for (const { field, message } of outcome.errors) {
      setError(field, { type: "validate", message });
    }
    setFocus(outcome.errors[0].field);
  }

  function loadSample() {
    reset(SAMPLE_INPUTS);
    setAssessment(null);
  }

  return (
    <div className="grid flex-1 gap-6 lg:grid-cols-2">
      <NumbersCard
        register={register}
        errors={errors}
        onSubmit={handleSubmit(onSubmit)}
        onLoadSample={loadSample}
      />
      <ResultCard assessment={assessment} />
    </div>
  );
}
