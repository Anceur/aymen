import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Banknote, Headphones, RotateCcw, Truck } from "lucide-react";
import { useI18n } from "@/lib/i18n-context";
import type { CatalogueProduct, StoreSettings } from "@/lib/queries";
import { priceRange, productImage } from "@/lib/queries";
import { formatDzd } from "@/lib/format";
import { localized } from "@/lib/i18n";

/**
 * Storefront hero: a clothing rail.
 *
 * The shop's own products hang from a rail on wire hangers, each with a price
 * tag, and drift slowly past. Hovering pauses the rail and swings the piece;
 * choosing one takes it off the rail into a spotlight with its name, price and
 * a link to the product page. Portrait 4:5 crops match how the catalogue is shot.
 *
 * The headline is interface copy in the buyer's language. The owner's tagline
 * is written in one language, so it is shown only to readers of that language
 * (Arabic, the default) instead of greeting an English reader in Arabic.
 */
export function HomeHero({
  settings,
  products,
}: {
  settings: StoreSettings | null;
  products: CatalogueProduct[];
}) {
  const { t, locale } = useI18n();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  // Photos whose URL is dead. An empty card on a hanger looks broken, so a
  // piece whose photo fails to load comes off the rail.
  const [broken, setBroken] = useState<ReadonlySet<string>>(() => new Set());
  const markBroken = (url: string) =>
    setBroken((prev) => (prev.has(url) ? prev : new Set(prev).add(url)));

  const shots = products
    .map((product) => ({ product, image: productImage(product) }))
    .filter((shot): shot is Shot => shot.image !== null && !broken.has(shot.image))
    .slice(0, 12);
  const selected = shots.find((shot) => shot.product.id === selectedId) ?? null;
  const tagline = settings?.tagline?.trim();
  const storeName = settings?.name ?? "OpenStore DZ";

  // A short catalogue still has to fill the rail, and the loop needs two
  // identical halves so the -50% scroll lands back where it started.
  const base: Shot[] = [];
  while (shots.length > 0 && base.length < 8) base.push(...shots);
  const track = [...base, ...base];

  return (
    <section
      className="overflow-hidden border-b border-outline bg-gradient-to-b from-bg to-bg-dim"
      onKeyDown={(event) => {
        if (event.key === "Escape" && selected) setSelectedId(null);
      }}
    >
      <div className="container-page flex flex-col items-center pt-8 pb-10 text-center sm:pt-12 sm:pb-14">
        <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.22em] text-on-surface-muted">
          {t("home.rail.label")}
          <span className="mx-2 text-outline-hi" aria-hidden="true">
            ·
          </span>
          {storeName}
        </p>

        <h1 className="max-w-2xl font-display text-[clamp(24px,3.6vw,40px)] font-semibold leading-[1.1] tracking-[-0.02em]">
          {(locale === "ar" ? tagline : settings?.tagline_fr?.trim()) || t("home.hero.title")}
        </h1>
      </div>

      {shots.length > 0 && !selected && (
        <div
          className="rail-viewport pb-10"
          dir="ltr"
          style={{ "--rail-duration": `${base.length * 5}s` } as CSSProperties}
        >
          <div className="rail-bar" aria-hidden="true" />
          <ul className="rail-track">
            {track.map((shot, index) => {
              const copy = index >= base.length;
              const name = localized(locale, shot.product.name, shot.product.name_fr);
              const price = priceRange(shot.product);
              return (
                <li
                  key={`${shot.product.id}-${index}`}
                  className="shrink-0 px-2.5 sm:px-4"
                  aria-hidden={copy || undefined}
                >
                  <button
                    type="button"
                    tabIndex={copy ? -1 : 0}
                    onClick={() => setSelectedId(shot.product.id)}
                    className="rail-item group relative flex w-[112px] cursor-pointer flex-col items-center sm:w-[148px]"
                    aria-label={name}
                  >
                    <Hanger className="h-[30px] w-[78px] text-on-surface-muted sm:w-[96px]" />
                    {price && (
                      <span
                        dir="ltr"
                        className="absolute top-3 end-0 rotate-6 rounded-[3px] border border-outline bg-surface px-1.5 py-0.5 font-mono text-[10px] leading-none text-on-surface shadow-sm"
                      >
                        {formatDzd(price.min, locale)}
                      </span>
                    )}
                    <img
                      src={shot.image}
                      alt=""
                      onError={() => markBroken(shot.image)}
                      // With server rendering the photo can fail before React
                      // attaches onError, so also check once it is mounted.
                      ref={(img) => {
                        if (img?.complete && img.naturalWidth === 0) markBroken(shot.image);
                      }}
                      loading={index < 6 ? "eager" : "lazy"}
                      fetchPriority={index === 0 ? "high" : "auto"}
                      decoding="async"
                      className="-mt-1 aspect-[4/5] w-full rounded-[10px] bg-surface-high object-cover shadow-md transition-[transform,box-shadow] duration-300 ease-out-soft group-hover:-translate-y-1 group-hover:shadow-lg"
                    />
                  </button>
                </li>
              );
            })}
          </ul>
          <p className="container-page mt-6 text-center text-xs text-on-surface-muted" dir="auto">
            {t("home.rail.hint")}
          </p>
        </div>
      )}

      {selected && <Spotlight shot={selected} onBack={() => setSelectedId(null)} />}

      <div className="container-page flex flex-wrap justify-center gap-3 pb-10">
        <Link to="/catalogue" className="btn btn-primary btn-lg">
          {t("home.promo.cta")}
          <ArrowRight size={18} className="rtl:rotate-180" aria-hidden="true" />
        </Link>
        <Link to="/track" className="btn btn-secondary btn-lg">
          {t("nav.trackOrder")}
        </Link>
      </div>
    </section>
  );
}

