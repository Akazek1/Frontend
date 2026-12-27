import { redirect } from "next/navigation";
import { getServiceHirePath } from "@/lib/service-display";

/** Old booking links: open the service's own page, where hiring now happens. */
export default async function BookRedirect({
  params,
}: {
  params: Promise<{ type: string; id: string }>;
}) {
  const { id } = await params;
  redirect(getServiceHirePath({ id }));
}
