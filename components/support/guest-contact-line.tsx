"use client";

import { useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { Copy, MessageCircle, Phone } from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "@/hooks/useAuth";
import { useSupportPhone } from "@/hooks/useSupportPhone";
import { formatPhone, whatsappUrl } from "@/lib/support-phone";
import { cn } from "@/lib/utils";

const LONG_PRESS_MS = 500;

/**
 * "Trouble signing in? Call or WhatsApp us on …" — for GUESTS only: it exists
 * to rescue people who cannot get into the app, so signed-in users (who have
 * the in-app support chat) never see it. Tap the number for call / WhatsApp /
 * copy; press and hold to copy straight away. The number is set in the admin
 * panel (Support settings).
 */
export function GuestContactLine({ className }: { className?: string }) {
  const t = useTranslations("guestContact");
  const { isAuthenticated } = useAuth();
  const [open, setOpen] = useState(false);
  const pressTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const longPressed = useRef(false);

  const { phone: supportPhone, isLoading: phoneLoading } = useSupportPhone({ enabled: !isAuthenticated });

  if (isAuthenticated) return null;
  // No number set (or it can't be loaded): show nothing at all.
  if (!supportPhone && !phoneLoading) return null;

  // While the number loads, the line keeps its space so nothing below it jumps.
  // The placeholder is only there for its width; it is never a real number.
  const phone = supportPhone ?? "+250 7__ ___ ___";

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(phone);
      toast.success(t("copied"));
    } catch {
      toast.error(t("copyFailed"));
    }
  };

  const startPress = () => {
    longPressed.current = false;
    pressTimer.current = setTimeout(() => {
      longPressed.current = true;
      void copy();
    }, LONG_PRESS_MS);
  };
  const endPress = () => {
    if (pressTimer.current) clearTimeout(pressTimer.current);
    pressTimer.current = null;
  };

  const actionClass =
    "inline-flex items-center gap-1.5 rounded-full border border-brand/25 bg-white px-3 py-1.5 text-[12px] font-semibold text-brand transition-colors hover:bg-brand/5";

  return (
    <div className={cn("text-center text-[13px] leading-5 text-gray-500", !supportPhone && "invisible", className)}>
      <p>
        {t("prompt")}{" "}
        <button
          type="button"
          aria-expanded={open}
          onPointerDown={startPress}
          onPointerUp={endPress}
          onPointerLeave={endPress}
          onPointerCancel={endPress}
          // The long-press already copied; stop the OS text-selection menu.
          onContextMenu={(e) => e.preventDefault()}
          onClick={() => {
            if (longPressed.current) return;
            setOpen((v) => !v);
          }}
          className="select-none whitespace-nowrap font-bold text-brand underline underline-offset-2 [-webkit-touch-callout:none]"
        >
          {formatPhone(phone)}
        </button>
      </p>
      {open && (
        <div className="mt-2 flex flex-wrap items-center justify-center gap-2">
          <a href={`tel:${phone}`} className={actionClass}>
            <Phone className="h-3.5 w-3.5" />
            {t("call")}
          </a>
          <a
            href={whatsappUrl(phone)}
            target="_blank"
            rel="noopener noreferrer"
            className={actionClass}
          >
            <MessageCircle className="h-3.5 w-3.5" />
            {t("whatsapp")}
          </a>
          <button type="button" onClick={copy} className={actionClass}>
            <Copy className="h-3.5 w-3.5" />
            {t("copy")}
          </button>
        </div>
      )}
    </div>
  );
}
