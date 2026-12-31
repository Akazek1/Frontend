"use client"

import React, { createContext, useContext, useState, useCallback, useRef, useEffect, ReactNode } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { useLocale, useTranslations } from "next-intl"
import { useAuth } from "@/hooks/useAuth"
import { safeRedirectPath } from "@/lib/safe-redirect"
import { useDispatch, useStore } from "react-redux"
import { AppDispatch, RootState } from "@/store"
import { updateUser, setSession, setPinSetupInProgress } from "@/store/slices/auth-slice"
import api from "@/lib/axios"
import { getSignupToken } from "@/lib/auth-utils"
import { track } from "@/lib/analytics"
import { toast } from "react-hot-toast"
import { finishSignOut } from "@/services/auth-service"
import type { AuthResponse, UserRole, OnboardingRole } from "@/services/auth-service"
import { TERMS_GATE_EVENT } from "@/context/terms-gate-context"

const OTP_LENGTH = 6

// Persisted across a Terms/Privacy detour so the "Create your account" form
// (step 1) keeps the user's input when they navigate away and hit Back.
const SIGNUP_PROGRESS_KEY = "onboarding_signup_progress"

interface SignupProgress {
  step: number
  firstName: string
  lastName: string
  email: string
  dateOfBirth: string
  phoneNumber: string
  termsAccepted: boolean
  selectedRoles: OnboardingRole[]
}

export function loadSignupProgress(): SignupProgress | null {
  if (typeof window === "undefined") return null
  try {
    const raw = sessionStorage.getItem(SIGNUP_PROGRESS_KEY)
    return raw ? (JSON.parse(raw) as SignupProgress) : null
  } catch {
    return null
  }
}

export function clearSignupProgress() {
  if (typeof window === "undefined") return
  try { sessionStorage.removeItem(SIGNUP_PROGRESS_KEY) } catch { /* ignore */ }
}

type UserData = AuthResponse["data"]["user"] | null
interface DocumentData {
  id: string
  url: string
  type: string
  [key: string]: unknown
}

// Step layout:
// 0 = RoleSelection
// 1 = SignupForm (name + DOB + email + phone + T&C, with inline OTP)
// 2 = LoginForm (returning users)
// 3 = ProfilePictureStep (workers only — comes first, account already created)
// 4 = DocumentUploadStep / ID (workers only — no Back, account already created)
// 5 = ServiceCategorySelector (workers only)
// 6 = AllSetStep (workers only — offer to add their first service)
// 8 = SetPinStep (all new accounts — set a login PIN right after signup)

interface OnboardingContextType {
  currentStep: number
  setCurrentStep: (step: number) => void
  showSplash: boolean
  setShowSplash: (show: boolean) => void

  phoneNumber: string
  setPhoneNumber: (phone: string) => void
  code: string[]
  setCode: (code: string[]) => void
  activeInputIndex: number
  setActiveInputIndex: (index: number) => void

  firstName: string
  setFirstName: (name: string) => void
  lastName: string
  setLastName: (name: string) => void
  email: string
  setEmail: (email: string) => void
  dateOfBirth: string
  setDateOfBirth: (dob: string) => void
  selectedRoles: OnboardingRole[]
  setSelectedRoles: (roles: OnboardingRole[]) => void
  selectedCategories: string[]
  setSelectedCategories: (categories: string[]) => void

  termsAccepted: boolean
  setTermsAccepted: (v: boolean) => void
  publicFullName: boolean
  setPublicFullName: (v: boolean) => void

  verifiedUser: UserData
  setVerifiedUser: (user: UserData) => void
  uploadedDocument: DocumentData | null
  setUploadedDocument: (doc: DocumentData | null) => void

  isReturningUser: boolean
  setIsReturningUser: (returning: boolean) => void
  isLoading: boolean
  resendCooldown: number
  /** Seconds until the current OTP expires (counts down from 600). 0 = expired. */
  otpSecondsLeft: number

