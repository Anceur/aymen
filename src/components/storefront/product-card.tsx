import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { useI18n } from "@/lib/i18n-context";
import { formatDzd } from "@/lib/format";
import { useCart } from "@/lib/cart";
import {
  priceRange,
  sortVariants,
  productImage,
  totalStock,
  type CatalogueProduct,
  type CatalogueVariant,
} from "@/lib/queries";
import { colourOptions, imagesForColour, sizeOptions, variantLabel } from "@/lib/variant-options";
import { localized } from "@/lib/i18n";
import { saleOf } from "@/lib/sale";
import { StarRating } from "./star-rating";
import { QuickAdd } from "./quick-add";

const MAX_SWATCHES = 4;

/**
 * Catalogue card.
 *
 * A tall 4:5 photo with no box around it, the second photo on hover, and a
 * short text block under it: category, name, price, rating, then the colours
 * (or sizes) on offer. The "+" on the photo adds without leaving the catalogue.
 *
 * The "+" is a sibling of the link, not inside it: a button inside an anchor is
 * invalid HTML and both would fire on one tap.
 */
function ProductCard({
  product,
  eager,
  onBroken,
}: {
  product: CatalogueProduct;
  eager: boolean;
  onBroken: () => void;
}) {
  const { t, locale } = useI18n();
  const { add } = useCart();
  const [quickOpen, setQuickOpen] = useState(false);

  const variants = sortVariants(product.product_variants);
  const image = productImage(product);
  const range = priceRange(product);
  // The cheapest variant sets the headline price, so its sale is the one shown.
  const cheapest = variants.find((v) => v.price === range?.min);
  const sale = cheapest ? saleOf(cheapest) : null;
  const soldOut = totalStock(product) <= 0;
  const rating = product.rating_avg ?? null;
  const ratingCount = product.rating_count ?? 0;
  const name = localized(locale, product.name, product.name_fr);
  const category = product.categories
    ? localized(locale, product.categories.name, product.categories.name_fr)
    : undefined;

  const handlePlus = () => {
    // Nothing to choose: add it straight away. The cart drawer opens on add.
    const only = variants.length === 1 ? variants[0] : null;
    if (only && only.stock > 0) {
      add({
        variantId: only.id,
        productId: product.id,
        slug: product.slug,
        name,
        variantLabel: variantLabel(only),
        unitPrice: only.price,
        imageUrl: image,
      });
      return;
    }
    setQuickOpen(true);
  };

  return (
    <article className="product-card">
      <Link to="/product/$slug" params={{ slug: product.slug }} className="pc-link">
        <CardMedia
          image={image}
          onBroken={onBroken}
          altImage={imagesForColour(variants, null).find((url) => url !== image) ?? null}
          name={name}
          eager={eager}
          flag={
            soldOut ? (
              <span className="pc-flag out">{t("store.outOfStock")}</span>
            ) : (
              sale && (
                <span className="pc-flag sale" dir="ltr">
                  −{sale.percent}%
                </span>
              )
            )
          }
        />

        <div className="pc-body">
          {category && <span className="pc-brand">{category}</span>}
          <h3 className="pc-title">{name}</h3>

          {range && (
            <span className="pc-price-row">
              <span className="pc-price" dir="ltr">
                {range.min === range.max
                  ? formatDzd(range.min, locale)
                  : `${t("store.from")} ${formatDzd(range.min, locale)}`}
              </span>
              {sale && (
                <span className="pc-price-old" dir="ltr">
                  {formatDzd(sale.was, locale)}
                </span>
              )}
            </span>
          )}

          {rating !== null && ratingCount > 0 && (
            <span className="pc-rating">
              <StarRating value={rating} />
              <span className="rcount">({ratingCount})</span>
            </span>
          )}

          <CardOptions variants={variants} />
        </div>
      </Link>

      {!soldOut && (
        <button
          type="button"
          className="pc-add"
          onClick={handlePlus}
          aria-label={`${t("store.quickAdd")}: ${name}`}
          title={t("store.quickAdd")}
        >
          <Plus size={20} aria-hidden="true" />
        </button>
      )}

      {quickOpen && <QuickAdd product={product} onClose={() => setQuickOpen(false)} />}
    </article>
  );
}

/**
 * The photo, its hover swap and its flag. A dead main photo reports itself so
 * the grid can drop the card; a dead hover photo is just not shown.
 */
function CardMedia({
  image,
  altImage,
  name,
  eager,
  flag,
  onBroken,
}: {
  image: string | null;
  altImage: string | null;
  name: string;
  eager: boolean;
  flag: React.ReactNode;
  onBroken: () => void;
}) {
  const [altFailed, setAltFailed] = useState(false);

  return (
    <div className="pc-media">
      {image ? (
        <img
          src={image}
          alt={name}
          loading={eager ? "eager" : "lazy"}
          decoding="async"
          onError={onBroken}
          ref={(img) => {
            if (img?.complete && img.naturalWidth === 0) onBroken();
          }}
        />
      ) : (
        <div className="aspect-[4/5] w-full bg-surface-high flex items-center justify-center rounded-[10px]">
          <span className="text-on-surface-muted text-xs text-center px-2">{name}</span>
        </div>
      )}
      {image && altImage && !altFailed && (
        <img
          src={altImage}
          alt=""
          loading="lazy"
          decoding="async"
          className="pc-alt"
          onError={() => setAltFailed(true)}
        />
      )}
      {flag}
    </div>
  );
}

/** Colour dots when there is a choice of colour, otherwise the sizes in stock. */
function CardOptions({ variants }: { variants: CatalogueVariant[] }) {
  const colours = colourOptions(variants);
  if (colours.length > 1) {
    return (
      <span className="pc-swatches">
        {colours.slice(0, MAX_SWATCHES).map((colour) => (
          <span
            key={colour.name}
            title={colour.name}
            className="dot"
            style={{ background: colour.hex ?? "var(--surface-high)" }}
          />
        ))}
        {colours.length > MAX_SWATCHES && (
          <span className="more">+{colours.length - MAX_SWATCHES}</span>
        )}
      </span>
    );
  }

  const sizes = sizeOptions(variants, null).filter((size) => size.inStock);
  if (sizes.length < 2) return null;
  return (
    <span className="pc-sizes" dir="ltr">
      {sizes.map((size) => size.name).join(" · ")}
    </span>
  );
}

export function ProductGrid({ products }: { products: CatalogueProduct[] }) {
  const [broken, setBroken] = useState<ReadonlySet<string>>(() => new Set());
  const markBroken = (id: string) =>
    setBroken((prev) => (prev.has(id) ? prev : new Set(prev).add(id)));

  const visible = products.filter((product) => !broken.has(product.id));
  if (visible.length === 0) return null;

  return (
    <div className="product-grid">
      {visible.map((product, index) => (
        <ProductCard
          key={product.id}
          product={product}
          eager={index < 4}
          onBroken={() => markBroken(product.id)}
        />
      ))}
    </div>
  );
}
