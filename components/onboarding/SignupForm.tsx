"use client"

import { GuestContactLine } from "@/components/support/guest-contact-line";
import { useState, useEffect } from "react"
import Link from "next/link"
import { motion, AnimatePresence } from "framer-motion"
import Image from "next/image"
import { useTranslations } from "next-intl"
import { PublicNameCard } from "@/components/privacy/public-name-card"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import api from "@/lib/axios"
import { useOnboarding } from "@/context/onboarding-context"

const isValidEmail = (v: string) => /\S+@\S+\.\S+/.test(v)
const OTP_LENGTH = 6

const isAtLeast18 = (dob: string): boolean => {
  const d = new Date(dob)
  if (isNaN(d.getTime())) return false
  const today = new Date()
  const age = today.getFullYear() - d.getFullYear()
  const m = today.getMonth() - d.getMonth()
  return age - (m < 0 || (m === 0 && today.getDate() < d.getDate()) ? 1 : 0) >= 18
}
export function SignupForm() {
  const {
    firstName, handleFirstNameChange,
    lastName, handleLastNameChange,
    email, handleEmailChange,
    dateOfBirth, setDateOfBirth,
    phoneNumber, handlePhoneChange,
    termsAccepted, setTermsAccepted,
    publicFullName, setPublicFullName,
    verifiedUser,
    handleSendOtp, handleVerifyOtp, handleSaveBasicInfo, handleResendOtp,
    emailTaken, retryCreateAccount,
    code, setCode,
    inputsRef,
    isLoading, resendCooldown, otpSecondsLeft,
    handleBack,
  } = useOnboarding()

  const t = useTranslations("signup")

  const [emailError, setEmailError] = useState("")
  const [dobError, setDobError] = useState("")
  const [phoneError, setPhoneError] = useState("")
  const [checking, setChecking] = useState(false)
  const [otpSent, setOtpSent] = useState(false)

  // Day/Month/Year pickers instead of a typed field — kept as local parts (not
  // derived from `dateOfBirth` on every render) so a partial pick (e.g. just
  // the day) survives until the other two are chosen too; `dateOfBirth` only
  // gets a value once all three are set.
  const [dob, setDob] = useState(() => {
    const [year, month, day] = dateOfBirth ? dateOfBirth.split("-") : ["", "", ""]
    return { day: day ?? "", month: month ?? "", year: year ?? "" }
  })

  const daysInMonth = (year: string, month: string) =>
    new Date(Number(year), Number(month), 0).getDate()

  const updateDob = (part: "day" | "month" | "year", value: string) => {
    const next = { ...dob, [part]: value }
    if (next.year && next.month) {
      const max = daysInMonth(next.year, next.month)
      if (next.day && Number(next.day) > max) next.day = String(max).padStart(2, "0")
    }
    setDob(next)

    const composed = next.year && next.month && next.day
      ? `${next.year}-${next.month}-${next.day}`
      : ""
    setDateOfBirth(composed)
    if (composed) {
      setDobError(isAtLeast18(composed) ? "" : t("errors.dobUnder18"))
    } else {
      setDobError("")
    }
  }

  const currentYear = new Date().getFullYear()
  const dobYears = Array.from({ length: currentYear - 18 - (currentYear - 100) + 1 }, (_, i) => currentYear - 18 - i)
  const dobMonths = Array.from({ length: 12 }, (_, i) => i + 1)
  const dobDays = Array.from(
    { length: dob.year && dob.month ? daysInMonth(dob.year, dob.month) : 31 },
    (_, i) => i + 1,
  )

  // complete-profile path: user is already authenticated
  const isCompleteProfile = !!verifiedUser?.id

  const handleEmailBlur = () => {
    if (email.trim() && !isValidEmail(email.trim())) {
      setEmailError(t("errors.invalidEmail"))
    } else {
      setEmailError("")
    }
  }

  const handleEmailInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    handleEmailChange(e)
    if (emailError && isValidEmail(e.target.value.trim())) setEmailError("")
  }

  const handleSignUp = async () => {
    if (!firstName.trim()) { return }
    if (email.trim() && !isValidEmail(email.trim())) {
      setEmailError(t("errors.invalidEmail"))
      return
    }
    if (!dateOfBirth) {
      setDobError(t("errors.dobRequired"))
      return
    }
    if (!isAtLeast18(dateOfBirth)) {
      setDobError(t("errors.dobUnder18"))
      return
    }
    if (!phoneNumber || phoneNumber.replace(/\D/g, "").length < 9) { return }
    if (!termsAccepted) { return }

    // Check if this phone number already has an account
    let cleaned = phoneNumber.replace(/^\+\d{1,4}/, "").replace(/\D/g, "")
    if (cleaned.startsWith("250")) cleaned = cleaned.substring(3)
    if (cleaned.length === 10 && cleaned.startsWith("0")) cleaned = cleaned.substring(1)
    const formatted = `250${cleaned}`

    setPhoneError("")
    setChecking(true)
    try {
      const res = await api.get(`/auth/check-user/${formatted}`)
      const { exists } = res.data?.data || res.data
      if (exists) {
        setPhoneError("exists")
        setChecking(false)
        return
      }
    } catch (err) {
      // A transient check-user failure (network, 5xx, rate-limit) must NOT block
      // signup — requesting an OTP with purpose "signup" is the authoritative
      // "already registered" gate and rejects a duplicate anyway. Only a
      // definite exists:true response (handled above) stops the flow here.
      console.warn("check-user unavailable, proceeding to OTP:", err)
    } finally {
      setChecking(false)
    }

    const sent = await handleSendOtp("signup")
    if (sent) setOtpSent(true)
  }

  // Auto-focus hidden OTP input once it mounts
  useEffect(() => {
    if (otpSent) {
      setTimeout(() => inputsRef.current[0]?.focus(), 350)
    }
  }, [otpSent, inputsRef])

  const signUpDisabled = isLoading || !firstName.trim() || !termsAccepted ||
    !dateOfBirth || phoneNumber.replace(/\D/g, "").length < 9

  // ── Complete-profile variant (already authenticated, just needs name/email) ──
  if (isCompleteProfile) {
    return (
      <div className="h-full w-full overflow-y-auto overflow-x-hidden overscroll-x-none">
        <div className="mx-auto w-full max-w-md min-w-0 px-4 sm:px-6 pt-6 pb-32 space-y-4">
          <div className="text-center mb-6">
            <h2 className="font-bold text-2xl sm:text-3xl text-ink mb-2">{t("completeTitle")}</h2>
            <p className="text-sm text-gray-500">{t("completeSubtitle")}</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              {t("firstName")} <span className="text-red-500">*</span>
            </label>
            <Input
              type="text"
              placeholder={t("firstNamePlaceholder")}
              value={firstName}
              onChange={handleFirstNameChange}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand focus:border-brand"
              autoFocus
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              {t("lastName")} <span className="text-gray-400 font-normal">{t("optional")}</span>
            </label>
            <Input
              type="text"
              placeholder={t("lastNamePlaceholder")}
              value={lastName}
              onChange={handleLastNameChange}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand focus:border-brand"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              {t("email")} <span className="text-gray-400 font-normal">{t("optional")}</span>
            </label>
            <Input
              type="email"
              placeholder="your.email@example.com"
              value={email}
              onChange={handleEmailInput}
              onBlur={handleEmailBlur}
              className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-brand focus:border-brand ${emailError ? "border-red-400" : "border-gray-300"}`}
            />
            {emailError && <p className="text-xs text-red-500 mt-1">{emailError}</p>}
          </div>

          <div className="space-y-3 pt-2">
            <button
              type="button"
              onClick={handleSaveBasicInfo}
              disabled={isLoading || !firstName.trim()}
              className="w-full bg-brand-strong text-white py-4 sm:py-5 rounded-[100px] font-bold disabled:opacity-50 disabled:cursor-not-allowed hover:bg-brand transition-colors"
            >
              {isLoading ? t("saving") : t("save")}
            </button>
          </div>
        </div>
      </div>
    )
  }

  // ── New-user signup variant ──
  return (
    <div className="h-full w-full overflow-y-auto overflow-x-hidden overscroll-x-none">
      <div className="mx-auto w-full max-w-md min-w-0 px-4 sm:px-6 pt-4 pb-32 space-y-4">
        <div className="text-center mb-4">
          <h2 className="font-bold text-2xl sm:text-3xl text-ink mb-2">{t("title")}</h2>
          <p className="text-sm text-gray-500">{t("subtitle")}</p>
        </div>

        {/* First name */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">
            {t("firstName")} <span className="text-red-500">*</span>
          </label>
          <Input
            type="text"
            name="given-name"
            autoComplete="given-name"
            placeholder={t("firstNamePlaceholder")}
            value={firstName}
            onChange={handleFirstNameChange}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand focus:border-brand"
            disabled={otpSent}
            autoFocus
          />
        </div>

        {/* Last name */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">
            {t("lastName")} <span className="text-gray-400 font-normal">{t("optional")}</span>
          </label>
          <Input
            type="text"
            name="family-name"
            autoComplete="family-name"
            placeholder={t("lastNamePlaceholder")}
            value={lastName}
            onChange={handleLastNameChange}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand focus:border-brand"
            disabled={otpSent}
          />
        </div>

        {/* Public name: appears once a last name is entered */}
        {lastName.trim() !== "" && (
          <PublicNameCard firstName={firstName} lastName={lastName} checked={publicFullName} onChange={setPublicFullName} disabled={otpSent} />
        )}

        {/* Email */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">
            {t("email")} <span className="text-gray-400 font-normal">{t("optional")}</span>
          </label>
          <Input
            type="email"
            name="email"
            autoComplete="email"
            placeholder="your.email@example.com"
            value={email}
            onChange={handleEmailInput}
            onBlur={handleEmailBlur}
            className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-brand focus:border-brand ${emailError || emailTaken.trim() ? "border-red-400" : "border-gray-300"}`}
            disabled={otpSent && !emailTaken}
          />
          {emailError || emailTaken.trim()
            ? <p role="alert" className="text-xs text-red-500 mt-1">{emailError || emailTaken}</p>
            : <p className="text-xs text-gray-400 mt-1">{t("emailHint")}</p>
          }
        </div>

        {/* Date of birth */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">
            {t("dob")} <span className="text-red-500">*</span>
          </label>
          <div className="flex gap-2">
            <Select value={dob.day} onValueChange={(v) => updateDob("day", v)} disabled={otpSent}>
              <SelectTrigger
                className={`h-14 flex-1 rounded-lg border px-4 text-[16px] ${dobError ? "border-red-400" : "border-gray-300"}`}
              >
                <SelectValue placeholder={t("dobDay")} />
              </SelectTrigger>
              <SelectContent>
                {dobDays.map((d) => (
                  <SelectItem key={d} value={String(d).padStart(2, "0")}>
                    {d}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={dob.month} onValueChange={(v) => updateDob("month", v)} disabled={otpSent}>
              <SelectTrigger
                className={`h-14 flex-[1.3] rounded-lg border px-4 text-[16px] ${dobError ? "border-red-400" : "border-gray-300"}`}
              >
                <SelectValue placeholder={t("dobMonth")} />
              </SelectTrigger>
              <SelectContent>
                {dobMonths.map((m) => (
                  <SelectItem key={m} value={String(m).padStart(2, "0")}>
                    {t(`months.${m}`)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={dob.year} onValueChange={(v) => updateDob("year", v)} disabled={otpSent}>
              <SelectTrigger
                className={`h-14 flex-1 rounded-lg border px-4 text-[16px] ${dobError ? "border-red-400" : "border-gray-300"}`}
              >
                <SelectValue placeholder={t("dobYear")} />
              </SelectTrigger>
              <SelectContent>
                {dobYears.map((y) => (
                  <SelectItem key={y} value={String(y)}>
                    {y}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          {dobError
            ? <p className="text-xs text-red-500 mt-1">{dobError}</p>
            : <p className="text-xs text-gray-400 mt-1">{t("dobHint")}</p>
          }
        </div>

        {/* Phone */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">
            {t("phone")} <span className="text-red-500">*</span>
          </label>
          <div className={`flex min-w-0 items-center border rounded-xl overflow-hidden w-full transition-all ${
            phoneError ? "border-red-400" :
            otpSent ? "border-gray-200 opacity-60" :
            "border-gray-300 focus-within:border-brand focus-within:ring-2 focus-within:ring-brand/20"
          }`}>
            <div className="flex items-center gap-2 pl-3 pr-4 py-3 sm:py-4 border-r border-gray-300 shrink-0">
              <Image height={40} width={40} src="https://flagcdn.com/w40/rw.png" alt="Rwanda" className="w-6 h-4 object-cover rounded-sm" />
              <span className="text-gray-700 font-semibold text-sm">+250</span>
            </div>
            <input
              type="tel"
              name="phone"
              autoComplete="tel-national"
              inputMode="numeric"
              placeholder={t("phonePlaceholder")}
              value={phoneNumber}
              onChange={(e) => { setPhoneError(""); handlePhoneChange(e.target.value) }}
              className="min-w-0 px-4 py-3 sm:py-4 w-full text-gray-900 font-semibold placeholder:text-gray-400 placeholder:font-normal border-none focus:outline-none focus:ring-0 shadow-none bg-transparent"
              maxLength={10}
              disabled={otpSent}
            />
          </div>
          {phoneError === "exists" ? (
            <p className="text-xs text-red-500 mt-1.5">
              {t("phoneExists")}{" "}
              <Link href="/onboarding?step=login" className="text-brand font-semibold underline underline-offset-2">
                {t("logInInstead")}
              </Link>
            </p>
          ) : phoneError ? (
            <p className="text-xs text-red-500 mt-1.5">{phoneError}</p>
          ) : null}
        </div>

        {/* T&C */}
        <label className="flex items-start gap-3 cursor-pointer select-none">
          <div className="relative mt-0.5 shrink-0">
            <input
              type="checkbox"
              checked={termsAccepted}
              onChange={(e) => setTermsAccepted(e.target.checked)}
              className="sr-only"
              disabled={otpSent}
            />
            <div className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-all ${termsAccepted ? "bg-brand border-brand" : "bg-white border-gray-300"}`}>
              {termsAccepted && (
                <svg className="w-3 h-3 text-white" viewBox="0 0 12 12" fill="none">
                  <path d="M2 6l3 3 5-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              )}
            </div>
          </div>
          <span className="text-sm text-gray-500 leading-relaxed">
            {t.rich("agree", {
              terms: (chunks) => (
                <Link href="/terms" className="text-brand underline underline-offset-2" onClick={(e) => { e.stopPropagation(); sessionStorage.setItem("_onb_terms_nav", "1") }}>{chunks}</Link>
              ),
              privacy: (chunks) => (
                <Link href="/privacy" className="text-brand underline underline-offset-2" onClick={(e) => { e.stopPropagation(); sessionStorage.setItem("_onb_terms_nav", "1") }}>{chunks}</Link>
              ),
            })}
          </span>
        </label>

        {/* Inline OTP — slides in after Sign Up */}
        <AnimatePresence>
          {otpSent && !emailTaken && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3, ease: "easeInOut" }}
              className="overflow-hidden"
            >
              <div className="pt-4 border-t border-gray-100 space-y-4">
                <p className="text-sm text-gray-600 text-center">
                  {t.rich("otpSentTo", {
                    phone: phoneNumber,
                    b: (chunks) => <span className="font-semibold text-gray-900">{chunks}</span>,
                  })}
                </p>

                {/* Hidden input that captures typing, visual boxes overlaid */}
                <div
                  className="relative flex w-full gap-1.5 sm:gap-2 justify-center"
                  onClick={() => inputsRef.current[0]?.focus()}
                >
                  <input
                    ref={(el) => { inputsRef.current[0] = el }}
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    autoComplete="one-time-code"
                    maxLength={OTP_LENGTH}
                    value={code.join("")}
                    onChange={(e) => {
                      const val = e.target.value.replace(/\D/g, "").slice(0, OTP_LENGTH)
                      const next = Array(OTP_LENGTH).fill("")
                      for (let i = 0; i < val.length; i++) next[i] = val[i]
                      setCode(next)
                      if (val.length === OTP_LENGTH) handleVerifyOtp(val)
                    }}
                    onFocus={(e) => e.target.scrollIntoView({ behavior: "smooth", block: "center" })}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                    style={{ fontSize: "16px" }}
                    aria-label={t("otpAriaLabel")}
                  />
                  {Array.from({ length: OTP_LENGTH }).map((_, i) => {
                    const isFilled = !!code[i]
                    const isActive = i === code.findIndex((d) => !d) || (i === OTP_LENGTH - 1 && code.every((d) => d))
                    return (
                      <div
                        key={i}
                        className={`h-12 min-w-0 flex-1 max-w-11 flex items-center justify-center text-xl font-bold border-2 rounded-xl transition-all ${
                          isActive ? "border-brand ring-2 ring-brand/20" : isFilled ? "border-brand/50" : "border-gray-200"
                        }`}
                      >
                        {code[i] || ""}
                      </div>
                    )
                  })}
                </div>

                {/* Expiry countdown */}
                {otpSecondsLeft > 0 && (
                  <p className={`text-center text-xs ${otpSecondsLeft <= 60 ? "text-red-500 font-semibold" : "text-gray-400"}`}>
                    {otpSecondsLeft <= 60
                      ? t("codeExpiresIn", { seconds: otpSecondsLeft })
                      : t("codeValidFor", { minutes: Math.ceil(otpSecondsLeft / 60) })}
                  </p>
                )}
                {otpSecondsLeft === 0 && (
                  <p className="text-center text-xs text-red-500 font-semibold">{t("codeExpired")}</p>
                )}

                {/* Resend tip */}
                <p className="text-center text-[11px] text-gray-400">{t("useLatestCode")}</p>

                <div className="text-center">
                  {resendCooldown > 0 ? (
                    <p className="text-sm text-gray-400">{t("resendIn", { seconds: resendCooldown })}</p>
                  ) : (
                    <button type="button" onClick={handleResendOtp} className="text-sm text-brand font-medium underline underline-offset-2">
                      {t("resend")}
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Action buttons */}
        <div className="space-y-3 pt-2">
          {!otpSent ? (
            <button
              type="button"
              onClick={handleSignUp}
              disabled={signUpDisabled || checking}
              className="w-full bg-brand-strong text-white py-4 sm:py-5 rounded-[100px] font-bold disabled:opacity-50 disabled:cursor-not-allowed hover:bg-brand transition-colors"
            >
              {checking ? t("checking") : isLoading ? t("pleaseWait") : t("signUp")}
            </button>
          ) : emailTaken ? (
            <button
              type="button"
              onClick={retryCreateAccount}
              className="w-full bg-brand-strong text-white py-4 sm:py-5 rounded-[100px] font-bold hover:bg-brand transition-colors"
            >
              {t("signUp")}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                const otp = code.join("")
                if (otp.length === OTP_LENGTH) handleVerifyOtp(otp)
              }}
              disabled={isLoading || code.join("").length < OTP_LENGTH}
              className="w-full bg-brand-strong text-white py-4 sm:py-5 rounded-[100px] font-bold disabled:opacity-50 disabled:cursor-not-allowed hover:bg-brand transition-colors"
            >
              {isLoading ? t("verifying") : t("verifyCreate")}
            </button>
          )}
          {!emailTaken && <button
            type="button"
            onClick={() => { if (otpSent) { setOtpSent(false); setCode(Array(OTP_LENGTH).fill("")) } else { handleBack() } }}
            className="w-full bg-white text-brand-strong border-2 border-brand-strong py-4 sm:py-5 rounded-[100px] font-bold hover:bg-gray-50 transition-colors"
          >
            {otpSent ? t("changeDetails") : t("back")}
          </button>}
          <GuestContactLine className="pt-1" />
        </div>
      </div>
    </div>
  )
}
