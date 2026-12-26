import { describe, expect, it } from "vitest";
import { mapServiceToProviderCard } from "@/lib/service-display";
import type { Service } from "@/types";

const cardName = (owner: object) => mapServiceToProviderCard({ id: "s1", ...owner } as Service).name;

describe("names on service cards", () => {
  it("shortens a person's last name by default", () => {
    expect(cardName({ provider: { firstName: "Jean Paul", lastName: "Habimana" } })).toBe("Jean Paul H.");
  });

  it("shows the full name when the person opted in", () => {
    expect(cardName({ provider: { firstName: "Jean", lastName: "Habimana", publicFullName: true } })).toBe("Jean Habimana");
  });

  it("adds nothing when there is no last name", () => {
    expect(cardName({ provider: { firstName: "Marie Ange", lastName: null } })).toBe("Marie Ange");
  });

  it("never shortens a business name", () => {
    // A company provider keeps its business name in firstName.
    expect(cardName({ provider: { firstName: "Clean Homes Ltd", lastName: null, accountType: "COMPANY" } })).toBe("Clean Homes Ltd");
    expect(cardName({ provider: null, company: { name: "Clean Homes Ltd" } })).toBe("Clean Homes Ltd");
  });
});
