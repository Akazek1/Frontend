import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SectorPicker } from "@/components/ui/sector-picker";
import { reverseGeocode } from "@/constants/rwanda-villages";

vi.mock("next-intl", () => ({ useTranslations: () => (key: string) => key }));
vi.mock("@/constants/rwanda-villages", () => ({
  reverseGeocode: vi.fn(),
  villagesByCellPcode: vi.fn(async () => new Map()),
}));

const village = {
  province: "Kigali City", district: "Gasabo", sector: "Remera", cell: "Rukiri I",
  village: "Amahoro", cellPcode: "x", lat: -1.95, lng: 30.11,
};

const phoneIsAt = (latitude: number, longitude: number) =>
  vi.stubGlobal("navigator", {
    ...navigator,
    geolocation: {
      getCurrentPosition: (ok: PositionCallback) =>
        ok({ coords: { latitude, longitude } } as GeolocationPosition),
    },
  });

const tapUseMyLocation = () => {
  const onChange = vi.fn();
  render(<SectorPicker value={null} onChange={onChange} open onOpenChange={vi.fn()} />);
  fireEvent.click(screen.getByText("useGpsLocation"));
  return onChange;
};

describe("Use GPS location", () => {
  beforeEach(() => {
    vi.mocked(reverseGeocode).mockReset();
    vi.mocked(reverseGeocode).mockResolvedValue(village);
  });
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("picks the nearest village", async () => {
    phoneIsAt(-1.9501, 30.1102);
    const onChange = tapUseMyLocation();
    await waitFor(() =>
      expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ village: "Amahoro", sector: "Remera" })),
    );
  });

  it("does not place someone abroad in a Rwandan village", async () => {
    phoneIsAt(40.71, -74.0);
    const onChange = tapUseMyLocation();
    expect(await screen.findByText("noMatch")).toBeTruthy();
    expect(onChange).not.toHaveBeenCalled();
  });

  it("says so when the village list cannot be loaded, instead of spinning", async () => {
    vi.mocked(reverseGeocode).mockRejectedValue(new Error("offline"));
    phoneIsAt(-1.9501, 30.1102);
    tapUseMyLocation();
    expect(await screen.findByText("gpsFailed")).toBeTruthy();
  });
});
