import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { EVENTS, EVENTS_PAGE_COPY } from "../../data/events";
import { EventsCalendarSection } from "./EventsCalendarSection";

describe("EventsCalendarSection dynamic month behavior", () => {
  it("opens on the current calendar month and supports previous and next navigation", async () => {
    const user = userEvent.setup();
    const now = new Date();
    const expectedCurrentLabel = new Date(now.getFullYear(), now.getMonth(), 1).toLocaleDateString(
      "en-IN",
      {
        month: "long",
        year: "numeric",
      },
    );
    const expectedPrevLabel = new Date(now.getFullYear(), now.getMonth() - 1, 1).toLocaleDateString(
      "en-IN",
      {
        month: "long",
        year: "numeric",
      },
    );

    render(<EventsCalendarSection visibleEvents={EVENTS} copy={EVENTS_PAGE_COPY.calendar} />);

    expect(screen.getByText(expectedCurrentLabel)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Previous month" }));
    expect(screen.getByText(expectedPrevLabel)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Next month" }));
    expect(screen.getByText(expectedCurrentLabel)).toBeInTheDocument();
  });
});