  handleSendOtp: (purpose?: "login" | "signup") => Promise<boolean>
  handleVerifyOtp: (otpCode: string) => Promise<void>
  emailTaken: string
  retryCreateAccount: () => Promise<void>
  handleLoginWithPin: (pin: string) => Promise<{ ok: boolean; message?: string }>
  setCheckedPin: (info: { hasPin: boolean; pinIsTemporary: boolean } | null) => void
  // "Forgot PIN?": the next successful OTP login must end on the set-PIN step.
  requestPinReset: (requested: boolean) => void
  handleSubmitPin: (pin: string) => Promise<void>
  handleAcceptPin: () => Promise<void>
  handleSaveBasicInfo: () => Promise<void>
  handleDocumentUpload: (document: DocumentData) => Promise<void>
  handleNext: () => Promise<void>
  handleBack: () => void
  handleResendOtp: () => Promise<void>

  inputsRef: React.MutableRefObject<Array<HTMLInputElement | null>>
  firstNameInputRef: React.MutableRefObject<HTMLInputElement | null>
  lastNameInputRef: React.MutableRefObject<HTMLInputElement | null>
  emailInputRef: React.MutableRefObject<HTMLInputElement | null>

  handleFirstNameChange: (e: React.ChangeEvent<HTMLInputElement>) => void
  handleLastNameChange: (e: React.ChangeEvent<HTMLInputElement>) => void
  handleEmailChange: (e: React.ChangeEvent<HTMLInputElement>) => void
  handleOtpChange: (value: string, index: number) => void
  handleOtpKeyDown: (e: React.KeyboardEvent, index: number) => void
  handleOtpPaste: (e: React.ClipboardEvent) => void
  handlePhoneChange: (value: string) => void
  handleOtpInputFocus: (index: number) => void
}

const OnboardingContext = createContext<OnboardingContextType | undefined>(undefined)

const isValidEmail = (v: string) => /\S+@\S+\.\S+/.test(v)

