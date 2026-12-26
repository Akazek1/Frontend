/**
 * Single source of truth for the profile dropdown options whose *value* is
 * persisted to the backend (English, stable) but whose *label* is localised.
 *
 * `profileOptionLabel(kind, value, t)` maps a stored value back to a localised
 * label for display (e.g. on the public profile). `t` must be bound to the
 * "profileOptions" namespace.
 */

export type ProfileOptionKind = "gender" | "education" | "health" | "workTime";

type Option = { value: string; key: string };

// Rwanda records only male and female. A few older accounts may still hold
// "OTHER"; it is treated as not answered (see knownGender).
export const GENDER_OPTIONS: Option[] = [
  { value: "MALE", key: "genderMale" },
  { value: "FEMALE", key: "genderFemale" },
];

export const EDUCATION_OPTIONS: Option[] = [
  { value: "No formal education", key: "eduNone" },
  { value: "Primary school", key: "eduPrimary" },
  { value: "Lower secondary", key: "eduLowerSecondary" },
  { value: "Upper secondary / high school", key: "eduUpperSecondary" },
  { value: "Vocational / TVET", key: "eduVocational" },
  { value: "University", key: "eduUniversity" },
  { value: "Other", key: "eduOther" },
];

export const HEALTH_OPTIONS: Option[] = [
  { value: "Fit for work", key: "healthFit" },
  { value: "Can do light work", key: "healthLight" },
  { value: "Prefer not to say", key: "healthPrivate" },
];

export const WORK_TIME_OPTIONS: Option[] = [
  { value: "Morning", key: "workMorning" },
  { value: "Afternoon", key: "workAfternoon" },
  { value: "Evening", key: "workEvening" },
  { value: "Full day", key: "workFullDay" },
  { value: "Live-in", key: "workLiveIn" },
  { value: "Flexible", key: "workFlexible" },
];

const BY_KIND: Record<ProfileOptionKind, Option[]> = {
  gender: GENDER_OPTIONS,
  education: EDUCATION_OPTIONS,
  health: HEALTH_OPTIONS,
  workTime: WORK_TIME_OPTIONS,
};

/**
 * Older accounts (seeded/demo data, and profiles saved before the education
 * dropdown was standardised) may still carry free-text education values
 * that don't match `EDUCATION_OPTIONS` exactly, e.g. "Completed primary
 * school" instead of "Primary school". Rather than collapsing these onto a
 * generic option (losing the actual wording), each legacy phrase gets its
 * own localisation key so the original phrasing is preserved but still
 * translated.
 */
const LEGACY_EDUCATION_KEYS: Record<string, string> = {
  "Completed primary school": "eduLegacyCompletedPrimary",
  "Completed lower secondary school": "eduLegacyCompletedLowerSecondary",
  "Completed ordinary level secondary school": "eduLegacyCompletedOLevel",
  "Completed secondary school": "eduLegacyCompletedSecondary",
  "Secondary school": "eduLegacySecondary",
  "Technical diploma": "eduLegacyTechnicalDiploma",
  "University degree": "eduLegacyUniversityDegree",
  "Nursing assistant training": "eduLegacyNursingAssistant",
  "Technical/vocational certificate - culinary arts": "eduLegacyCertCulinary",
  "Technical/vocational certificate - electrical installation": "eduLegacyCertElectrical",
  "Technical/vocational certificate - plumbing": "eduLegacyCertPlumbing",
  "Completed secondary school + childcare short courses": "eduLegacyCompletedSecondaryChildcare",
  "Completed secondary school + driving school": "eduLegacyCompletedSecondaryDriving",
};

export function profileOptionLabel(
  kind: ProfileOptionKind,
  value: string | undefined | null,
  t: (key: string) => string,
): string | undefined {
  if (!value) return undefined;
  const match = BY_KIND[kind].find((o) => o.value === value);
  if (match) return t(match.key);
  if (kind === "education" && LEGACY_EDUCATION_KEYS[value]) {
    return t(LEGACY_EDUCATION_KEYS[value]);
  }
  if (kind === "gender") return undefined;
  return value;
}

/** The saved gender if it is still one of the choices, otherwise "". */
export function knownGender(value: string | undefined | null): string {
  return GENDER_OPTIONS.some((option) => option.value === value) ? (value as string) : "";
}
