import { render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ServiceDetailClient } from "@/app/[handle]/services/[id]/service-detail-client";
import { getServiceHirePath } from "@/lib/service-display";
import type { Service } from "@/types";
import api from "@/lib/axios";

const nav = vi.hoisted(() => ({ replace: vi.fn(), query: "hire=1" }));

vi.mock("@/lib/axios", () => ({ default: { get: vi.fn(), post: vi.fn() } }));
vi.mock("next-intl", () => ({
  useLocale: () => "en",
  useTranslations: () => Object.assign((key: string) => key, { has: () => false, rich: (key: string) => key }),
}));
const router = { replace: nav.replace, push: vi.fn(), back: vi.fn() };
vi.mock("next/navigation", () => ({
  useParams: () => ({ handle: "diane_m", id: "s1" }),
  useRouter: () => router,
  useSearchParams: () => new URLSearchParams(nav.query),
  usePathname: () => "/diane_m/services/s1",
}));
vi.mock("@/hooks/useAuth", () => ({ useAuth: () => ({ user: { id: "e1" }, isAuthenticated: true }) }));
vi.mock("@/hooks/useRequireAuth", () => ({
  useRequireAuth: () => ({ requireAuth: (action?: () => void) => action?.() }),
}));
vi.mock("@/hooks/useReviews", () => ({ useReviews: () => ({ reviews: [], loading: false, error: null }) }));
vi.mock("@/hooks/useShareLink", () => ({ useShareLink: () => vi.fn() }));
vi.mock("@/components/support/guest-contact-line", () => ({ GuestContactLine: () => null }));
vi.mock("@/components/provider/report-modal", () => ({ ReportModal: () => null }));
vi.mock("@/components/ui/hire-sheet", () => ({ HireSheet: () => <p>hire form</p> }));
vi.mock("@/components/reviews/review-prompt-dialog", () => ({
  ReviewPromptDialog: ({ open }: { open: boolean }) => (open ? <p>review form</p> : null),
}));

const service = {
  id: "s1", isActive: true, category: { id: "c1", name: "Cleaning" }, serviceAreas: [],
  providerId: "w1", provider: { id: "w1", username: "diane_m", firstName: "Diane", lastName: "M." },
};

const openPage = async (bookings: object[], overrides: object = {}) => {
  vi.mocked(api.get).mockImplementation(async (url: string) => {
    if (url === "/bookings") return { data: { data: bookings } };
    if (url === "/services/s1") return { data: { data: { ...service, ...overrides } } };
    return { data: { data: [] } };
  });
  render(<ServiceDetailClient />);
  await waitFor(() => expect(nav.replace).toHaveBeenCalledWith("/diane_m/services/s1", { scroll: false }));
};

describe("arriving from a hire button", () => {
  beforeEach(() => {
    nav.replace.mockReset();
    nav.query = "hire=1";
  });

  it("links to the service's own page", () => {
    expect(getServiceHirePath(service as unknown as Service)).toBe("/diane_m/services/s1?hire=1");
  });

  it("opens the hire form", async () => {
    await openPage([]);
    expect(screen.getByText("hire form")).toBeTruthy();
  });

  it("opens nothing when a request is already waiting", async () => {
    await openPage([{ id: "b1", status: "PENDING", service: { id: "s1" } }]);
    expect(screen.queryByText("hire form")).toBeNull();
  });

  it("asks for the missing review of the last job first", async () => {
    await openPage([{ id: "b1", status: "COMPLETED", reviewPending: true, service: { id: "s1" } }]);
    expect(screen.getByText("review form")).toBeTruthy();
    expect(screen.queryByText("hire form")).toBeNull();
  });

  it("goes through the agency for an agency's worker", async () => {
    await openPage([], { agency: { id: "a1", name: "Agency", logoUrl: null, verified: true } });
    expect(screen.queryByText("hire form")).toBeNull();
    expect(screen.getByText("sendInquiry")).toBeTruthy();
  });

  it("does not open for an ordinary visit", async () => {
    nav.query = "";
    vi.mocked(api.get).mockImplementation(async (url: string) =>
      url === "/services/s1" ? { data: { data: service } } : { data: { data: [] } });
    render(<ServiceDetailClient />);
    await waitFor(() => expect(api.get).toHaveBeenCalledWith("/services?providerId=w1"));
    await screen.findByText("requestToHire");
    expect(screen.queryByText("hire form")).toBeNull();
  });
});