export function OnboardingProvider({ children }: { children: ReactNode }) {
  const [showSplash, setShowSplash] = useState(true)
  const [currentStep, setCurrentStep] = useState(-1)
  // After a new account is created we route to the "set PIN" step (8), holding
  // the roles + real session token so we can finish role-specific onboarding
  // and authenticate the set-pin call once the PIN (or skip) is chosen.
  const [postSignup, setPostSignup] = useState<{ roles: OnboardingRole[]; token: string } | null>(null)
  // Set by LoginForm from the check-user response, so post-login routing knows
  // whether to prompt for a PIN (no PIN yet) or to review an admin-assigned one.
  const [checkedPin, setCheckedPin] = useState<{ hasPin: boolean; pinIsTemporary: boolean } | null>(null)
  // 'signup' = the PIN step follows a fresh signup (resume role onboarding after).
  // 'postLogin' = an existing user was prompted after login (just go home after).
  const [pinPromptMode, setPinPromptMode] = useState<"signup" | "postLogin">("signup")
  // A ref, not state: read inside handleVerifyOtp right after being set.
  const pinResetRequestedRef = useRef(false)
  const requestPinReset = useCallback((requested: boolean) => {
    pinResetRequestedRef.current = requested
  }, [])

  // The terms sheet reloads the page after acceptance unless something claims
  // the event. On a PIN step a reload would lose the step, so stay put.
  useEffect(() => {
    if (currentStep !== 8 && currentStep !== 9) return
    const keepStep = (e: Event) => e.preventDefault()
    window.addEventListener("huza:terms-accepted", keepStep)
    return () => window.removeEventListener("huza:terms-accepted", keepStep)
  }, [currentStep])
  const [code, setCode] = useState<string[]>(Array(OTP_LENGTH).fill(""))
  const [phoneNumber, setPhoneNumber] = useState("")
  const [selectedRoles, setSelectedRoles] = useState<OnboardingRole[]>([])
  const [isReturningUser, setIsReturningUser] = useState(false)
  const [firstName, setFirstName] = useState("")
  const [lastName, setLastName] = useState("")
  const [email, setEmail] = useState("")
  // Set when the number is verified but the email belongs to another account.
  // Holds the message to show; " " once the person has started editing.
  const [emailTaken, setEmailTaken] = useState("")
  const [dateOfBirth, setDateOfBirth] = useState("")
  const [termsAccepted, setTermsAccepted] = useState(false)
  const [publicFullName, setPublicFullName] = useState(false)
  const [verifiedUser, setVerifiedUser] = useState<UserData>(null)
  const [uploadedDocument, setUploadedDocument] = useState<DocumentData | null>(null)
  const [selectedCategories, setSelectedCategories] = useState<string[]>([])
  const [activeInputIndex, setActiveInputIndex] = useState(0)
  const [resendCooldown, setResendCooldown] = useState(0)
  const [otpSecondsLeft, setOtpSecondsLeft] = useState(0)

  const router = useRouter()
  const searchParams = useSearchParams()
  const locale = useLocale()
  const dispatch = useDispatch<AppDispatch>()
  const store = useStore<RootState>()
  const tPin = useTranslations("onboarding.setPin")
  const tErr = useTranslations("onboardingMessages")
  const { sendOtp, verifyOtp, isLoading } = useAuth()

  const inputsRef = useRef<Array<HTMLInputElement | null>>(Array(OTP_LENGTH).fill(null))
  const firstNameInputRef = useRef<HTMLInputElement | null>(null)
  const lastNameInputRef = useRef<HTMLInputElement | null>(null)
  const emailInputRef = useRef<HTMLInputElement | null>(null)

  const redirectUrl = safeRedirectPath(searchParams.get("redirect"))

  // Resend cooldown countdown
  useEffect(() => {
    if (resendCooldown <= 0) return
    const id = setTimeout(() => setResendCooldown(prev => Math.max(0, prev - 1)), 1000)
    return () => clearTimeout(id)
  }, [resendCooldown])

  // OTP expiry countdown (10 min = 600 s, matches backend)
  useEffect(() => {
    if (otpSecondsLeft <= 0) return
    const id = setTimeout(() => setOtpSecondsLeft(prev => Math.max(0, prev - 1)), 1000)
    return () => clearTimeout(id)
  }, [otpSecondsLeft])

  // Persist the new-user "Create your account" step so opening Terms/Privacy and
  // returning keeps the form filled. Cleared once the user moves past signup.
  useEffect(() => {
    if (typeof window === "undefined") return
    if (currentStep === 1 && !verifiedUser) {
      try {
        sessionStorage.setItem(SIGNUP_PROGRESS_KEY, JSON.stringify({
          step: currentStep, firstName, lastName, email, dateOfBirth,
          phoneNumber, termsAccepted, selectedRoles,
        }))
      } catch { /* ignore quota/serialization errors */ }
    } else if (currentStep !== -1) {
      clearSignupProgress()
    }
  }, [currentStep, firstName, lastName, email, dateOfBirth, phoneNumber, termsAccepted, selectedRoles, verifiedUser])

  // Form input handlers
  const handleFirstNameChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setFirstName(e.target.value)
  }, [])

  const handleLastNameChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setLastName(e.target.value)
  }, [])

  const handleEmailChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setEmail(e.target.value)
    // The "email already used" message is about the old value.
    setEmailTaken((current) => (current ? " " : current))
  }, [])

  const handlePhoneChange = useCallback((value: string) => {
    setPhoneNumber(value.replace(/\D/g, ""))
  }, [])

  // OTP handlers
  const handleOtpChange = useCallback((value: string, index: number) => {
    const numericValue = value.replace(/[^0-9]/g, "")
    const newCode = [...code]
    newCode[index] = numericValue.slice(-1)
    setCode(newCode)

    if (numericValue && index < OTP_LENGTH - 1 && !newCode[index + 1]) {
      setTimeout(() => {
        setActiveInputIndex(index + 1)
        inputsRef.current[index + 1]?.focus()
      }, 50)
    }

    const fullCode = newCode.join("")
    if (fullCode.length === OTP_LENGTH && newCode.every(v => v.length > 0)) {
      handleVerifyOtp(fullCode)
    }
  }, [code])

  const handleOtpKeyDown = useCallback((e: React.KeyboardEvent, index: number) => {
    if (e.key === "Backspace") {
      e.preventDefault()
      const newCode = [...code]
      if (code[index]) {
        newCode[index] = ""
        setCode(newCode)
        if (index > 0) {
          setActiveInputIndex(index - 1)
          setTimeout(() => { inputsRef.current[index - 1]?.focus() }, 0)
        }
      } else if (index > 0) {
        newCode[index - 1] = ""
        setCode(newCode)
        setActiveInputIndex(index - 1)
        inputsRef.current[index - 1]?.focus()
      }
    } else if (e.key === "ArrowLeft" && index > 0) {
      e.preventDefault()
      setActiveInputIndex(index - 1)
      inputsRef.current[index - 1]?.focus()
    } else if (e.key === "ArrowRight" && index < OTP_LENGTH - 1) {
      e.preventDefault()
      setActiveInputIndex(index + 1)
      inputsRef.current[index + 1]?.focus()
    }
  }, [code])

  const handleOtpPaste = useCallback((e: React.ClipboardEvent) => {
    const pasteData = e.clipboardData.getData("text").slice(0, OTP_LENGTH).split("")
    const newCode = Array(OTP_LENGTH).fill("").map((_, i) => pasteData[i] || "")
    setCode(newCode)
    const nextIndex = Math.min(pasteData.length - 1, OTP_LENGTH - 1)
    setActiveInputIndex(nextIndex)
    inputsRef.current[nextIndex]?.focus()
    if (pasteData.length === OTP_LENGTH) handleVerifyOtp(pasteData.join(""))
    e.preventDefault()
  }, [code])

  const handleOtpInputFocus = useCallback((index: number) => {
    if (activeInputIndex !== index) setActiveInputIndex(index)
  }, [activeInputIndex])

  const handleSendOtp = useCallback(async (purpose?: "login" | "signup"): Promise<boolean> => {
    if (!phoneNumber) {
      toast.error(tErr("enterPhone"))
      return false
    }

    let cleaned = phoneNumber.replace(/^\+\d{1,4}/, "").replace(/\D/g, "")
    if (cleaned.startsWith("250")) cleaned = cleaned.substring(3)
    if (cleaned.length === 10 && cleaned.startsWith("0")) cleaned = cleaned.substring(1)
    if (cleaned.length !== 9) {
      toast.error(tErr("invalidPhone"))
      return false
    }

    const formatted = `250${cleaned}`
    // Store the cleaned number so verifyOtp can format it correctly
    setPhoneNumber(cleaned)

    try {
      const success = await sendOtp({
        phoneNumber: formatted,
        purpose,
        locale,
        // Captured on the signup form; lets an admin follow up with a drop-off
        // who never verified. Ignored by the backend for logins.
        ...(purpose === "signup"
          ? { firstName: firstName?.trim() || undefined, lastName: lastName?.trim() || undefined }
          : {}),
      })
      if (success) {
        setOtpSecondsLeft(600) // 10 min, matches backend expiry
        return true
      }
      // The thunk swallows the error into Redux; read it back so the user sees
      // the server's actual reason (e.g. the resend cooldown) instead of a guess.
      const serverMessage = store.getState().auth.error
      const noServerReply = !serverMessage || serverMessage === "Failed to send OTP"
      if (noServerReply && process.env.NODE_ENV === "development") {
        toast.success("Backend offline — use 111111 to verify (dev mode)")
        return true
      }
      toast.error(noServerReply ? tErr("otpSendFailed") : serverMessage)
      return false
    } catch (error) {
      const err = error as Error & { code?: string; response?: { data?: { message?: string } } }
      const isNetwork = err.code === "ERR_NETWORK" || err.message?.includes("Network Error")
      if (isNetwork && process.env.NODE_ENV === "development") {
        toast.success("Backend offline — use 111111 to verify (dev mode)")
        return true
      }
      toast.error(isNetwork
        ? "Cannot connect to server. Is the backend running on port 3001?"
        : (err.response?.data?.message || "Failed to send OTP")
      )
      return false
    }
  }, [phoneNumber, sendOtp, locale, firstName, lastName, store])

  const handleResendOtp = useCallback(async () => {
    if (resendCooldown > 0) return
    setCode(Array(OTP_LENGTH).fill(""))
    setActiveInputIndex(0)
    setResendCooldown(60)
    setOtpSecondsLeft(600)
    await handleSendOtp()
  }, [resendCooldown, handleSendOtp])

  const redirectHome = useCallback((isNew = false) => {
    clearSignupProgress()
    document.cookie = "profileComplete=true; path=/; max-age=31536000"
    if (redirectUrl) {
      window.location.href = redirectUrl
      return
    }
    if (isNew || !localStorage.getItem("hasSeenTutorial")) {
      localStorage.setItem("hasSeenTutorial", "true")
      window.location.href = "/?tutorial=true"
    } else {
      window.location.href = "/"
    }
  }, [redirectUrl])

  const completeRoleOnboarding = useCallback(async (roles: OnboardingRole[]) => {
    await Promise.all(
      roles.map((role) =>
        api.patch("/users/complete-onboarding", { role }, { withCredentials: true })
      )
    )
  }, [])

  // Creates the account for a number that has just been verified. Separate from
  // the code check so it can be retried without a new code: the code is used up
  // by then, but the signup token is still good.
  const createAccount = useCallback(async () => {
    const roles = selectedRoles.length > 0 ? selectedRoles : ["EMPLOYER" as const]
    // `locale` saves the UI language on the new account, so the support welcome
    // message arrives in it.
    const payload: Record<string, unknown> = { firstName: firstName.trim(), roles, dateOfBirth, termsAccepted, locale, publicFullName }
    if (lastName.trim()) payload.lastName = lastName.trim()
    if (email.trim() && isValidEmail(email.trim())) payload.email = email.trim()

    // The signup token lives under its own key (not the session `token`), so
    // the global axios interceptor won't attach it — pass it explicitly.
    const signupToken = getSignupToken()
    try {
      const res = await api.post("/auth/complete-signup", payload, {
        withCredentials: true,
        headers: signupToken ? { Authorization: `Bearer ${signupToken}` } : undefined,
      })
      const data = res.data?.data || res.data
      const newUser = {
        ...data.user,
        roles,
        employerOnboardingComplete: roles.includes("EMPLOYER") && !roles.includes("WORKER"),
        workerOnboardingComplete: false,
      }
      setEmailTaken("")
      // setSession atomically marks the user as authenticated with the real JWT
      dispatch(setSession({ user: newUser, token: data.token }))
      // Prompt to set a login PIN before role-specific onboarding.
      setPostSignup({ roles, token: data.token as string })
      dispatch(setPinSetupInProgress(true))
      setCurrentStep(8) // SetPinStep
    } catch (error: any) {
      // A used email is the one failure the person can fix right here.
      if (error?.response?.data?.code === "EMAIL_IN_USE") {
        setEmailTaken(error.response.data.message)
        return
      }
      throw error
    }
  }, [selectedRoles, firstName, lastName, email, dateOfBirth, termsAccepted, locale, publicFullName, dispatch])

  const retryCreateAccount = useCallback(async () => {
    try {
      await createAccount()
    } catch (error: any) {
      const raw = error?.response?.data?.message
      toast.error((Array.isArray(raw) ? raw[0] : raw) || tErr("setupFailed"))
    }
  }, [createAccount, tErr])

  const handleVerifyOtp = useCallback(async (otpCode: string) => {
    const cleanPhone = (() => {
      let c = phoneNumber.replace(/^\+\d{1,4}/, "").replace(/\D/g, "")
      if (c.startsWith("250")) c = c.substring(3)
      return c.length === 9 ? `250${c}` : c
    })()

    try {
      const user = await verifyOtp({ phoneNumber: cleanPhone, otp: otpCode })

      if (!user) {
        // Dev mode fallback
        if (process.env.NODE_ENV === "development" && otpCode === "111111") {
          toast.success("OTP verified (dev mode)")
          if (firstName.trim()) {
            setCurrentStep(3)
          } else {
            setCurrentStep(1) // collect name first
          }
          return
        }
        setCode(Array(OTP_LENGTH).fill(""))
        setActiveInputIndex(0)
        setTimeout(() => inputsRef.current[0]?.focus(), 50)
        return
      }

      setVerifiedUser(user)

      if (redirectUrl?.startsWith("/onboarding/organization")) {
        window.location.href = redirectUrl
        return
      }

      if (user.firstName && user.firstName.trim() !== "") {
        const roles = ((user.roles || []) as OnboardingRole[])
        if (roles.includes("WORKER") && !user.workerOnboardingComplete) {
          setCurrentStep(3) // profile picture first
          return
        }
        if (roles.includes("EMPLOYER") && !user.employerOnboardingComplete) {
          await completeRoleOnboarding(["EMPLOYER"])
          dispatch(updateUser({ employerOnboardingComplete: true }))
        }
        // Force the set-PIN step when the account has no PIN, or the user said
        // they forgot it (the OTP just proved the phone; set-pin overwrites the
        // old hash). "Use a code instead" with a known PIN goes straight home.
        const resetRequested = pinResetRequestedRef.current
        pinResetRequestedRef.current = false
        if (!user.hasPin || resetRequested) {
          setPinPromptMode("postLogin")
          dispatch(setPinSetupInProgress(true))
          setCurrentStep(8) // SetPinStep
          return
        }
        redirectHome(false)
        return
      }

      if (firstName.trim()) {
        // New user — we already collected their name at step 1.
        await createAccount()
      } else {
        // Login mode edge case: no name collected → show name step
        setCurrentStep(1)
      }
    } catch (error: any) {
      const isNetwork = error?.code === "ERR_NETWORK" || error?.message?.includes("Network Error")

      if (isNetwork && process.env.NODE_ENV === "development" && otpCode === "111111") {
        toast.success("OTP verified (dev mode)")
        if (firstName.trim()) {
          setCurrentStep(3)
        } else {
          setCurrentStep(1)
        }
        return
      }

      const raw = error?.response?.data?.message
      toast.error((Array.isArray(raw) ? raw[0] : raw) || "Invalid OTP. Please try again.")
      setCode(Array(OTP_LENGTH).fill(""))
      setActiveInputIndex(0)
      setTimeout(() => inputsRef.current[0]?.focus(), 50)
    }
  }, [phoneNumber, verifyOtp, redirectUrl, firstName, createAccount, dispatch, redirectHome, completeRoleOnboarding])

  // After the PIN step: resume the role-specific onboarding that would otherwise
  // have run immediately after signup (workers → profile/ID; employers → home).
  const finishAfterPin = useCallback(async () => {
    // Existing user prompted after login → they're already onboarded, just go home.
    if (pinPromptMode === "postLogin") {
      redirectHome(false)
      return
    }
    const roles = postSignup?.roles ?? (["EMPLOYER"] as OnboardingRole[])
    if (roles.includes("WORKER")) {
      setCurrentStep(3) // profile picture first, then ID
    } else {
      await completeRoleOnboarding(["EMPLOYER"])
      dispatch(updateUser({ employerOnboardingComplete: true }))
      toast.success(tErr("welcomeGetStarted"))
      redirectHome(true)
    }
  }, [pinPromptMode, postSignup, completeRoleOnboarding, redirectHome, dispatch])

  const handleSubmitPin = useCallback(async (pin: string) => {
    try {
      // Authenticate with the real session token minted at signup. (Passed
      // explicitly so it works even before the interceptor picks it up.)
      const token = postSignup?.token
      await api.post(
        "/auth/set-pin",
        { pin },
        token ? { headers: { Authorization: `Bearer ${token}` } } : undefined,
      )
    } catch (e: any) {
      toast.error(e?.response?.data?.message || tPin("couldNotSetPin"))
      return // stay on the PIN step so they can retry
    }
    dispatch(updateUser({ hasPin: true, pinIsTemporary: false }))
    dispatch(setPinSetupInProgress(false))
    await finishAfterPin()
  }, [postSignup, finishAfterPin, dispatch, tPin])

  // Returning-user PIN login (no SMS). On success, establishes the session and
  // routes exactly like an OTP login: incomplete workers resume onboarding,
  // everyone else goes home. Errors (wrong PIN / lockout) surface to the form.
  const handleLoginWithPin = useCallback(async (pin: string): Promise<{ ok: boolean; message?: string }> => {
    let cleaned = phoneNumber.replace(/^\+\d{1,4}/, "").replace(/\D/g, "")
    if (cleaned.startsWith("250")) cleaned = cleaned.substring(3)
    if (cleaned.length === 10 && cleaned.startsWith("0")) cleaned = cleaned.substring(1)
    const formatted = `250${cleaned}`
    try {
      await finishSignOut()
      const res = await api.post("/auth/login-pin", { phoneNumber: formatted, pin })
      const data = res.data?.data || res.data
      const user = data.user
      dispatch(setSession({ user, token: data.token }))
      setVerifiedUser(user)

      const roles = ((user.roles || []) as OnboardingRole[])
      if (roles.includes("WORKER") && !user.workerOnboardingComplete) {
        setCurrentStep(3)
        return { ok: true }
      }
      if (roles.includes("EMPLOYER") && !user.employerOnboardingComplete) {
        await completeRoleOnboarding(["EMPLOYER"])
        dispatch(updateUser({ employerOnboardingComplete: true }))
      }
      // Terms not yet accepted → show the gate immediately before anything else.
      // After the user accepts, a "huza:terms-accepted" event continues this flow.
      if (!user.termsAcceptedAt) {
        const onTermsAccepted = (e: Event) => {
          e.preventDefault() // tell the sheet: we're handling routing, don't reload
          window.removeEventListener("huza:terms-accepted", onTermsAccepted)
          if (checkedPin?.pinIsTemporary) {
            setPinPromptMode("postLogin")
            dispatch(setPinSetupInProgress(true))
            setCurrentStep(9) // ReviewPinStep
          } else {
            redirectHome(false)
          }
        }
        window.addEventListener("huza:terms-accepted", onTermsAccepted)
        window.dispatchEvent(new CustomEvent(TERMS_GATE_EVENT))
        return { ok: true }
      }
      // Logged in with an admin-assigned (temporary) PIN → ask them to keep it
      // or set their own before continuing.
      if (checkedPin?.pinIsTemporary) {
        setPinPromptMode("postLogin")
        dispatch(setPinSetupInProgress(true))
        setCurrentStep(9) // ReviewPinStep
        return { ok: true }
      }
      redirectHome(false)
      return { ok: true }
    } catch (e: any) {
      return { ok: false, message: e?.response?.data?.message || "Login failed. Please try again." }
    }
  }, [phoneNumber, dispatch, redirectHome, completeRoleOnboarding, checkedPin])

  // "Keep" an admin-assigned PIN as-is (clears the temporary flag), then home.
  const handleAcceptPin = useCallback(async () => {
    try {
      await api.post("/auth/accept-pin")
    } catch {
      /* non-fatal — the PIN still works; just proceed */
    }
    dispatch(updateUser({ pinIsTemporary: false }))
    dispatch(setPinSetupInProgress(false))
    redirectHome(false)
  }, [redirectHome, dispatch])

  // Only called when user is already authenticated (login-mode edge case or complete-profile)
  const handleSaveBasicInfo = useCallback(async () => {
    if (!firstName.trim()) {
      toast.error(tErr("enterName"))
      return
    }
    if (email.trim() && !isValidEmail(email.trim())) {
      toast.error(tErr("invalidEmail"))
      return
    }

    const roles = selectedRoles.length > 0 ? selectedRoles : ["EMPLOYER" as const]

    try {
      const updatePayload: Record<string, string> = { firstName: firstName.trim() }
      if (lastName.trim()) updatePayload.lastName = lastName.trim()
      if (email.trim() && isValidEmail(email.trim())) updatePayload.email = email.trim()

      const res = await api.patch("/users/profile", updatePayload, { withCredentials: true })
      const updated = (res.data as any)?.data || res.data

      await api.post("/users/role-selection", { roles }, { withCredentials: true })
      if (roles.includes("EMPLOYER") && !roles.includes("WORKER")) {
        await completeRoleOnboarding(["EMPLOYER"])
      }

      const updatedUser = {
        ...verifiedUser,
        firstName: firstName.trim(),
        lastName: lastName.trim() || updated.lastName || verifiedUser?.lastName,
        username: updated.username || verifiedUser?.username,
        email: email.trim() || verifiedUser?.email || updated.email,
        phoneNumber: verifiedUser?.phoneNumber,
        roles,
        employerOnboardingComplete: roles.includes("EMPLOYER") && !roles.includes("WORKER"),
        workerOnboardingComplete: verifiedUser?.workerOnboardingComplete ?? false,
      }

      dispatch(updateUser(updatedUser))
      localStorage.setItem("user", JSON.stringify(updatedUser))
      track("signup_completed") // funnel: account fully created
      toast.success(tErr("welcome"))
      if (roles.includes("WORKER")) {
        setCurrentStep(3) // profile picture first
      } else {
        redirectHome(false)
      }
    } catch (error) {
      const err = error as Error & { response?: { status?: number; data?: { message?: string | string[] } } }
      if (err.response?.status === 401) {
        toast.error(tErr("sessionExpired"))
        setCurrentStep(2)
        return
      }
      const raw = err.response?.data?.message
      toast.error((Array.isArray(raw) ? raw[0] : raw) || tErr("saveFailed"))
    }
  }, [firstName, lastName, email, selectedRoles, verifiedUser, dispatch, redirectHome, completeRoleOnboarding])

  // After the ID upload (the last required worker step) we finish onboarding
  // right away and send the user to the "Create a service?" prompt (AllSetStep).
  // Listing an actual service is optional and handled by the existing
  // /more/services/new wizard — we no longer collect service categories here.
  const handleDocumentUpload = useCallback(async (doc: DocumentData) => {
    setUploadedDocument(doc)
    try {
      await api.patch("/users/complete-onboarding", { role: "WORKER" }, { withCredentials: true })
      dispatch(updateUser({ workerOnboardingComplete: true }))
      toast.success(tErr("welcomeAllSet"))
      document.cookie = "profileComplete=true; path=/; max-age=31536000"
      localStorage.setItem("hasSeenTutorial", "true")
      setCurrentStep(7) // "Create a service?" prompt (AllSetStep)
    } catch {
      toast.error(tErr("setupFailed"))
    }
  }, [dispatch])

  const handleNext = useCallback(async () => {
    if (currentStep === 0) { // role selection → signup form
      if (selectedRoles.length === 0) {
        toast.error(tErr("selectRole"))
        return
      }
      setCurrentStep(1)
    }
    // Steps 1 and 2 manage their own buttons/OTP inline
  }, [currentStep, selectedRoles])

  const handleBack = useCallback(() => {
    if (currentStep <= 0) return
    // PIN setup and review are mandatory — back button does nothing here.
    if (currentStep === 8 || currentStep === 9) return
    if (currentStep === 3) { // OTP → phone: clear code
      setCode(Array(OTP_LENGTH).fill(""))
      setActiveInputIndex(0)
    }
    // LoginForm (step 2) is only ever entered directly — via the
    // /onboarding?step=login link/deep-link — never by advancing from step 1
    // (SignupForm). A plain `step - 1` therefore always lands back on the
    // registration form, which the person never actually visited. Its real
    // "back" destination is RoleSelection, the screen the login link sits on.
    if (currentStep === 2) {
      setCurrentStep(0)
      return
    }
    setCurrentStep(prev => prev - 1)
  }, [currentStep])

  const value: OnboardingContextType = {
    currentStep,
    setCurrentStep,
    showSplash,
    setShowSplash,
    phoneNumber,
    setPhoneNumber,
    code,
    setCode,
    activeInputIndex,
    setActiveInputIndex,
    firstName,
    setFirstName,
    lastName,
    setLastName,
    email,
    setEmail,
    dateOfBirth,
    setDateOfBirth,
    selectedRoles,
    setSelectedRoles,
    selectedCategories,
    setSelectedCategories,
    termsAccepted,
    setTermsAccepted,
    publicFullName,
    setPublicFullName,
    verifiedUser,
    setVerifiedUser,
    uploadedDocument,
    setUploadedDocument,
    isReturningUser,
    setIsReturningUser,
    isLoading,
    resendCooldown,
    otpSecondsLeft,
    handleSendOtp,
    handleVerifyOtp,
    emailTaken,
    retryCreateAccount,
    handleLoginWithPin,
    setCheckedPin,
    requestPinReset,
    handleSubmitPin,
    handleAcceptPin,
    handleSaveBasicInfo,
    handleDocumentUpload,
    handleNext,
    handleBack,
    handleResendOtp,
    inputsRef,
    firstNameInputRef,
    lastNameInputRef,
    emailInputRef,
    handleFirstNameChange,
    handleLastNameChange,
    handleEmailChange,
    handleOtpChange,
    handleOtpKeyDown,
    handleOtpPaste,
    handlePhoneChange,
    handleOtpInputFocus,
  }

  return (
    <OnboardingContext.Provider value={value}>
      {children}
    </OnboardingContext.Provider>
  )
}

export function useOnboarding() {
  const context = useContext(OnboardingContext)
  if (!context) throw new Error("useOnboarding must be used within OnboardingProvider")
  return context
}
