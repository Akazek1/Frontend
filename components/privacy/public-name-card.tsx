"use client"

import { useTranslations } from "next-intl"
import { Switch } from "@/components/ui/switch"
import { publicDisplayName } from "@/lib/privacy-utils"

interface PublicNameCardProps {
  firstName: string
  lastName: string
  checked: boolean
  onChange: (checked: boolean) => void
  disabled?: boolean
}

/**
 * One switch controlling whether the last name is shown publicly, with a live
 * preview of what other people will see. Used on registration and in settings.
 */
export function PublicNameCard({ firstName, lastName, checked, onChange, disabled }: PublicNameCardProps) {
  const t = useTranslations("publicNamePrompt")
  const preview = firstName.trim() ? publicDisplayName({ firstName, lastName, publicFullName: checked }) : "\u2014"

  return (
    <div className="rounded-lg border border-gray-300 bg-white p-4">
      <p className="text-sm font-medium text-gray-700">{t("cardTitle")}</p>
      <div className="mt-3 flex items-center justify-between gap-3">
        <span className="text-sm text-gray-700">{t("toggleLabel")}</span>
        <Switch checked={checked} disabled={disabled} onCheckedChange={onChange} />
      </div>
      <p className="mt-2 text-base font-semibold text-ink">{preview}</p>
    </div>
  )
}

export default PublicNameCard
