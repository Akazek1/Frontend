import { describe, expect, it } from "vitest";
import { GENDER_OPTIONS, knownGender, profileOptionLabel } from "@/constant/profile-options";

const t = (key: string) => key;

describe("gender choices", () => {
  it("offers only male and female", () => {
    expect(GENDER_OPTIONS.map((option) => option.value)).toEqual(["MALE", "FEMALE"]);
  });

  it("treats an older saved OTHER as not answered", () => {
    expect(knownGender("OTHER")).toBe("");
    expect(profileOptionLabel("gender", "OTHER", t)).toBeUndefined();
  });

  it("keeps the two real choices", () => {
    expect(knownGender("FEMALE")).toBe("FEMALE");
    expect(profileOptionLabel("gender", "MALE", t)).toBe("genderMale");
  });
});
