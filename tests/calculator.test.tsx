import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { Calculator } from "../src/components/Calculator";

const SAMPLE_HEADLINE =
  "Take the standard deduction. It is $5,625 more than itemizing.";

function setup() {
  return { user: userEvent.setup(), ...render(<Calculator />) };
}

type User = ReturnType<typeof userEvent.setup>;

async function fillSample(user: User) {
  await user.type(screen.getByLabelText("Adjusted gross income"), "$95,000");
  await user.type(screen.getByLabelText("Mortgage interest"), "9500");
  await user.type(screen.getByLabelText("Property taxes"), "5200");
  await user.type(screen.getByLabelText("State income taxes"), "4800");
  await user.type(screen.getByLabelText("Charitable donations"), "3200");
  await user.type(screen.getByLabelText("Medical expenses"), "8000");
}

function compare(user: User) {
  return user.click(
    screen.getByRole("button", { name: /compare deductions/i }),
  );
}

function loadSample(user: User) {
  return user.click(
    screen.getByRole("button", { name: /load sample numbers/i }),
  );
}

describe("Calculator: before comparing", () => {
  it("shows the empty state and no recommendation", () => {
    setup();

    expect(screen.getByText("Waiting for your numbers")).toBeTruthy();
    expect(screen.queryByText(SAMPLE_HEADLINE)).toBeNull();
  });

  it("shows six text boxes, so $ and commas can be typed", () => {
    setup();

    // A number input would have the role "spinbutton", not "textbox".
    expect(screen.getAllByRole("textbox")).toHaveLength(6);
  });

  it("marks only adjusted gross income as required", () => {
    setup();

    expect(screen.getAllByText("Required")).toHaveLength(1);
    expect(screen.getAllByText("Optional")).toHaveLength(5);
  });
});

describe("Calculator: a valid comparison", () => {
  it("shows the recommendation and the totals for typed numbers", async () => {
    const { user } = setup();

    await fillSample(user);
    await compare(user);

    expect(await screen.findByText(SAMPLE_HEADLINE)).toBeTruthy();
    expect(screen.getByText("$23,575")).toBeTruthy();
    expect(screen.getByText("$29,200")).toBeTruthy();
    expect(screen.getByText("$5,625")).toBeTruthy();
  });

  it("shows the working, including the medical floor", async () => {
    const { user } = setup();

    await fillSample(user);
    await compare(user);

    expect(
      await screen.findByText(
        "Medical expenses: $8,000 paid, minus the 7.5% floor of $7,125, so $875 counted.",
      ),
    ).toBeTruthy();
  });

  it("recommends itemizing when it is higher", async () => {
    const { user } = setup();

    await user.type(screen.getByLabelText("Adjusted gross income"), "120000");
    await user.type(screen.getByLabelText("Mortgage interest"), "18000");
    await user.type(screen.getByLabelText("Property taxes"), "9000");
    await user.type(screen.getByLabelText("State income taxes"), "6000");
    await user.type(screen.getByLabelText("Charitable donations"), "4000");
    await user.type(screen.getByLabelText("Medical expenses"), "15000");
    await compare(user);

    expect(
      await screen.findByText(
        "Itemize your deductions. They are $8,800 more than the standard deduction.",
      ),
    ).toBeTruthy();
  });

  it("tells the user when a blank expense counts as $0", async () => {
    const { user } = setup();

    await user.type(screen.getByLabelText("Adjusted gross income"), "95000");
    await compare(user);

    expect(
      await screen.findByText(
        "Mortgage interest was left blank, so it counts as $0.",
      ),
    ).toBeTruthy();
  });
});

describe("Calculator: the sample button", () => {
  it("fills the boxes with the exercise sample", async () => {
    const { user } = setup();

    await loadSample(user);

    const income = screen.getByLabelText("Adjusted gross income");
    expect((income as HTMLInputElement).value).toBe("95000");
  });

  it("gives the sample result when Compare is pressed", async () => {
    const { user } = setup();

    await loadSample(user);
    await compare(user);

    expect(await screen.findByText(SAMPLE_HEADLINE)).toBeTruthy();
  });

  it("clears an earlier result", async () => {
    const { user } = setup();

    await loadSample(user);
    await compare(user);
    await screen.findByText(SAMPLE_HEADLINE);
    await loadSample(user);

    expect(screen.queryByText(SAMPLE_HEADLINE)).toBeNull();
  });
});

describe("Calculator: invalid input", () => {
  it("shows an error under the field and no result", async () => {
    const { user } = setup();

    await compare(user);

    expect(
      await screen.findByText("Adjusted gross income is required."),
    ).toBeTruthy();
    const income = screen.getByLabelText("Adjusted gross income");
    expect(income.getAttribute("aria-invalid")).toBe("true");
    expect(screen.getByText("Waiting for your numbers")).toBeTruthy();
  });

  it("moves focus to the first invalid field", async () => {
    const { user } = setup();

    await compare(user);
    await screen.findByText("Adjusted gross income is required.");

    expect(document.activeElement).toBe(
      screen.getByLabelText("Adjusted gross income"),
    );
  });

  it("reports every problem at once", async () => {
    const { user } = setup();

    await user.type(screen.getByLabelText("Mortgage interest"), "abc");
    await user.type(screen.getByLabelText("Charitable donations"), "-5");
    await compare(user);

    expect(
      await screen.findByText("Adjusted gross income is required."),
    ).toBeTruthy();
    expect(
      screen.getByText(
        "Mortgage interest must be a number, like 5000 or 5,000.50.",
      ),
    ).toBeTruthy();
    expect(
      screen.getByText("Charitable donations can't be negative."),
    ).toBeTruthy();
  });

  it("clears the errors once the numbers are fixed", async () => {
    const { user } = setup();

    await compare(user);
    await screen.findByText("Adjusted gross income is required.");

    await loadSample(user);
    await compare(user);

    expect(await screen.findByText(SAMPLE_HEADLINE)).toBeTruthy();
    expect(screen.queryByText("Adjusted gross income is required.")).toBeNull();
  });

  it("removes an earlier result when the new numbers are invalid", async () => {
    const { user } = setup();

    await loadSample(user);
    await compare(user);
    await screen.findByText(SAMPLE_HEADLINE);

    await user.clear(screen.getByLabelText("Adjusted gross income"));
    await compare(user);

    expect(
      await screen.findByText("Adjusted gross income is required."),
    ).toBeTruthy();
    expect(screen.queryByText(SAMPLE_HEADLINE)).toBeNull();
  });
});
