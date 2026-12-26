"use client"

import { useState } from "react"
import { useSelector } from "react-redux"
import toast from "react-hot-toast"
import { useTranslations } from "next-intl"
import { Loader2, MessageSquareReply } from "lucide-react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import type { Review } from "@/hooks/useReviews"
import type { RootState } from "@/store"
import { publicDisplayName } from "@/lib/privacy-utils"

interface ReviewCardProps {
  review: Review
  showActions?: boolean
  onEdit?: (review: Review) => void
  onDelete?: (review: Review) => void
  onReply?: (reviewId: string, reply: string) => Promise<boolean>
}

export function ReviewCard({ review, showActions = false, onEdit, onDelete, onReply }: ReviewCardProps) {
  const t = useTranslations("reviewCard")
  const currentUserId = useSelector((state: RootState) => state.auth.user?.id)
  const [replyOpen, setReplyOpen] = useState(false)
  const [reply, setReply] = useState("")
  const [submitting, setSubmitting] = useState(false)

  const author = review.user || review.author || {
    id: "",
    firstName: t("anonymousFirstName"),
    lastName: t("anonymousLastName"),
    profilePicture: "",
  }
  const canReply = !!onReply && !!currentUserId && review.target?.id === currentUserId && !review.reply

  // Direction-aware label: when the reviewed person (target) is the worker, this
  // is an employer rating a worker ("hire"); when the target is the employer,
  // it's a worker rating an employer ("work with"). Default to "hire" (the
  // common service-page case) when booking roles aren't present.
  const targetIsEmployer =
    !!review.booking?.employerId && review.target?.id === review.booking.employerId
  const rehireBadge =
    review.wouldRehire === "YES"
      ? { emoji: "😊", label: targetIsEmployer ? t("wouldWorkWithAgain") : t("wouldHireAgain"), className: "bg-green-50 text-green-700" }
      : review.wouldRehire === "MAYBE"
        ? { emoji: "😐", label: targetIsEmployer ? t("mightWorkWithAgain") : t("mightHireAgain"), className: "bg-amber-50 text-amber-700" }
        : review.wouldRehire === "NO"
          ? { emoji: "😞", label: targetIsEmployer ? t("wouldNotWorkWithAgain") : t("wouldNotHireAgain"), className: "bg-red-50 text-red-600" }
          : null

  const handleReply = async () => {
    const text = reply.trim()
    if (!text) {
      toast.error(t("replyEmpty"))
      return
    }

    setSubmitting(true)
    const ok = await onReply?.(review.id, text)
    setSubmitting(false)

    if (ok) {
      toast.success(t("replyPosted"))
      setReply("")
      setReplyOpen(false)
    } else {
      toast.error(t("replyFailed"))
    }
  }

  return (
    <div className="flex flex-col gap-3 border-b pb-4 last:border-b-0">
      <div className="flex items-start justify-between">
        <div className="flex items-start gap-2">
          <Avatar className="w-10 h-10">
            <AvatarImage src={author.profilePicture} />
            <AvatarFallback>{author.firstName.charAt(0)}</AvatarFallback>
          </Avatar>
          <div>
            <div className="flex flex-col gap-1">
              <p className="font-semibold text-sm">
                {publicDisplayName(author)}
              </p>
              {rehireBadge && (
                <span className={`inline-flex w-fit items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold ${rehireBadge.className}`}>
                  <span aria-hidden>{rehireBadge.emoji}</span>
                  {rehireBadge.label}
                </span>
              )}
            </div>
          </div>
        </div>
        {showActions && (onEdit || onDelete) && (
          <div className="flex gap-2">
            {onEdit && (
              <button
                onClick={() => onEdit(review)}
                className="text-brand hover:text-brand/80 p-1"
                aria-label={t("editReview")}
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                  />
                </svg>
              </button>
            )}
            {onDelete && (
              <button
                onClick={() => onDelete(review)}
                className="text-red-500 hover:text-red-600 p-1"
                aria-label={t("deleteReview")}
              >
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z" />
                </svg>
              </button>
            )}
          </div>
        )}
      </div>
      {review.comment && (
        <p className="text-[13px] leading-[120%] text-ink-muted font-semibold">{review.comment}</p>
      )}
      {review.booking?.updatedAt && (
        <p className="text-xs text-gray-400">
          {t("postedOn", { date: new Date(review.booking.updatedAt).toLocaleDateString() })}
        </p>
      )}
      {review.reply && (
        <div className="ml-4 rounded-lg border border-gray-100 bg-gray-50 px-3 py-2">
          <p className="text-[11px] font-bold text-ink">{t("responseFrom", { name: review.target?.firstName || t("providerFallback") })}</p>
          <p className="mt-1 text-[13px] leading-[140%] text-ink-muted">{review.reply}</p>
          {review.repliedAt && (
            <p className="mt-1 text-[11px] text-gray-400">
              {t("repliedOn", { date: new Date(review.repliedAt).toLocaleDateString() })}
            </p>
          )}
        </div>
      )}
      {canReply && !replyOpen && (
        <button
          type="button"
          onClick={() => setReplyOpen(true)}
          className="inline-flex w-fit items-center gap-1.5 text-[12px] font-bold text-brand"
        >
          <MessageSquareReply className="h-3.5 w-3.5" />
          {t("replyToReview")}
        </button>
      )}
      {canReply && replyOpen && (
        <div className="space-y-2 rounded-lg border border-gray-100 bg-gray-50 p-3">
          <textarea
            value={reply}
            onChange={(event) => setReply(event.target.value)}
            maxLength={1000}
            rows={3}
            placeholder={t("replyPlaceholder")}
            className="w-full resize-none rounded-lg border border-gray-200 bg-white px-3 py-2 text-[13px] outline-none focus:border-brand"
          />
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => {
                setReply("")
                setReplyOpen(false)
              }}
              className="px-3 py-1.5 text-[12px] font-semibold text-gray-500"
            >
              {t("cancel")}
            </button>
            <button
              type="button"
              onClick={handleReply}
              disabled={submitting || !reply.trim()}
              className="inline-flex items-center gap-1.5 rounded-full bg-brand px-3 py-1.5 text-[12px] font-bold text-white disabled:opacity-50"
            >
              {submitting && <Loader2 className="h-3 w-3 animate-spin" />}
              {t("postReply")}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
