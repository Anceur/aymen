import { useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { CheckCircle2, Clock, MessageCircle, PackageCheck, Search, Truck } from "lucide-react";
import { StoreLayout } from "@/components/storefront/store-layout";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/form";
import { translate } from "@/lib/i18n";
import { useI18n } from "@/lib/i18n-context";
import { isTokenShaped } from "@/lib/order";
import { useStoreSettings } from "@/lib/queries";
import { waLink } from "@/lib/whatsapp";

export const Route = createFileRoute("/track")({
  head: ({ match }) => ({ meta: [{ title: translate(match.context.locale, "order.title") }] }),
  component: TrackPage,
});

/**
 * Order lookup.
 *
 * Validates the shape of the token before navigating. A malformed string would
 * make the tracking RPC's `::uuid` cast fail and surface as a confusing database
 * error, so it is rejected here with a sentence the buyer can act on.
 *
 * Below the form: the stages an order goes through, so the buyer knows what the
 * status on the next page means, and a WhatsApp way out for a lost number.
 */
function TrackPage() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const [token, setToken] = useState("");
  const [error, setError] = useState<string | null>(null);

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmed = token.trim();
    if (!isTokenShaped(trimmed)) {
      setError(t("order.notFound"));
      return;
    }
    setError(null);
    void navigate({ to: "/order/$token", params: { token: trimmed } });
  };

  return (
    <StoreLayout>
      <div className="container-page py-12 sm:py-20">
        <div className="mx-auto flex w-full max-w-[36rem] flex-col gap-10">
          <section className="flex flex-col items-center gap-6 rounded-[24px] border border-outline bg-surface px-5 py-8 text-center shadow-sm sm:px-10 sm:py-10">
            <span className="grid size-14 place-items-center rounded-full bg-primary/10 text-primary">
              <Search size={24} aria-hidden="true" />
            </span>

            <div className="flex flex-col gap-2">
              <h1 className="font-display text-2xl font-semibold sm:text-3xl">
                {t("order.lookupTitle")}
              </h1>
              <p className="text-sm text-on-surface-muted">{t("order.lookupBody")}</p>
            </div>

            <form onSubmit={submit} className="w-full text-start">
              <Field label={t("order.tokenLabel")} error={error}>
                <div className="flex flex-col gap-3 sm:flex-row">
                  <Input
                    value={token}
                    onChange={(event) => setToken(event.target.value)}
                    dir="ltr"
                    className="min-w-0 flex-1 font-mono text-sm"
                    placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
                    autoComplete="off"
                    spellCheck={false}
                  />
                  <Button type="submit" size="lg" className="shrink-0">
                    <Search size={18} aria-hidden="true" />
                    {t("order.lookup")}
                  </Button>
                </div>
              </Field>
            </form>

            <p className="text-xs text-on-surface-muted">{t("order.copyHint")}</p>
          </section>

          <OrderSteps />
          <LostNumber />
        </div>
      </div>
    </StoreLayout>
  );
}

/** The four stages a normal order goes through, as the order page names them. */
function OrderSteps() {
  const { t } = useI18n();
  const steps = [
    { icon: Clock, label: t("status.pending") },
    { icon: CheckCircle2, label: t("status.confirmed") },
    { icon: Truck, label: t("status.shipped") },
    { icon: PackageCheck, label: t("status.delivered") },
  ];

  return (
    <section className="flex flex-col gap-5">
      <h2 className="text-center text-xs font-semibold uppercase tracking-[0.16em] text-on-surface-muted">
        {t("order.stepsTitle")}
      </h2>
      <ol className="grid grid-cols-4">
        {steps.map((step, index) => (
          <li key={step.label} className="relative flex flex-col items-center gap-2 text-center">
            {/* Connector to the next step, drawn from this step's centre. */}
            {index < steps.length - 1 && (
              <span
                className="absolute top-5 start-1/2 h-px w-full bg-outline-hi"
                aria-hidden="true"
              />
            )}
            <span className="relative grid size-10 place-items-center rounded-full border border-outline bg-surface text-primary">
              <step.icon size={18} aria-hidden="true" />
            </span>
            <span className="px-1 text-[11px] leading-tight text-on-surface-muted sm:text-xs">
              {step.label}
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}

/** A lost order number is a WhatsApp message away, when the shop has WhatsApp. */
function LostNumber() {
  const { t } = useI18n();
  const { data: settings } = useStoreSettings();
  const href = waLink(settings?.whatsapp, t("order.waLostIntro"));
  if (!href) return null;

  return (
    <p className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-sm text-on-surface-muted">
      {t("order.lostNumber")}
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1.5 font-medium text-primary hover:underline"
      >
        <MessageCircle size={16} aria-hidden="true" />
        {t("order.askWhatsapp")}
      </a>
    </p>
  );
}