type Shot = { product: CatalogueProduct; image: string };

/** A wire hanger hooked over the rail; the photo hangs from its shoulders. */
function Hanger({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 100 30"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M44 9 C44 1 56 1 56 8 C56 12 50 12 50 17" />
      <path d="M50 17 L4 29 M50 17 L96 29" />
    </svg>
  );
}

/** The piece taken off the rail: a large hanging photo with its name, price and link. */
function Spotlight({ shot, onBack }: { shot: Shot; onBack: () => void }) {
  const { t, locale } = useI18n();
  const name = localized(locale, shot.product.name, shot.product.name_fr);
  const price = priceRange(shot.product);
  const backRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    backRef.current?.focus({ preventScroll: true });
  }, [shot.product.id]);

  return (
    <div className="container-page grid items-center gap-8 pb-10 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] sm:gap-12">
      <div className="rail-spotlight mx-auto flex w-full max-w-[300px] flex-col items-center sm:justify-self-end">
        <Hanger className="h-[44px] w-[150px] text-on-surface-muted" />
        <img
          src={shot.image}
          alt={name}
          className="-mt-1.5 aspect-[4/5] w-full rounded-[14px] bg-surface-high object-cover shadow-xl"
        />
      </div>

      <div className="rail-details flex flex-col items-center gap-3 text-center sm:items-start sm:text-start">
        <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-on-surface-muted">
          {t("home.rail.label")}
        </span>
        <h2 className="font-display text-2xl font-semibold leading-tight">{name}</h2>
        {price && (
          <p dir="ltr" className="font-mono text-lg">
            {formatDzd(price.min, locale)}
            {price.max > price.min && ` – ${formatDzd(price.max, locale)}`}
          </p>
        )}
        <div className="mt-2 flex flex-wrap justify-center gap-3 sm:justify-start">
          <Link
            to="/product/$slug"
            params={{ slug: shot.product.slug }}
            className="btn btn-primary"
          >
            {t("home.rail.view")}
            <ArrowRight size={16} className="rtl:rotate-180" aria-hidden="true" />
          </Link>
          <button ref={backRef} type="button" onClick={onBack} className="btn btn-secondary">
            <ArrowLeft size={16} className="rtl:rotate-180" aria-hidden="true" />
            {t("home.rail.back")}
          </button>
        </div>
      </div>
    </div>
  );
}

/**
 * Trust bar.
 *
 * Every claim here is one the platform actually keeps: cash on delivery is the
 * only payment method, coverage is all 69 wilayas, and the return window is a
 * real setting. Nothing is decorative marketing copy.
 */
export function TrustBar({ returnsDays }: { returnsDays: number }) {
  const { t } = useI18n();

  const items = [
    { icon: Banknote, title: t("home.trust.cod.title"), body: t("home.trust.cod.body") },
    {
      icon: Truck,
      title: t("home.trust.delivery.title"),
      body: t("home.trust.delivery.body"),
    },
    {
      icon: RotateCcw,
      title: t("home.trust.returns.title", { days: returnsDays }),
      body: t("home.trust.returns.body"),
    },
    { icon: Headphones, title: t("home.trust.support.title"), body: t("home.trust.support.body") },
  ] as const;

  return (
    <section className="border-b border-outline bg-surface">
      <div className="container-page grid gap-6 py-8 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((item) => (
          <div key={item.title} className="flex items-start gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-[10px] border border-outline bg-primary/5 text-primary">
              <item.icon size={18} aria-hidden="true" />
            </span>
            <span className="min-w-0">
              <span className="block text-sm font-semibold">{item.title}</span>
              <span className="mt-0.5 block text-xs leading-relaxed text-on-surface-muted">
                {item.body}
              </span>
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
