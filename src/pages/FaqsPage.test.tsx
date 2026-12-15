import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { RouterProvider } from "../router";
import * as contentService from "../services/contentService";
import { FaqsPage } from "./FaqsPage";

describe("FaqsPage async loading and error recovery", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("shows loading state, displays an error with Try again when service fails, and recovers on retry", async () => {
    const user = userEvent.setup();
    const spy = vi
      .spyOn(contentService, "getFaqsContent")
      .mockRejectedValueOnce(new Error("Service unavailable"))
      .mockResolvedValueOnce({
        backdropImage: "",
        pageCopy: {
          header: {
            kicker: "Athlete, Parent & Coach Guide",
            title: "Frequently Asked",
            accentWord: "Questions",
            description: "Frequently asked questions.",
            currentPage: "FAQs",
          },
          loadingLabel: "Loading frequently asked questions...",
          errorLabel: "Unable to load FAQs.",
          topicSingular: "topic",
          topicPlural: "topics",
          topicsSummarySuffix: "covering rules, eligibility, and admission",
          expandAllLabel: "Expand All",
          collapseAllLabel: "Collapse All",
          ctaHeading: "Still Have a Question?",
          ctaDescription: "Reach out for confirmation.",
          ctaPrimaryLabel: "Contact Us",
          ctaSecondaryLabel: "Explore Dojos",
        },
        faqs: [
          {
            id: "faq-1",
            category: "Disciplines",
            question: "What is Taolu?",
            answer: "Taolu is the choreographed forms discipline.",
          },
        ],
      });

    render(
      <RouterProvider>
        <FaqsPage />
      </RouterProvider>,
    );

    expect(screen.getByRole("status")).toBeInTheDocument();

    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent("Service unavailable");

    await user.click(screen.getByRole("button", { name: /Try again/i }));

    expect(await screen.findByText("What is Taolu?")).toBeInTheDocument();
    expect(spy).toHaveBeenCalledTimes(2);
  });
});
