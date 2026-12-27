import APP_CONFIG from "@/constant/app.config";
import { Provider, Service } from "@/types";
import { formatPrice } from "@/lib/utils";
import { formatAddressLocation } from "@/lib/location-display";
import { publicDisplayName } from "@/lib/privacy-utils";
import { isEmployer } from "./roles";

export function getOptimizedCloudinaryUrl(src?: string | null, width = 640) {
  if (!src || !src.includes("res.cloudinary.com") || src.includes("/f_auto,")) {
    return src || "";
  }

  return src.replace(
    "/upload/",
    `/upload/f_auto,q_auto,w_${width},c_limit/`,
  );
}

export function formatDistance(km?: number | null): string {
  if (km == null) return "";
  if (km < 1) return "< 1 km";
  if (km < 10) return `~${km.toFixed(1)} km`;
  return `~${Math.round(km)} km`;
}

type ServiceProvider = Service["provider"] | undefined;

function formatProviderLocation(provider: ServiceProvider, serviceAreas: string[]): string {
  const address = provider?.addresses?.find((addr) => addr.isDefault) ?? provider?.addresses?.[0];
  return formatAddressLocation(address) || serviceAreas[0] || address?.city || "";
}

export function getProviderName(provider: ServiceProvider) {
  if (!provider?.firstName && !provider?.lastName) return "Unknown Provider";
  return publicDisplayName(provider);
}

/**
 * A listing's display name is always its category (service type) name — there
 * is no free-text title. `category` may arrive as the populated object or just
 * its name string. Pass `locale` to show the admin-set Kinyarwanda name
 * (`nameKn`) when the UI is in Kinyarwanda; falls back to the English `name`
 * whenever no translation has been entered, so a name never renders blank.
 */
export function getServiceDisplayName(
  service?: Partial<Service> | null,
  locale?: string,
): string {
  const category = service?.category;
  if (category && typeof category === "object") {
    if (locale === "rw" && category.nameKn?.trim()) return category.nameKn.trim();
    return category.name || "Service";
  }
  if (typeof category === "string" && category) return category;
  return "Service";
}

/**
 * The provider role noun for a listing's category, e.g. "Cleaner" for
 * "Cleaning". Admin-set on the Category; falls back to the service name when
 * no role label has been configured. Returns "" when the category is unknown.
 */
export function getProviderRole(service?: Partial<Service> | null): string {
  const category = service?.category;
  if (category && typeof category === "object") {
    return category.providerLabel || category.name || "";
  }
  if (typeof category === "string" && category) return category;
  return "";
}

export function getServiceImages(service?: Partial<Service> | null) {
  const images = [
    ...(Array.isArray(service?.serviceImages) ? service?.serviceImages || [] : []),
    service?.serviceImage,
  ].filter(Boolean) as string[];

  return Array.from(new Set(images)).map((src) => getOptimizedCloudinaryUrl(src));
}

export function getServiceCardImage(service?: Partial<Service> | null) {
  const serviceImages = getServiceImages(service);
  const ownerPicture =
    service?.provider?.profilePicture ||
    service?.provider?.profileImg ||
    service?.company?.logoUrl ||
    "";

  return getOptimizedCloudinaryUrl(serviceImages[0] || ownerPicture || "");
}

export function getProviderHandle(provider?: Service["provider"] | null) {
  if (provider?.username) return `@${provider.username}`;

  const firstName = provider?.firstName?.toLowerCase().replace(/\s+/g, "") || "provider";
  const lastName = provider?.lastName?.toLowerCase().replace(/\s+/g, "") || "";
  return `@${firstName}${lastName ? "_" + lastName : ""}`;
}

/** A URL-safe slug for a Service Company (used in detail-page paths). */
function getCompanySlug(company?: Service["company"] | null) {
  const base = company?.name?.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
  return base || "company";
}

export function getBookingType(service?: Partial<Service> | null) {
  // Project 2 Phase E — a company-owned card (no provider) is a COMPANY listing.
  if (!service?.provider && service?.company) return "COMPANY";
  const provider = service?.provider;
  return isEmployer(provider?.roles) ? "STAFFING_AGENCY" : "INDIVIDUAL";
}

