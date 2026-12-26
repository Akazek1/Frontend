"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  AtSign,
  BookOpen,
  BriefcaseBusiness,
  Calendar,
  Check,
  CheckCircle2,
  ChevronRight,
  Eye,
  FileBadge,
  GraduationCap,
  IdCard,
  Languages,
  Loader2,
  Lock,
  Mail,
  MapPin,
  Phone,
  Save,
  ShieldCheck,
  User,
} from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import { useTranslations } from "next-intl";
import toast from "react-hot-toast";

import api from "@/lib/axios";
import { saveUserAddress } from "@/lib/save-user-address";
import { AppDispatch, RootState } from "@/store";
import { updateUser } from "@/store/slices/auth-slice";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  PageHeader,
  appCardClass,
  appInputClass,
  appPrimaryButtonClass,
  appStickyHeaderClass,
  appTextareaClass,
} from "@/components/ui/app-primitives";
import { cn } from "@/lib/utils";
import ProfileImageUploader from "@/components/profile/profile-img-uloader";
import IdUploadDialog from "@/components/profile/id-upload-dialog";
import APP_CONFIG from "@/constant/app.config";
import { qualityDefs, QUALITY_KEYS, type QualityKey } from "@/constant/user-qualities";
import {
  GENDER_OPTIONS,
  knownGender,
  EDUCATION_OPTIONS,
  HEALTH_OPTIONS,
  WORK_TIME_OPTIONS,
} from "@/constant/profile-options";
import { SectorPicker } from "@/components/ui/sector-picker";
import { PublicNameCard } from "@/components/privacy/public-name-card";
import { findSector, type ViewerLocation } from "@/constants/rwanda-sectors";

type ProfileForm = {
  firstName: string;
  lastName: string;
  publicFullName: boolean;
  username: string;
  email: string;
  dateOfBirth: string;
  gender: string;
  phoneNumber: string;
  languages: string[];
  bio: string;
  educationLevel: string;
  healthStatus: string;
  preferredWorkTime: string;
  topQualities: string[];
  city: string;
  province: string;
  district: string;
  sector: string;
  cell: string;
};

type Errors = Partial<Record<keyof ProfileForm | "form", string>>;
type EditSection = "overview" | "identity" | "location" | "languages" | "work" | "trust";

const LEGAL_WORKING_AGE = 18;
const BIO_LIMIT = 500;

const normalizePhone = (phone?: string) => {
  const digits = String(phone || "").replace(/\D/g, "");
  if (!digits) return "";
  if (digits.startsWith("250")) return digits;
  return `250${digits}`;
};

const displayLocalPhone = (phone?: string) => normalizePhone(phone).replace(/^250/, "");

const toDateInput = (value?: string) => {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toISOString().slice(0, 10);
};

const getMaxBirthDate = () => {
  const date = new Date();
  date.setFullYear(date.getFullYear() - LEGAL_WORKING_AGE);
  return date.toISOString().slice(0, 10);
};

// Native <input type="date"> renders its visible text using the device's OS
// locale (e.g. iOS often shows "Jul 7, 2003"), which we can't override via
// CSS/JS. Rwanda reads dates as dd/mm/yyyy, so format it ourselves.
const formatDateDMY = (value: string) => {
  if (!value) return "";
  const [year, month, day] = value.split("-");
  if (!year || !month || !day) return "";
  return `${day.padStart(2, "0")}/${month.padStart(2, "0")}/${year}`;
};

const getAge = (dateValue: string) => {
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return null;
  const today = new Date();
  let age = today.getFullYear() - date.getFullYear();
  const monthDiff = today.getMonth() - date.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < date.getDate())) age -= 1;
  return age;
};

const fullName = (form: ProfileForm, fallback: string) =>
  [form.firstName, form.lastName].filter(Boolean).join(" ").trim() || fallback;

const getSectionFields = (section: EditSection): (keyof ProfileForm)[] => {
  switch (section) {
    case "identity":
      return ["firstName", "lastName", "publicFullName", "username", "email", "dateOfBirth", "gender"];
    case "location":
      return ["city", "district", "sector", "cell"];
    case "languages":
      return ["languages"];
    case "work":
      return ["bio", "educationLevel", "healthStatus", "preferredWorkTime", "topQualities"];
    default:
      return [];
  }
};

const getSectionSnapshot = (source: ProfileForm, section: EditSection) =>
  JSON.stringify(
    getSectionFields(section).map((field) => {
      const value = source[field];
      return Array.isArray(value) ? [...value].sort() : value;
    }),
  );

