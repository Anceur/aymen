import { Mail, MapPin, Phone, ShieldCheck } from "lucide-react";
import { useI18n } from "@/lib/i18n-context";
import { useStoreSettings } from "@/lib/queries";
import { SocialLinks } from "./social-links";
import { formatDzd } from "@/lib/format";
import { waLink } from "@/lib/whatsapp";

/**
 * Storefront footer.
 *
 * This is not decoration. Algerian law 18-05 (article 11) and law 18-07 require
 * a commercial site to publish the trader's identity, contact details, delivery
 * terms and return policy. The fields come from `store_settings`, and any row the
 * owner has not filled in is omitted rather than rendered as an empty label —
 * an address line reading "NIF:" with nothing after it is worse than no line.
 */
export function SiteFooter() {
  const { t, locale } = useI18n();
  const { data: settings } = useStoreSettings();

  // Owner text is shown in the buyer's language when a Latin version exists.
  // Arabic-only text is left out for French and English readers rather than
  // shown untranslated; the address falls back, since it is still an address.
  const ownText = (arabic: string | null | undefined, latin: string | null | undefined) =>
    locale === "ar" ? arabic : latin;
  const tagline = ownText(settings?.tagline, settings?.tagline_fr);
  const description = ownText(settings?.description, settings?.description_fr);
  const address = locale === "ar" ? settings?.address : (settings?.address_fr ?? settings?.address);
  const identity = [settings?.legal_name, address].filter(Boolean) as string[];
  const tax = [
    settings?.nif ? { label: "NIF", value: settings.nif } : null,
    settings?.rc_number ? { label: "RC", value: settings.rc_number } : null,
  ].filter(Boolean) as { label: string; value: string }[];

  const hasLegal = identity.length > 0 || tax.length > 0 || Boolean(settings?.phone);

  // Normalised, because an owner types the number the local way and wa.me needs
  // the international form. Null when there is no usable number, so the row is
  // omitted rather than rendered as a link that goes nowhere.
  const whatsappHref = waLink(settings?.whatsapp);


}
