// The support number is set in the admin panel (Support settings) and served by
// GET /support/contact. Until an admin sets one there is no number to show, and
// none is made up in its place.

/** "+250789737838" → "+250 789 737 838" (other lengths are shown as stored). */
export function formatPhone(phone: string) {
  const m = phone.match(/^\+(\d{3})(\d{3})(\d{3})(\d{3})$/);
  return m ? `+${m[1]} ${m[2]} ${m[3]} ${m[4]}` : phone;
}

export const whatsappUrl = (phone: string) => `https://wa.me/${phone.replace(/\D/g, "")}`;

/** For server-rendered pages. Never throws: a sleeping backend or no number set gives null. */
export async function fetchSupportPhone(): Promise<string | null> {
  try {
    const baseURL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3003";
    const res = await fetch(`${baseURL}/support/contact`, {
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) return null;
    const json = await res.json();
    return (json?.data ?? json)?.phone || null;
  } catch {
    return null;
  }
}
