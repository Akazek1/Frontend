"use client"

import { useEffect, useState } from "react"
import { usePathname } from "next/navigation"
import { useTranslations } from "next-intl"
import { useDispatch, useSelector } from "react-redux"
import toast from "react-hot-toast"
import Link from "next/link"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import api from "@/lib/axios"
import { PUBLIC_NAME_CONSENT_VERSION } from "@/lib/privacy-utils"
import { updateUser } from "@/store/slices/auth-slice"
import type { RootState } from "@/store"

/**
 * One-time question for users who have not yet answered the public-name rule
 * (existing accounts). Shown until they pick an option; neither choice is
 * pre-selected, and closing the dialog is not possible without answering.
 */
export function PublicNameConsentPrompt() {
  const t = useTranslations("publicNamePrompt")
  const dispatch = useDispatch()
  const pathname = usePathname()
  const isAuthenticated = useSelector((state: RootState) => state.auth.isAuthenticated)
  const [open, setOpen] = useState(false)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!isAuthenticated) {
      setOpen(false)
      return
    }
    let cancelled = false
    // Read the server's answer state directly, so a stale client user object
    // can't make the prompt reappear after the user has answered.
    api
      .get("/users/profile", { withCredentials: true })
      .then((res) => {
        if (cancelled) return
        const profile = (res.data as any)?.data || res.data
        // A business name is always public, so there is nothing to ask. And only
        // ask when the API knows the setting: the prompt can't be closed without
        // saving, so against an older API it would lock people out.
        if (!profile || profile.accountType === "COMPANY" || !("publicNameConsentVersion" in profile)) return
        if (profile.publicNameConsentVersion !== PUBLIC_NAME_CONSENT_VERSION) setOpen(true)
      })
      .catch(() => {
        // Network failure: don't block the app. The prompt tries again next load.
      })
    return () => {
      cancelled = true
    }
  }, [isAuthenticated])

  const answer = async (publicFullName: boolean) => {
    setSaving(true)
    try {
      await api.patch("/users/profile", { publicFullName }, { withCredentials: true })
      dispatch(updateUser({ publicFullName, publicNameConsentVersion: PUBLIC_NAME_CONSENT_VERSION }))
      setOpen(false)
    } catch {
      toast.error(t("saveError"))
    } finally {
      setSaving(false)
    }
  }

  return (
    // Hidden on the policy page, so its own link can actually be read.
    <Dialog open={open && pathname !== "/privacy"} onOpenChange={() => { /* must answer */ }}>
      {/* An answer is required, so the built-in X (which could do nothing) is hidden. */}
      <DialogContent className="max-w-sm [&>button]:hidden">
        <DialogHeader>
          <DialogTitle>{t("title")}</DialogTitle>
          <DialogDescription>
            {t("body")}{" "}
            <Link href="/privacy" className="underline">{t("privacyLink")}</Link>
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="flex flex-col gap-2 sm:flex-col">
          <button
            type="button"
            disabled={saving}
            onClick={() => answer(true)}
            className="w-full rounded-xl border border-brand bg-brand px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-60"
          >
            {t("showFull")}
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => answer(false)}
            className="w-full rounded-xl border border-gray-300 bg-white px-4 py-2.5 text-sm font-semibold text-ink disabled:opacity-60"
          >
            {t("keepPrivate")}
          </button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default PublicNameConsentPrompt