const inputClass =
  appInputClass;

const selectClass =
  appInputClass;

const SectionShell = ({
  icon: Icon,
  title,
  description,
  children,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  description?: string;
  children: React.ReactNode;
}) => (
  <section className={appCardClass}>
    <div className="mb-4 flex items-start gap-3">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#EEF8EA] text-brand">
        <Icon className="h-5 w-5" />
      </span>
      <div className="min-w-0">
        <h2 className="text-[16px] font-black leading-5 text-ink">{title}</h2>
        {description ? <p className="mt-1 text-[12px] leading-5 text-[#53604F]">{description}</p> : null}
      </div>
    </div>
    <div className="space-y-4">{children}</div>
  </section>
);

const Field = ({
  label,
  error,
  hint,
  children,
}: {
  label: string;
  error?: string;
  hint?: string;
  children: React.ReactNode;
}) => (
  <div className="space-y-1.5">
    <Label className="text-[12px] font-black text-[#374033]">{label}</Label>
    {children}
    {hint ? <p className="text-[11px] leading-4 text-[#6B7668]">{hint}</p> : null}
    {error ? <p className="text-[11px] font-semibold text-red-500">{error}</p> : null}
  </div>
);

export default function EditProfile({ idEditable = true }: { idEditable?: boolean }) {
  const t = useTranslations("editProfile");
  const to = useTranslations("profileOptions");
  const qDefs = qualityDefs(to);
  const dispatch = useDispatch<AppDispatch>();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user } = useSelector((state: RootState) => state.auth);

  const initialForm: ProfileForm = {
    firstName: user?.firstName || "",
    lastName: user?.lastName || "",
    publicFullName: user?.publicFullName === true,
    username: user?.username || "",
    email: user?.email || "",
    dateOfBirth: toDateInput(user?.dateOfBirth),
    gender: knownGender(user?.gender),
    phoneNumber: displayLocalPhone(user?.phoneNumber),
    languages: user?.languages || [],
    bio: user?.bio || "",
    educationLevel: user?.educationLevel || "",
    healthStatus: user?.healthStatus || "",
    preferredWorkTime: user?.preferredWorkTime || "",
    topQualities: user?.topQualities || [],
    city: "",
    province: "",
    district: "",
    sector: "",
    cell: "",
  };
  const [activeSection, setActiveSection] = useState<EditSection>("overview");
  const [form, setForm] = useState<ProfileForm>(initialForm);
  const [locationCoords, setLocationCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [savedForm, setSavedForm] = useState<ProfileForm>(initialForm);
  const [errors, setErrors] = useState<Errors>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [initialLocation, setInitialLocation] = useState({ city: "", province: "", district: "", sector: "", cell: "" });
  // Identity-document status drives the "ID verified" trust badge + upload CTA.
  const [idStatus, setIdStatus] = useState<"NONE" | "PENDING_VERIFICATION" | "APPROVED" | "REJECTED">("NONE");
  const [showIdUpload, setShowIdUpload] = useState(false);

  const refreshIdStatus = useCallback(async () => {
    try {
      const res = await api.get("/documents/user/my-documents");
      const docs = res.data?.data || res.data || [];
      const idDoc = Array.isArray(docs)
        ? docs.find((d: { type?: string }) =>
            ["GOVERNMENT_ID", "PASSPORT", "DRIVER_LICENSE"].includes(d.type || ""),
          )
        : null;
      setIdStatus((idDoc?.status as typeof idStatus) || "NONE");
    } catch {
      // Non-fatal — badge simply falls back to the "upload" state.
    }
  }, []);

  useEffect(() => {
    if (user) void refreshIdStatus();
  }, [user, refreshIdStatus]);

  useEffect(() => {
    const section = searchParams.get("section");
    if (section === "location") setActiveSection("location");
  }, [searchParams]);

  const canEdit = idEditable && !saving;
  const maxBirthDate = useMemo(getMaxBirthDate, []);

  useEffect(() => {
    if (!user) {
      toast.error(t("pleaseLogIn"));
      router.push("/onboarding");
    }
  }, [router, user]);

  useEffect(() => {
    let cancelled = false;

    async function loadProfile() {
      if (!user) return;
      try {
        setLoading(true);
        const response = await api.get("/users/profile");
        const data = response.data?.data || response.data || {};
        if (cancelled) return;
        const addr = data.addresses?.[0];
        const location = {
          city: addr?.city || "",
          province: addr?.province || "",
          district: addr?.district || "",
          sector: addr?.sector || "",
          cell: addr?.cell || "",
        };
        // Derive province from sector lookup if not stored in address yet
        const known = findSector(location.sector, location.district);
        if (known && !location.province) location.province = known.province;
        const nextForm: ProfileForm = {
          firstName: data.firstName || "",
          lastName: data.lastName || "",
          publicFullName: data.publicFullName === true,
          username: data.username || "",
          email: data.email || "",
          dateOfBirth: toDateInput(data.dateOfBirth),
          gender: knownGender(data.gender),
          phoneNumber: displayLocalPhone(data.phoneNumber),
          languages: Array.isArray(data.languages) ? data.languages : [],
          bio: data.bio || "",
          educationLevel: data.educationLevel || "",
          healthStatus: data.healthStatus || "",
          preferredWorkTime: data.preferredWorkTime || "",
          topQualities: Array.isArray(data.topQualities) ? data.topQualities : [],
          city: location.city,
          province: location.province,
          district: location.district,
          sector: location.sector,
          cell: location.cell,
        };
        setForm(nextForm);
        setSavedForm(nextForm);
        setInitialLocation(location);
        if (known) setLocationCoords({ lat: known.lat, lng: known.lng });
      } catch {
        toast.error(t("failedLoadProfile"));
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadProfile();
    return () => {
      cancelled = true;
    };
  }, [user]);

  const profileUrl = useMemo(() => {
    if (!form.username || typeof window === "undefined") return "";
    return `${window.location.origin}/${form.username}`;
  }, [form.username]);

  const hasUnsavedChanges = useMemo(
    () => getSectionSnapshot(form, activeSection) !== getSectionSnapshot(savedForm, activeSection),
    [activeSection, form, savedForm],
  );

  const profileCompletion = useMemo(() => {
    const checks = [
      form.firstName.trim(),
      form.lastName.trim(),
      form.gender,
      form.dateOfBirth,
      form.phoneNumber,
      form.languages.length > 0,
      form.bio.trim(),
      form.city.trim(),
      form.educationLevel,
      form.preferredWorkTime,
      form.topQualities.length > 0,
    ];
    return Math.round((checks.filter(Boolean).length / checks.length) * 100);
  }, [form]);

  const profileCompletionMessage = useMemo(() => {
    if (profileCompletion === 100) return t("profileComplete");
    if (profileCompletion >= 85) return t("almostThere");
    return t("addMoreDetails");
  }, [profileCompletion, t]);

  const setField = useCallback(<K extends keyof ProfileForm>(key: K, value: ProfileForm[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: undefined, form: undefined }));
  }, []);

  const toggleLanguage = (language: string) => {
    setField(
      "languages",
      form.languages.includes(language)
        ? form.languages.filter((item) => item !== language)
        : [...form.languages, language],
    );
  };

  const toggleQuality = (quality: QualityKey) => {
    const selected = form.topQualities.includes(quality);
    if (!selected && form.topQualities.length >= 3) {
      toast.error(t("chooseUpTo3"));
      return;
    }
    setField(
      "topQualities",
      selected
        ? form.topQualities.filter((item) => item !== quality)
        : [...form.topQualities, quality],
    );
  };

  const validate = () => {
    const next: Errors = {};
    const age = form.dateOfBirth ? getAge(form.dateOfBirth) : null;

    if (activeSection === "identity") {
      if (!form.firstName.trim()) next.firstName = t("firstNameRequired");
      if (form.email.trim() && !/\S+@\S+\.\S+/.test(form.email.trim())) {
        next.email = t("enterValidEmail");
      }
      if (form.dateOfBirth && Number.isNaN(new Date(form.dateOfBirth).getTime())) {
        next.dateOfBirth = t("enterValidDate");
      }
      if (age !== null && age < LEGAL_WORKING_AGE) {
        next.dateOfBirth = t("minAgeError", { age: LEGAL_WORKING_AGE });
      }
      if (form.username && !/^[a-z0-9_-]{3,30}$/.test(form.username)) {
        next.username = t("usernameFormat");
      }
    }

    if (activeSection === "work" && form.bio.length > BIO_LIMIT) {
      next.bio = t("bioTooLong", { limit: BIO_LIMIT });
    }

    if (activeSection === "location" && (form.district.trim() || form.sector.trim()) && !form.city.trim()) {
      next.city = t("cityRequiredLocation");
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!idEditable) return;
    if (activeSection === "overview" || activeSection === "trust") return;
    if (!hasUnsavedChanges) {
      toast(t("noChangesToSave"));
      return;
    }
    if (!validate()) {
      toast.error(t("fixHighlightedFields"));
      return;
    }

    setSaving(true);
    try {
      const username = form.username.trim() || undefined;
      if (activeSection === "identity" && username && username !== user?.username) {
        const check = await api.get(`/users/username/${username}/check`);
        const availability = check.data?.data || check.data;
        if (!availability?.available) {
          setErrors((prev) => ({ ...prev, username: t("usernameTaken") }));
          toast.error(t("usernameTaken"));
          setSaving(false);
          setActiveSection("identity");
          return;
        }
      }

      const nextLocation = {
        city: form.city.trim(),
        province: form.province.trim(),
        district: form.district.trim(),
        sector: form.sector.trim(),
        cell: form.cell.trim(),
      };
      const locationChanged =
        nextLocation.city !== initialLocation.city ||
        nextLocation.district !== initialLocation.district ||
        nextLocation.sector !== initialLocation.sector ||
        nextLocation.cell !== initialLocation.cell;

      let updated: Record<string, unknown> | null = null;

      if (activeSection === "location") {
        if (!nextLocation.city && locationChanged) {
          setErrors((prev) => ({ ...prev, city: t("cityRequiredSaving") }));
          toast.error(t("cityRequiredSaving"));
          setSaving(false);
          return;
        }
      } else {
        const payload =
          activeSection === "identity"
            ? {
                firstName: form.firstName.trim(),
                lastName: form.lastName.trim(),
                username,
                ...(form.email.trim() ? { email: form.email.trim() } : {}),
                ...(form.gender ? { gender: form.gender } : {}),
                ...(form.dateOfBirth ? { dateOfBirth: new Date(form.dateOfBirth).toISOString() } : {}),
                publicFullName: form.publicFullName,
              }
            : activeSection === "languages"
              ? { languages: form.languages }
              : {
                  bio: form.bio.trim(),
                  educationLevel: form.educationLevel || undefined,
                  healthStatus: form.healthStatus || undefined,
                  preferredWorkTime: form.preferredWorkTime || undefined,
                  topQualities: form.topQualities,
                };

        const response = await api.patch("/users/profile", payload);
        updated = response.data?.data || response.data;
      }

      if (activeSection === "location" && nextLocation.city && locationChanged) {
        await saveUserAddress({
          city: nextLocation.city,
          district: nextLocation.district,
          sector: nextLocation.sector,
          lat: locationCoords?.lat,
          lng: locationCoords?.lng,
        });
        setInitialLocation(nextLocation);
      }

      if (updated) {
        dispatch(updateUser({
          id: updated.id as string,
          username: updated.username as string,
          phoneNumber: updated.phoneNumber as string,
          firstName: updated.firstName as string,
          lastName: updated.lastName as string,
          publicFullName: updated.publicFullName === true,
          email: updated.email as string,
          gender: updated.gender as string,
          dateOfBirth: updated.dateOfBirth as string,
          languages: updated.languages as string[],
          bio: updated.bio as string,
          educationLevel: updated.educationLevel as string,
          healthStatus: updated.healthStatus as string,
          preferredWorkTime: updated.preferredWorkTime as string,
          topQualities: updated.topQualities as string[],
          profilePicture: updated.profilePicture as string,
        }));
      }

      setSavedForm(form);
      toast.success(t("profileUpdated"));
      setActiveSection("overview");
    } catch (error: unknown) {
      const message =
        (error as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        t("failedUpdateProfile");
      setErrors((prev) => ({ ...prev, form: message }));
      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  const openSection = (section: EditSection) => {
    if (
      section !== activeSection &&
      activeSection !== "overview" &&
      activeSection !== "trust" &&
      hasUnsavedChanges &&
      !window.confirm(t("discardChanges"))
    ) {
      return;
    }
    if (section !== activeSection && hasUnsavedChanges) {
      setForm(savedForm);
    }
    setErrors((prev) => ({ ...prev, form: undefined }));
    setActiveSection(section);
  };

  const sectionTitle = {
    overview: idEditable ? t("editProfileTitle") : t("profilePreviewTitle"),
    identity: t("identityTitle"),
    location: t("locationTitle"),
    languages: t("languagesTitle"),
    work: t("workTitle"),
    trust: t("trustTitle"),
  }[activeSection];

  const sectionDescription = {
    overview: t("overviewDescription"),
    identity: "",
    location: t("locationDescription"),
    languages: t("languagesDescription"),
    work: t("workDescription"),
    trust: t("trustDescription"),
  }[activeSection];

  if (loading) {
    return (
      <div className="bg-surface flex min-h-dvh items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-brand" />
      </div>
    );
  }

  const Header = (
    <PageHeader
      title={sectionTitle}
      subtitle={sectionDescription || undefined}
      onBack={() => (activeSection === "overview" ? router.back() : openSection("overview"))}
      className={cn(appStickyHeaderClass, "z-20 border-b border-[#E1EBDD]")}
    />
  );

  const SaveBar = idEditable ? (
    <div className="fixed bottom-14 left-0 right-0 z-30 mx-auto max-w-[428px] border-t border-[#E1EBDD] bg-white p-4">
      <Button
        type="submit"
        disabled={saving}
        className={cn(appPrimaryButtonClass, "w-full")}
      >
        {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
        {t("saveChanges")}
      </Button>
    </div>
  ) : null;

  return (
    <div className="bg-surface min-h-dvh pb-44">
      {Header}
      <form onSubmit={handleSubmit} className="mx-auto max-w-[428px] space-y-4 px-4 pt-4">
        {errors.form ? (
          <div className="rounded-2xl border border-red-100 bg-red-50 px-4 py-3 text-[13px] font-semibold text-red-600">
            {errors.form}
          </div>
        ) : null}

        {activeSection === "overview" ? (
          <>
            <section className={cn(appCardClass, "p-5 text-center")}>
              {idEditable ? (
                <ProfileImageUploader />
              ) : (
                <>
                  <div className="mx-auto mb-3 flex h-28 w-28 items-center justify-center rounded-full bg-[#EEF8EA]">
                    <User className="h-12 w-12 text-brand" />
                  </div>
                  <h2 className="text-[21px] font-black leading-7 text-ink">{fullName(form, t("yourProfileFallback"))}</h2>
                </>
              )}
              <p className="mt-2 inline-flex items-center gap-1.5 text-[12px] font-black text-brand">
                <ShieldCheck className="h-4 w-4" />
                {t("verifiedPhone")}
              </p>
            </section>

            <section className={appCardClass}>
              <div className="mb-2 flex items-center justify-between gap-3">
                <p className="text-[13px] font-black text-ink">{t("profileCompleteness")}</p>
                <p className="text-[13px] font-black text-ink">{profileCompletion}%</p>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-[#E5E9E3]">
                <div className="h-full rounded-full bg-brand" style={{ width: `${profileCompletion}%` }} />
              </div>
              <p className="mt-2 text-[11px] leading-4 text-[#53604F]">{profileCompletionMessage}</p>
            </section>

            <section className="space-y-3">
              <h2 className="text-[17px] font-black text-ink">{t("completeYourProfile")}</h2>
              {[
                {
                  key: "identity" as EditSection,
                  icon: IdCard,
                  title: t("identityTitle"),
                  subtitle: t("identitySubtitle"),
                  done: Boolean(form.firstName && form.gender && form.dateOfBirth),
                },
                {
                  key: "location" as EditSection,
                  icon: MapPin,
                  title: t("locationTitle"),
                  subtitle: t("locationSubtitle"),
                  done: Boolean(form.city),
                },
                {
                  key: "languages" as EditSection,
                  icon: Languages,
                  title: t("languagesTitle"),
                  subtitle: t("languagesSubtitle"),
                  done: form.languages.length > 0,
                },
                {
                  key: "work" as EditSection,
                  icon: BookOpen,
                  title: t("workTitle"),
                  subtitle: t("workSubtitle"),
                  done: Boolean(form.bio || form.educationLevel || form.preferredWorkTime || form.topQualities.length),
                },
                {
                  key: "trust" as EditSection,
                  icon: ShieldCheck,
                  title: t("trustTitle"),
                  subtitle: t("trustSubtitle"),
                  done: Boolean(form.phoneNumber),
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => openSection(item.key)}
                    className="flex min-h-[72px] w-full items-center gap-3 rounded-2xl border border-[#E1EBDD] bg-white p-3 text-left shadow-sm transition hover:border-[#BFD9BA]"
                  >
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#EEF8EA] text-brand">
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[14px] font-black text-ink">{item.title}</span>
                      <span className="mt-0.5 block text-[11px] leading-4 text-[#53604F]">{item.subtitle}</span>
                    </span>
                    {item.done ? <CheckCircle2 className="h-4 w-4 text-brand" /> : <ChevronRight className="h-5 w-5 text-[#53604F]" />}
                  </button>
                );
              })}
            </section>

            <section className={appCardClass}>
              <h2 className="mb-3 flex items-center gap-2 text-[14px] font-black text-ink">
                <ShieldCheck className="h-4 w-4 text-brand" />
                {t("whyThisMatters")}
              </h2>
              {[t("benefit1"), t("benefit2"), t("benefit3"), t("benefit4")].map((item) => (
                <p key={item} className="mt-3 flex items-center gap-2 text-[12px] font-medium text-[#374033]">
                  <CheckCircle2 className="h-4 w-4 text-brand" />
                  {item}
                </p>
              ))}
            </section>

            {profileUrl ? (
              <Button
                type="button"
                onClick={() => router.push(`/${form.username}`)}
                className={cn(appPrimaryButtonClass, "w-full")}
              >
                <Eye className="h-4 w-4" />
                {t("previewProfile")}
              </Button>
            ) : null}
          </>
        ) : null}

        {activeSection === "identity" ? (
          <SectionShell icon={User} title={t("identityTitle")} description={t("identityDescription")}>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Field label={t("firstName")} error={errors.firstName}>
                <Input value={form.firstName} disabled={!canEdit} onChange={(event) => setField("firstName", event.target.value)} className={inputClass} placeholder={t("firstName")} />
              </Field>
              <Field label={t("lastName")}>
                <Input value={form.lastName} disabled={!canEdit} onChange={(event) => setField("lastName", event.target.value)} className={inputClass} placeholder={t("lastName")} />
              </Field>
            </div>
            {form.lastName.trim() !== "" && <div className="mt-3">
              <PublicNameCard firstName={form.firstName} lastName={form.lastName} checked={form.publicFullName} onChange={(checked) => setField("publicFullName", checked)} disabled={!canEdit} />
            </div>}

            <Field label={t("username")} error={errors.username} hint={profileUrl ? t("profileLink", { url: profileUrl }) : undefined}>
              <div className="relative">
                <AtSign className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B7668]" />
                <Input
                  value={form.username}
                  disabled={!canEdit}
                  onChange={(event) => setField("username", event.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, ""))}
                  className={`${inputClass} pl-9`}
                  placeholder={t("yourNamePlaceholder")}
                  maxLength={30}
                />
              </div>
            </Field>

            <Field label={t("dateOfBirth")} error={errors.dateOfBirth} hint={t("minAgeHint", { age: LEGAL_WORKING_AGE })}>
              <div className="relative">
                {/* The native picker stays fully interactive (tapping opens the OS
                    date picker) but is invisible — its own text render is what
                    overflows the screen on iOS and always follows device locale.
                    The visible label below is our own dd/mm/yyyy formatting. */}
                <input
                  type="date"
                  value={form.dateOfBirth}
                  max={maxBirthDate}
                  disabled={!canEdit}
                  onChange={(event) => setField("dateOfBirth", event.target.value)}
                  aria-label={t("dobAriaLabel")}
                  className="absolute inset-0 z-10 h-full w-full cursor-pointer opacity-0 disabled:cursor-not-allowed"
                />
                <div className={`${inputClass} pr-10 flex items-center pointer-events-none overflow-hidden`}>
                  <span className={form.dateOfBirth ? "" : "text-muted-foreground"}>
                    {form.dateOfBirth ? formatDateDMY(form.dateOfBirth) : t("dobPlaceholder")}
                  </span>
                </div>
                <Calendar className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#53604F]" />
              </div>
            </Field>

            <Field label={t("gender")} error={errors.gender}>
              <div className="grid grid-cols-2 gap-2">
                {GENDER_OPTIONS.map((gender) => {
                  const active = form.gender === gender.value;
                  return (
                    <button
                      key={gender.value}
                      type="button"
                      disabled={!canEdit}
                      onClick={() => setField("gender", gender.value)}
                      className={`flex min-h-[78px] flex-col items-center justify-center gap-2 rounded-2xl border px-2 text-center text-[12px] font-black transition ${
                        active ? "border-brand bg-[#EEF8EA] text-brand" : "border-[#E1EBDD] bg-white text-ink"
                      } disabled:opacity-60`}
                    >
                      <User className="h-4 w-4" />
                      {to(gender.key)}
                    </button>
                  );
                })}
              </div>
            </Field>

            <Field label={t("phoneNumber")}>
              <div className="flex h-12 overflow-hidden rounded-xl border border-[#E1EBDD] bg-[#F4F7F2] shadow-sm">
                <span className="flex items-center gap-2 border-r border-[#E1EBDD] bg-white px-3 text-[13px] font-black text-ink">+250</span>
                <div className="relative min-w-0 flex-1">
                  <Input value={form.phoneNumber} readOnly disabled className="h-full rounded-none border-0 bg-[#F4F7F2] pr-10 text-[14px] font-black text-ink-muted" />
                  <Lock className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B7668]" />
                </div>
              </div>
            </Field>

            <Field label={t("emailOptional")} error={errors.email}>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B7668]" />
                <Input type="email" value={form.email} disabled={!canEdit} onChange={(event) => setField("email", event.target.value)} className={`${inputClass} pl-9`} placeholder={t("emailPlaceholder")} />
              </div>
            </Field>

            <div className="rounded-lg bg-[#EEF8EA] p-4 text-[12px] font-medium leading-5 text-[#374033]">
              <Lock className="mb-2 h-4 w-4 text-brand" />
              {t("contactPrivacyNote")}
            </div>
          </SectionShell>
        ) : null}

        {activeSection === "location" ? (
          <SectionShell icon={MapPin} title={t("locationTitle")} description={t("locationDescriptionFull")}>
            <Field label={t("city")} error={errors.city}>
              <Input value={form.city} disabled={!canEdit} onChange={(event) => setField("city", event.target.value)} className={inputClass} placeholder={t("cityPlaceholder")} />
            </Field>
            <Field label={t("baseArea")}>
              <SectorPicker
                value={
                  form.sector && form.district
                    ? ({ province: form.province, district: form.district, sector: form.sector, cell: form.cell || undefined, lat: locationCoords?.lat ?? 0, lng: locationCoords?.lng ?? 0 } satisfies ViewerLocation)
                    : null
                }
                onChange={(loc: ViewerLocation) => {
                  setForm((prev) => ({
                    ...prev,
                    province: loc.province,
                    district: loc.district,
                    sector: loc.sector,
                    cell: loc.cell || "",
                    city: loc.district,
                  }));
                  setLocationCoords({ lat: loc.lat, lng: loc.lng });
                }}
                placeholder={t("pickSector")}
              />
            </Field>
          </SectionShell>
        ) : null}

        {activeSection === "languages" ? (
          <SectionShell icon={Languages} title={t("languagesTitle")} description={t("languagesDescriptionFull")}>
            <div className="grid grid-cols-1 gap-2">
              {APP_CONFIG.profile.languages.map((language) => {
                const active = form.languages.includes(language);
                return (
                  <button
                    key={language}
                    type="button"
                    disabled={!canEdit}
                    onClick={() => toggleLanguage(language)}
                    className={`flex h-12 items-center justify-between rounded-xl border px-3 text-left text-[13px] font-black transition ${
                      active ? "border-brand bg-[#EEF8EA] text-brand" : "border-[#E1EBDD] bg-white text-ink"
                    } disabled:opacity-60`}
                  >
                    {language}
                    {active ? <Check className="h-4 w-4" /> : null}
                  </button>
                );
              })}
            </div>
            {errors.languages ? <p className="text-[11px] font-semibold text-red-500">{errors.languages}</p> : null}
          </SectionShell>
        ) : null}

        {activeSection === "work" ? (
          <>
            <SectionShell icon={BookOpen} title={t("workTitle")} description={t("workSectionDescription")}>
              <Field label={t("bio")} error={errors.bio} hint={`${form.bio.length}/${BIO_LIMIT}`}>
                <Textarea
                  value={form.bio}
                  disabled={!canEdit}
                  onChange={(event) => setField("bio", event.target.value.slice(0, BIO_LIMIT))}
                  className={appTextareaClass}
                  placeholder={t("bioPlaceholder")}
                />
              </Field>

              <Field label={t("topQualities")}>
                <div className="grid grid-cols-2 gap-2">
                  {QUALITY_KEYS.map((quality) => {
                    const def = qDefs[quality];
                    const Icon = def.icon;
                    const active = form.topQualities.includes(quality);
                    return (
                      <button
                        key={quality}
                        type="button"
                        disabled={!canEdit}
                        onClick={() => toggleQuality(quality)}
                        className={`flex min-h-[76px] flex-col items-center justify-center gap-2 rounded-2xl border p-2 text-center text-[11px] font-black leading-4 transition ${
                          active ? "border-brand bg-[#EEF8EA] text-brand" : "border-[#E1EBDD] bg-white text-ink"
                        } disabled:opacity-60`}
                      >
                        <Icon className="h-4 w-4" />
                        {def.title}
                      </button>
                    );
                  })}
                </div>
              </Field>
            </SectionShell>

            <SectionShell icon={BriefcaseBusiness} title={t("workDetails")} description={t("workDetailsDescription")}>
              <Field label={t("education")}>
                <Select value={form.educationLevel} onValueChange={(value) => setField("educationLevel", value)} disabled={!canEdit}>
                  <SelectTrigger className={selectClass}>
                    <SelectValue placeholder={t("selectEducationLevel")} />
                  </SelectTrigger>
                  <SelectContent>
                    {EDUCATION_OPTIONS.map((option) => <SelectItem key={option.value} value={option.value}>{to(option.key)}</SelectItem>)}
                  </SelectContent>
                </Select>
                <p className="mt-1 flex items-center gap-1.5 text-[11px] leading-4 text-[#6B7668]">
                  <GraduationCap className="h-3.5 w-3.5" />
                  {t("selfReportedNote")}
                </p>
              </Field>
              <Field label={t("healthWorkCapacity")}>
                <Select value={form.healthStatus} onValueChange={(value) => setField("healthStatus", value)} disabled={!canEdit}>
                  <SelectTrigger className={selectClass}>
                    <SelectValue placeholder={t("selectStatus")} />
                  </SelectTrigger>
                  <SelectContent>
                    {HEALTH_OPTIONS.map((option) => <SelectItem key={option.value} value={option.value}>{to(option.key)}</SelectItem>)}
                  </SelectContent>
                </Select>
              </Field>
              <Field label={t("preferredWorkTime")}>
                <Select value={form.preferredWorkTime} onValueChange={(value) => setField("preferredWorkTime", value)} disabled={!canEdit}>
                  <SelectTrigger className={selectClass}>
                    <SelectValue placeholder={t("selectTime")} />
                  </SelectTrigger>
                  <SelectContent>
                    {WORK_TIME_OPTIONS.map((option) => <SelectItem key={option.value} value={option.value}>{to(option.key)}</SelectItem>)}
                  </SelectContent>
                </Select>
              </Field>
            </SectionShell>
          </>
        ) : null}

        {activeSection === "trust" ? (
          <SectionShell icon={ShieldCheck} title={t("trustTitle")} description={t("trustBadgesDescription")}>
            {[
              { icon: Phone, label: t("phoneVerified"), action: t("verified"), done: Boolean(form.phoneNumber) },
              {
                icon: FileBadge,
                label: t("idVerified"),
                // Reflect the live document status: approved → done, pending →
                // "In review", rejected → "Re-upload", none → "Upload ID".
                action:
                  idStatus === "APPROVED"
                    ? t("verified")
                    : idStatus === "PENDING_VERIFICATION"
                      ? t("inReview")
                      : idStatus === "REJECTED"
                        ? t("reUpload")
                        : t("uploadId"),
                done: idStatus === "APPROVED",
                onClick:
                  idStatus === "APPROVED" || idStatus === "PENDING_VERIFICATION"
                    ? undefined
                    : () => setShowIdUpload(true),
              },
            ].map((item) => {
              const Icon = item.icon;
              const clickable = "onClick" in item && typeof item.onClick === "function";
              return (
                <div key={item.label} className="flex items-center gap-3 rounded-2xl border border-[#E1EBDD] bg-white p-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#EEF8EA] text-brand">
                    <Icon className="h-4 w-4" />
                  </span>
                  <span className="min-w-0 flex-1 text-[13px] font-black text-ink">{item.label}</span>
                  {clickable ? (
                    <button
                      type="button"
                      onClick={(item as { onClick: () => void }).onClick}
                      className="rounded-md border border-[#BFD9BA] px-2.5 py-1 text-[11px] font-black text-brand hover:bg-[#EEF8EA]"
                    >
                      {item.action}
                    </button>
                  ) : (
                    <span className={`rounded-md px-2.5 py-1 text-[11px] font-black ${item.done ? "bg-[#EEF8EA] text-brand" : "border border-[#BFD9BA] text-brand"}`}>
                      {item.action}
                    </span>
                  )}
                </div>
              );
            })}
          </SectionShell>
        ) : null}

        <IdUploadDialog
          open={showIdUpload}
          onOpenChange={setShowIdUpload}
          onUploaded={() => void refreshIdStatus()}
        />

        {activeSection !== "overview" && activeSection !== "trust" && hasUnsavedChanges ? SaveBar : null}
      </form>
    </div>
  );
}