export function mapServiceToProviderCard(service: Service, locale?: string): Provider {
  const areas = Array.isArray(service.serviceAreas)
    ? service.serviceAreas
    : service.serviceAreas
    ? [service.serviceAreas as string]
    : [];

  // Project 2 Phase E — company cards have no individual provider; render the
  // owning company as the "provider" (name, logo, verification). A verified
  // company is always treated as available.
  const isCompanyCard = !service.provider && !!service.company;
  const company = service.company;
  const provider = service.provider;
  // A company that operates as a provider: a normal provider card in every
  // way, just rendered as a business rather than a person.
  const isCompanyProvider = (provider as { accountType?: string } | null | undefined)?.accountType === "COMPANY";

  return {
    id: service.id,
    isCompany: isCompanyCard || isCompanyProvider,
    image: getOptimizedCloudinaryUrl(getServiceCardImage(service), 640),
    name: isCompanyCard
      ? company?.name || "Company"
      : getProviderName(provider),
    // Company cards don't link to an individual profile.
    handle: isCompanyCard ? undefined : getProviderHandle(provider),
    title: getServiceDisplayName(service, locale),
    experience: service.description || "",
    languages:
      !isCompanyCard && !isCompanyProvider && Array.isArray(provider?.languages)
        ? provider!.languages!.join(", ")
        : "",
    location: isCompanyCard ? areas[0] || "" : formatProviderLocation(provider, areas),
    price: formatPrice(service.priceMin, service.priceMax, service.priceType, locale),
    rating: service.reviews?.averageRating || 0,
    reviews: service.reviews?.totalReviews || 0,
    jobsCompleted: service.reviews?.jobsCompleted || 0,
    wouldHireAgain: service.reviews?.wouldHireAgain || 0,
    distance: formatDistance(service.distanceKm),
    // Card shows "Available Today" only when the service is active AND (for
    // individuals) the worker hasn't turned off availability. Company cards are
    // available whenever active.
    available: isCompanyCard
      ? service.isActive
      : service.isActive && (provider?.availableForWork ?? true),
    // A business is "verified" when the BUSINESS has been checked, not the
    // person — true whether the company owns the card or operates as provider.
    verified: isCompanyCard
      ? company?.verified ?? false
      : isCompanyProvider
        ? (provider as { company?: { verified?: boolean } } | null)?.company?.verified ?? false
        : provider?.isVerified ?? false,
    type: getBookingType(service),
    providerId: service.providerId ?? undefined,
    username: isCompanyCard ? undefined : provider?.username,
    profileImage: getOptimizedCloudinaryUrl(
      isCompanyCard
        ? company?.logoUrl || undefined
        : provider?.profilePicture || provider?.profileImg,
      320,
    ),
    // Prefer the service-level agency (new enrollment model), fall back to the
    // provider's legacy agency link during the transition.
    agency: !isCompanyCard ? (service.agency ?? provider?.agency ?? null) : null,
  };
}

/**
 * Build the canonical /{handle}/services/{id} path for a service detail page.
 * The handle segment is derived from the provider's username/name, or — for a
 * company-owned card — a slug of the company name.
 */
export function getServiceDetailPath(service?: Partial<Service> | null) {
  const handle =
    !service?.provider && service?.company
      ? getCompanySlug(service.company)
      : getProviderHandle(service?.provider).replace(/^@/, "");
  return `/${handle}/services/${service?.id || ""}`;
}

/** The service's page with its hire form already open ("Request to Hire", "Hire again"). */
export function getServiceHirePath(service?: Partial<Service> | null) {
  return `${getServiceDetailPath(service)}?hire=1`;
}

export function shouldUnoptimizeImage(src?: string) {
  return Boolean(src && (src.endsWith(".svg") || src.startsWith("/")));
}

export const serviceImageFallback = APP_CONFIG.media.defaultServiceImage;
export const profileImageFallback = APP_CONFIG.media.defaultProfileImage;
