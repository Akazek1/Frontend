"use client";

import { useEffect, useRef, useState } from "react";
import { useDispatch } from "react-redux";
import type { AppDispatch } from "@/store";
import { getCurrentUser } from "@/store/slices/auth-slice";
import { getAuthToken, hasTokenCookie } from "@/lib/auth-utils";

/**
 * Someone who is still signed in can land on onboarding when only the route
 * cookie is missing (middleware sees a guest). Check the saved session with the
 * server and, if it is live, send them on instead of asking them to register.
 *
 * Returns true while checking. An ended session, or a browser that refuses the
 * cookie, stays on onboarding — so this can't loop with middleware.
 */
export function useResumeSession(destination: string): boolean {
  const dispatch = useDispatch<AppDispatch>();
  const [checking, setChecking] = useState(false);
  const started = useRef(false);

  useEffect(() => {
    // Only a session that existed on arrival: a login made on this page has its
    // own next steps (PIN, photo, location).
    if (started.current) return;
    started.current = true;
    if (!getAuthToken()) return;

    setChecking(true);
    dispatch(getCurrentUser())
      .unwrap()
      .then((user) => {
        if (user?.firstName && hasTokenCookie()) {
          window.location.replace(destination);
        } else {
          setChecking(false);
        }
      })
      .catch(() => setChecking(false));
  }, [dispatch, destination]);

  return checking;
}
