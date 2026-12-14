import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Package } from "lucide-react";
import { useI18n } from "@/lib/i18n-context";
import { useCart } from "@/lib/cart";
import { localized } from "@/lib/i18n";
import { sortVariants, type CatalogueProduct } from "@/lib/queries";
import {
  colourOptions,
  findVariant,
  imagesForColour,
  initialChoice,
  sizeAfterColourChange,
  sizeOptions,
  variantLabel,
} from "@/lib/variant-options";
import { Dialog } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ColourPicker, SizePicker } from "./variant-picker";
import { StockLine } from "./product-purchase";

/**
 * Colour and size choice from the catalogue, without leaving it.
 *
 * Mounted only while open, so a page of cards does not carry a page of
 * dialogs. Adding closes it; the cart drawer opens on its own, which is the
 * confirmation the buyer needs.
 */
export function QuickAdd({ product, onClose }: { product: CatalogueProduct; onClose: () => void }) {
  const { t, locale } = useI18n();
  const { add } = useCart();

  const variants = sortVariants(product.product_variants);
  const [choice, setChoice] = useState(() => initialChoice(variants));

  const colours = colourOptions(variants);
  const sizes = sizeOptions(variants, colours.length > 0 ? choice.colour : null);
  const selected = findVariant(variants, choice.colour, choice.size);
  const colourImages = imagesForColour(variants, choice.colour);
  const images = colourImages.length > 0 ? colourImages : imagesForColour(variants, null);
  const name = localized(locale, product.name, product.name_fr);
  const canAdd = selected !== null && selected.stock > 0;

  const handleAdd = () => {
    if (!selected || !canAdd) return;
    add(
      {
        variantId: selected.id,
        productId: product.id,
        slug: product.slug,
        name,
        variantLabel: variantLabel(selected),
        unitPrice: selected.price,
        imageUrl: images[0] ?? null,
      },
      1,
    );
    onClose();
  };

  return (
    <Dialog
      open
      onClose={onClose}
      title={name}
      className="w-[min(92vw,40rem)]"
      footer={
        <>
          <Link to="/product/$slug" params={{ slug: product.slug }} className="btn btn-ghost">
            {t("store.fullDetails")}
          </Link>
          <Button variant="berry" onClick={handleAdd} disabled={!canAdd}>
            <Package size={18} aria-hidden="true" />
            {t("store.addToCart")}
          </Button>
        </>
      }
    >
      <div className="grid gap-5 sm:grid-cols-[180px_minmax(0,1fr)]">
        {images[0] && (
          <img
            src={images[0]}
            alt={choice.colour ? `${name} — ${choice.colour}` : name}
            className="mx-auto aspect-[4/5] w-full max-w-[180px] rounded-[12px] bg-surface-high object-cover sm:mx-0"
          />
        )}
        <div className="flex flex-col gap-4">
          <StockLine selected={selected} hasStock={canAdd} />
          <ColourPicker
            colours={colours}
            selected={choice.colour}
            onSelect={(colour) =>
              setChoice({ colour, size: sizeAfterColourChange(variants, colour, choice.size) })
            }
          />
          <SizePicker
            sizes={sizes}
            selected={choice.size}
            onSelect={(size) => setChoice((current) => ({ ...current, size }))}
          />
        </div>
      </div>
    </Dialog>
  );
}
