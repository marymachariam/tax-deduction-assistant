# Deduction Check: standard or itemized?

A single-page calculator that compares the **standard deduction** with
**itemizing** for **tax year 2024, married filing jointly**, and explains its
recommendation in plain words.

> Technical assessment for CareBearBooks Accounting (Part B).
> All data is synthetic. This is an educational tool, not tax advice.

|                     |                                                                                                               |
| ------------------- | ------------------------------------------------------------------------------------------------------------- |
| **Live demo**       | [tax-deduction-assistant.vercel.app](https://tax-deduction-assistant.vercel.app/)                             |
| **Repository**      | [github.com/marymachariam/tax-deduction-assistant](https://github.com/marymachariam/tax-deduction-assistant) |
| **Part A (design)** | [Care-Bear-Books-Technical-Task-Part-A.pdf](Care-Bear-Books-Technical-Task-Part-A.pdf)                       |
| **Author**          | Mary Macharia                                                                                                 |

## Contents

1. [What it does](#what-it-does)
2. [Quick start](#quick-start)
3. [A worked example](#a-worked-example)
4. [How it works](#how-it-works)
5. [The rules](#the-rules)
6. [Assumptions](#assumptions)
7. [Handling missing and invalid input](#handling-missing-and-invalid-input)
8. [Design decisions](#design-decisions)
9. [The interface and the brand](#the-interface-and-the-brand)
10. [Testing](#testing)
11. [Quality tooling and workflow](#quality-tooling-and-workflow)
12. [Changing a rule](#changing-a-rule)
13. [Limitations](#limitations)
14. [How I used AI](#how-i-used-ai)

## What it does

1. You type six amounts: adjusted gross income (AGI), mortgage interest,
   property taxes, state income taxes, charitable donations and medical
   expenses.
2. It adds up your itemized deductions using the exercise rules, compares them
   with the standard deduction, and recommends the larger one.
3. It shows the working: what you entered, what actually counted, and why.
4. If a value is missing or invalid, it says so next to the box and shows
   **no** recommendation.

**Out of scope on purpose:** other filing statuses, other tax years, credits
and tax owed. The brief asks for one filing status and one year, and credits
need tax bracket tables that were not provided. 

**Privacy:** nothing is stored or sent anywhere. There is no database, API
route or analytics. Everything happens in the browser.

## Quick start

Requirements: Node.js 20.9 or newer (developed on Node 22) and npm.

```bash
git clone https://github.com/marymachariam/tax-deduction-assistant.git
cd tax-deduction-assistant
npm install
npm run dev
```

Open <http://localhost:3000>. Press **Load sample numbers**, then **Compare
deductions**.

| Command                | What it does                                             |
| ---------------------- | -------------------------------------------------------- |
| `npm run dev`          | Start the development server                             |
| `npm run build`        | Make the optimized production build                      |
| `npm start`            | Serve the production build                               |
| `npm test`             | Run all 77 tests once                                    |
| `npm run lint`         | ESLint (Next.js rules plus Prettier compatibility)       |
| `npm run typecheck`    | TypeScript, no output files                              |
| `npm run format`       | Rewrite files to the Prettier style                      |
| `npm run format:check` | Check formatting without changing files                  |
| `npm run check`        | **All four checks in order: format, lint, types, tests** |

## A worked example

The sample from the exercise (2024, married filing jointly):

| Item                          | You enter       | Counted | Why                                  |
| ----------------------------- | --------------- | ------- | ------------------------------------ |
| Adjusted gross income         | $95,000         |         | Used for the medical floor           |
| Mortgage interest             | $9,500          | $9,500  | No limit in this exercise            |
| Property + state income taxes | $5,200 + $4,800 | $10,000 | Exactly at the $10,000 cap           |
| Charitable donations          | $3,200          | $3,200  | No limit in this exercise            |
| Medical expenses              | $8,000          | $875    | 7.5% of $95,000 = $7,125; the excess |
| **Itemized total**            |                 | $23,575 |                                      |
| **Standard deduction**        |                 | $29,200 |                                      |
| **Result**                    |                 |         | **Standard wins by $5,625**          |

There is an automated test for this exact case, and for a case where itemizing
wins (AGI $120,000, mortgage $18,000, property $9,000, state $6,000, charity
$4,000, medical $15,000: itemized $38,000 beats $29,200 by $8,800).

## How it works

The calculation is a chain of three small pure functions. The page calls one
function, `assess`, which runs all three.

```mermaid
flowchart LR
  A[Six text boxes] --> B[validateInputs]
  B -- problems --> C[Message under each bad box<br/>and no result]
  B -- clean numbers and notes --> D[calculate]
  D --> E[explain]
  E --> F[Result card]
```

```text
src/
  lib/                    all logic, no React, fully tested
    rules.ts              the only place tax numbers live
    types.ts              the shapes of data passing between stages
    validate.ts           parseAmount and validateInputs
    calculate.ts          standard vs itemized, in whole cents
    explain.ts            builds the plain-language reasoning
    assess.ts             runs validate, calculate and explain in one call
    sample.ts             the empty form and the exercise sample
  components/
    Calculator.tsx        client component: form state + result, joined by assess
    NumbersCard.tsx       the six inputs and the buttons
    ResultCard.tsx        empty state, or the recommendation and working
  app/
    page.tsx              the page layout (a server component)
    layout.tsx            fonts and page metadata
    globals.css           design tokens (colours and fonts)
tests/                    one test file per logic file, plus the UI tests
```

**The page contains no tax logic.** It collects text, calls `assess`, and
displays what comes back. Every number comes from `calculate`, and every
sentence from `explain`.

## The rules

All tax figures live in `src/lib/rules.ts` as named constants. No other file
contains them.

| Rule                  | Value                                                     |
| --------------------- | --------------------------------------------------------- |
| Standard deduction    | $29,200                                                   |
| State and local taxes | State income tax + property tax, **combined cap $10,000** |
| Medical expenses      | Only the part above **7.5% of AGI** counts, minimum $0    |
| Mortgage interest     | Counted as entered                                        |
| Charitable donations  | Counted as entered                                        |

The figures come from the exercise brief. In a real product they would be
checked against current IRS publications each year; see
[Limitations](#limitations).

## Assumptions

1. **Married filing jointly and tax year 2024 only**, as the brief specifies.
2. **All listed expenses are eligible**, as the brief specifies.
3. **The SALT cap applies to the combined total** of property taxes and state
   income taxes, not to each one separately.
4. **A tie goes to the standard deduction.** The benefit is the same and it
   needs no receipts.
5. **AGI is required.** The medical rule cannot run without it. AGI of `0` is
   allowed.
6. **A blank expense counts as $0**, and the result says so ("Mortgage
   interest was left blank, so it counts as $0."). Nothing is assumed silently.
7. **Negative amounts are rejected.**
8. **Formatting is forgiven.** `5000`, `5,000` and `$5,000.50` are accepted.
9. **At most two decimal places**, because the values are money.
10. **A maximum of $100,000,000 per field**, to catch an extra zero. This is a
    guard on the form, not a tax rule, so it lives in `validate.ts`.
11. **Money is calculated in whole cents.** Plain decimals drift in
    JavaScript (`0.1 + 0.2` is `0.30000000000000004`).
12. **One rounding point.** Only the medical floor can produce a fraction of a
    cent (7.5% of $95,001 is $7,125.075), so it is rounded once, to the nearest
    cent. I checked every AGI that produces an exact half-cent, up to
    $1,000,000 (2,500,000 cases), and none rounded the wrong way.
13. **Educational tool.** It is not tax advice and does not compute tax owed or
    credits.

## Handling missing and invalid input

The text in each box goes through `parseAmount`, then `validateInputs`.

| You type                          | Result                                                   |
| --------------------------------- | -------------------------------------------------------- |
| `95000`, `95,000`, `$95,000.50`   | Accepted                                                 |
| (blank) in AGI                    | Error: "Adjusted gross income is required."              |
| (blank) in an expense             | Counts as $0, with a note in the result                  |
| `abc`, `12abc`, `1e5`, `Infinity` | Error: must be a number                                  |
| `5.`, `1.2.3`, `5.123`            | Error: must be a number (at most two decimals)           |
| `-5`                              | Error: can't be negative                                 |
| `100000000.01`                    | Error: can't be more than $100,000,000                   |
| Several of the above at once      | **Every** error is shown at once, each under its own box |

When there is any error, **no result is shown**. A recommendation based on bad
input is worse than none. The first invalid box receives keyboard focus.

## Design decisions

| Decision                                                                  | Why                                                                                    | What I rejected                                                                                    |
| ------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| Logic is separate from the UI (`src/lib` has no React)                    | It can be tested without a browser, and a rule change is a one-place edit              | Putting the maths in the component                                                                 |
| Every tax number lives in `rules.ts`                                      | A change is one line; the explanation reads from it too, so the wording can't go stale | Numbers inside functions                                                                           |
| One `assess` function runs the chain                                      | The order of validate, calculate and explain lives in one tested place                 | The page calling three functions                                                                   |
| Validation returns a result, it does not throw                            | A user typing `abc` is expected, not exceptional                                       | Exceptions for bad input                                                                           |
| The result type is an either/or union (`ok: true` or `ok: false`)         | TypeScript will not let the page read a result without checking `ok`                   | A result object with optional fields                                                               |
| Money in whole cents with one rounding point                              | Exact addition, and the rounding rule is stated                                        | Floating-point dollars                                                                             |
| `calculate` returns both the entered and the counted amount for each line | A limit shows up as a gap between the two, so the explanation needs no special flag    | Boolean flags such as `capApplied`                                                                 |
| Sentences are built from the result and `RULES`                           | Nothing is typed into a sentence, so text and numbers cannot disagree                  | Hand-written sentences                                                                             |
| React Hook Form manages form state **only**                               | Less boilerplate, built-in focus on the first error, easy `reset` for the sample       | `useState` for six fields, or a second validation library (Zod/Yup) that would duplicate the rules |
| Inputs are `type="text"` with `inputMode="decimal"`                       | `$5,000` must be typeable; a number input blocks it. Phones still get a number keypad  | `type="number"`                                                                                    |
| `validateInputs` is the only place validation rules live                  | One place to change a rule, and it is tested                                           | Rules in the form as well                                                                          |
| A single page                                                             | The brief asks for a single-page calculator                                            | A landing page plus a results page                                                                 |
| No database, login or AI API                                              | None was needed, and nothing leaves the browser                                        | Persisting entries                                                                                 |

## The interface and the brand

The look follows the company's website: a deep teal band, honey-gold
highlights, white rounded cards and a statement-style result. I sampled the
colours from the site. I used **two** brand colours plus
neutrals, and did not copy the company's logo or photos.

**Design tokens** are defined once in `src/app/globals.css` and named by role,
so components use `bg-primary` and `text-muted`, never a hex code. A rebrand is
a one-file change.

| Token     | Colour    | Used for                                         |
| --------- | --------- | ------------------------------------------------ |
| `primary` | `#013539` | Deep teal: header, footer, text, the winning bar |
| `accent`  | `#e0b25a` | Honey gold: highlights and the Compare button    |
| `surface` | `#ffffff` | Cards                                            |
| `canvas`  | `#f7f6f3` | Page background                                  |
| `line`    | `#d9e3e2` | Decorative borders                               |
| `muted`   | `#4a6567` | Secondary text                                   |
| `field`   | `#6b8a8c` | Input borders                                    |
| `danger`  | `#b42318` | Error messages only                              |

**Contrast** was checked: teal on white is 13.4:1, gold on teal 6.8:1, muted
text on white 6.3:1, error red on white 6.6:1 and input borders 3.7:1. Gold is
**never used as text on white** (2.0:1, which fails). Fonts are Outfit for
headings and Geist for body text, loaded with `next/font`.

**Accessibility**

- Every input has a label tied to it, and amounts are announced as dollars.
- Errors use an icon and words, never colour alone, and are linked to their
  box with `aria-invalid` and `aria-describedby`.
- Focus moves to the first invalid box, and every control has a visible focus
  ring.
- The result is announced with `aria-live="polite"`.
- A skip link jumps to the calculator; the page has proper landmarks and one
  `h1`.
- The decorative bars are hidden from screen readers, because the same numbers
  are in the text.
- On a phone the cards stack and the buttons stack.

**Dark mode is deliberately off** (`color-scheme: light`). The brand design is
a fixed light design, and a dark theme would be its own piece of work.

## Testing

**77 tests, all passing** (`npm test`).

| File                  | Tests | What it covers                                                                                                                                                      |
| --------------------- | ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `rules.test.ts`       | 2     | The rules match the brief; the medical rate is a fraction, not a percentage                                                                                         |
| `validate.test.ts`    | 33    | `parseAmount` formats and boundaries; `validateInputs` messages, blank handling, all-errors-at-once                                                                 |
| `calculate.test.ts`   | 13    | Worked examples, SALT over and under the cap, medical below, at and one cent above the floor, an exact tie, a one-cent win, cent-exact addition, half-cent rounding |
| `explain.test.ts`     | 8     | The headline for each case, the cap line, the medical line, cents, notes                                                                                            |
| `assess.test.ts`      | 6     | The whole chain from typed text to headline; errors return no result                                                                                                |
| `calculator.test.tsx` | 15    | The page, as a user sees it: typing, clicking, errors, focus, result, sample button                                                                                 |

**Approach**

- Every logic file has a test file. Expected values are worked out by hand
  first (see the worked example), not copied from the program's output.
- Boundaries are tested on both sides: exactly $100,000,000 passes and one cent
  more fails; a tie goes to standard and a one-cent win goes to itemizing.
- The UI tests find things by label and visible text, never by CSS class, so a
  restyle does not break them but a real mistake does.
- **Mutation checks.** To confirm the UI tests really notice problems, I broke
  the code on purpose: a bad submit that kept the old result, focus no longer
  jumping to the first bad box, "Load sample" not clearing the result, and the
  inputs changed to `type="number"`. A test failed each time.
- Types-only files have no test file; `npm run typecheck` covers them.

**Not covered:** visual appearance, real-browser behaviour (end-to-end tests),
and automated accessibility scans. I checked those by hand in the browser.

## Quality tooling and workflow

- **`npm run check`** runs Prettier, ESLint, the TypeScript compiler and the
  tests in order, and stops at the first failure. I ran it before every commit.
- **TypeScript** in strict mode; **ESLint** with the Next.js rules plus
  `eslint-config-prettier`, so the linter and the formatter do not fight.
- **One branch per step, one pull request per branch**, merged with a merge
  commit: `chore/tooling`, `feat/rules`, `feat/validation`,
  `test/validate-inputs`, `feat/calculation`, `feat/explanation`,
  `feat/assess`, `feat/ui`, `docs/readme`.
- **Commit messages** follow `type: what` (`feat`, `test`, `chore`, `style`,
  `docs`).


## Changing a rule

| To change...                     | Edit                                                                   | Tests that will fail on purpose                                |
| -------------------------------- | ---------------------------------------------------------------------- | -------------------------------------------------------------- |
| The SALT cap or the medical rate | `src/lib/rules.ts`                                                     | The rules test, and the tests with the old figure; update them |
| The standard deduction           | `src/lib/rules.ts`                                                     | The same, plus the sample result                               |
| Make a tie recommend itemizing   | `calculate.ts` (`>` to `>=`)                                           | The tie tests and the tie headline                             |
| Make an expense required         | `FIELDS` in `validate.ts` (`required: true`)                           | The "blank expense" tests                                      |
| Change an error message          | `describeProblem` in `validate.ts`                                     | The tests that spell out that message                          |
| Add an expense field             | `types.ts`, `FIELDS`, `sample.ts`, `calculate.ts`, `explain.ts`, tests | Position-based tests, since the breakdown order is pinned      |

A failing test after a rule change is the safety net working: it names exactly
what the old figure was relied on for.

## Limitations

- **One filing status and one year.** Supporting more means adding rule data
  and a choice in the form; the logic is isolated, so it is an addition and not
  a rewrite.
- **No credits and no tax owed.** Those need the bracket tables.
- **The rules are typed in by hand** from the brief. Production use would need
  a yearly review against official IRS publications.
- **Commas are stripped wherever they appear**, so `5,0,0,0` reads as `5000`.
  This is lenient on purpose.
- **The blank-field note reads "Charitable donations was left blank"**, because
  it is built from a plural label. A wording fix belongs in `validate.ts`.
- **`explain` relies on the order of the four breakdown lines.** `calculate`'s
  tests pin that order, so changing it fails loudly.
- **No end-to-end or automated accessibility tests.**

## How I used AI

The brief allows and encourages AI, so here is exactly how I used it.

**What AI did**

- Helped me break the assignment into steps and plan both parts.
- Rewrote the given draft of part A document in a more formatted way and the part B README.

**What I did**

- **Set the direction.** I decided the scope (a single page, no upload or AI
  features in Part B), chose React Hook Form, picked the design direction from
  the company's website with a two-colour limit and no photos, and asked for a
  branch and a pull request per step with lint, formatting and tests enforced.
- **Ran everything.** I ran every command locally, pasted the results back,
  and fixed environment problems: an npm dependency conflict when installing
  Vitest, and a stale editor tab that overwrote `package.json` and removed
  Vitest.
- **Drew the Part A architecture diagram** and iterated on its labels
  until every module connected to a user and every arrow had something going
  out and something coming back.


## Author

Mary Macharia.