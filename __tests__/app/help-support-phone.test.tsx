import { render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { beforeEach, describe, expect, it, vi } from "vitest";
import HelpAndSupport from "@/app/more/help/page";
import { APP_CONFIG } from "@/constant/app.config";
import { formatPhone } from "@/lib/support-phone";
import api from "@/lib/axios";

vi.mock("@/lib/axios", () => ({ default: { get: vi.fn() } }));
vi.mock("next-intl", () => ({ useTranslations: () => (key: string) => key }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }), usePathname: () => "/more/help" }));
vi.mock("react-redux", () => ({ useSelector: () => false }));
vi.mock("@/lib/conversations", () => ({ openSupportThread: vi.fn() }));
vi.mock("@/components/header/back-button-header", () => ({ default: () => null }));

const renderPage = () =>
  render(
    <QueryClientProvider client={new QueryClient()}>
      <HelpAndSupport />
    </QueryClientProvider>,
  );

describe("support number on the Help page", () => {
  beforeEach(() => {
    vi.mocked(api.get).mockReset();
  });

  it("is the one set in the admin panel, for calls and WhatsApp", async () => {
    vi.mocked(api.get).mockResolvedValue({ data: { data: { phone: "+250788111222" } } });
    renderPage();

    // Never the built-in number first: it may be out of date.
    expect(screen.queryByText(formatPhone(APP_CONFIG.contact.phone))).toBeNull();
    const call = await screen.findByText("+250 788 111 222");
    expect(call.closest("a")?.getAttribute("href")).toBe("tel:+250788111222");
    expect(screen.getByText("chatWithUs").closest("a")?.getAttribute("href")).toBe("https://wa.me/250788111222");
  });

  it("falls back to the built-in number when it cannot be loaded", async () => {
    vi.mocked(api.get).mockRejectedValue(new Error("offline"));
    renderPage();

    await waitFor(() => expect(screen.getByText(formatPhone(APP_CONFIG.contact.phone))).toBeTruthy());
  });
});
