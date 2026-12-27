"use client";

import { useState, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import { CurrencySelector } from "@/components/shared/CurrencySelector";
import { CurrencyDisplay } from "@/components/shared/CurrencyDisplay";
import { Phone, MessageCircle, MapPin, ArrowLeft, Sparkles, Heart, Store, QrCode } from "lucide-react";
import type { Product, StoreInfo, PaymentInfo } from "@/types";
import { SimilarProducts } from "./SimilarProducts";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

interface ProductQRPageClientProps {
  product: Product;
  tenant: {
    id: string;
    slug: string;
    name: string;
    settings: { brand_color?: string } | null;
    store_info: StoreInfo | null;
    payment_info: PaymentInfo | null;
  };
}

export function ProductQRPageClient({ product, tenant }: ProductQRPageClientProps) {
  const [selectedImage, setSelectedImage] = useState(product.base_image_url);
  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  const [selectedColor, setSelectedColor] = useState<string | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [liked, setLiked] = useState(false);

  const allImages = useMemo(
    () => [product.base_image_url, ...(product.additional_image_urls || []), product.ai_product_image_url].filter(Boolean) as string[],
    [product]
  );

  const brandColor = tenant.settings?.brand_color || "#77561E";
  const store = tenant.store_info || {};
  const storeName = store.name || tenant.name || "Boutique";

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-40 bg-card border-b border-border px-4 sm:px-6 py-3">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-2">
          <Link href={`/store/${tenant.slug}`} className="h-10 px-3 sm:px-4 flex items-center gap-2 rounded-md border border-border bg-muted text-sm font-bold hover:bg-secondary">
            <ArrowLeft className="h-4 w-4" /> Back to store
          </Link>
          <div className="flex items-center gap-2">
            <CurrencySelector className="w-20 sm:w-[120px] h-9 border-border bg-muted text-primary rounded-full text-xs" />
            <Dialog open={detailsOpen} onOpenChange={setDetailsOpen}>
              <DialogTrigger
                render={
                  <button
                    type="button"
                    aria-label="Store details"
                    className="h-10 px-3 sm:px-4 flex items-center gap-2 rounded-md border border-border bg-muted text-sm font-bold hover:bg-secondary"
                  />
                }
              >
                <Store className="h-4 w-4" />
                <span className="hidden sm:inline truncate max-w-[160px]">{storeName}</span>
              </DialogTrigger>
              <DialogContent className="sm:max-w-sm border-border bg-background">
                <DialogHeader>
                  <DialogTitle className="text-primary">Store Details</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 pt-2">
                  <div className="flex items-center gap-3">
                    {store.logo_url ? (
                      <div className="relative w-14 h-14 rounded-full overflow-hidden border border-border bg-white">
                        <Image src={store.logo_url} alt={storeName} fill className="object-cover" />
                      </div>
                    ) : (
                      <div className="w-14 h-14 rounded-full bg-primary text-white flex items-center justify-center text-xl font-bold">
                        {(storeName || "B").charAt(0).toUpperCase()}
                      </div>
                    )}
                    <div>
                      <p className="font-bold text-lg text-primary">{storeName}</p>
                      {store.working_hours && <p className="text-xs text-primary">{store.working_hours}</p>}
                    </div>
                  </div>

                  {store.address && (
                    <div className="flex items-start gap-2 text-sm text-primary">
                      <MapPin className="h-4 w-4 mt-0.5 flex-shrink-0 text-primary" />
                      <span>{store.address}</span>
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-2">
                    {store.contact_number && (
                      <a href={`tel:${store.contact_number}`} className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border border-border text-sm font-medium text-primary bg-white hover:bg-muted transition">
                        <Phone className="h-4 w-4 text-primary" /> Call
                      </a>
                    )}
                    {store.whatsapp_number && (
                      <a
                        href={`https://wa.me/${store.whatsapp_number.replace(/\D/g, "")}`}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border border-border text-sm font-medium text-primary bg-white hover:bg-muted transition"
                      >
                        <MessageCircle className="h-4 w-4 text-primary" /> WhatsApp
                      </a>
                    )}
                  </div>

                  {store.address && (
                    <a
                      href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(store.address)}`}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center justify-center gap-2 w-full px-3 py-2.5 rounded-xl bg-primary text-white text-sm font-medium hover:bg-primary transition shadow-md shadow-primary/25"
                    >
                      <MapPin className="h-4 w-4" /> Get Directions
                    </a>
                  )}
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8 items-start">
          <section className="space-y-4">
            <div className="relative aspect-[3/4] rounded-lg overflow-hidden bg-muted border border-border">
              <Image src={selectedImage} alt={product.name} fill className="object-cover" priority />
              <button type="button" aria-label="Save to favourites" aria-pressed={liked} onClick={() => setLiked(!liked)} className="absolute top-4 right-4 w-10 h-10 rounded-full bg-card border border-border flex items-center justify-center">
                <Heart className={`h-5 w-5 ${liked ? "fill-primary text-primary" : ""}`} />
              </button>
            </div>
            {allImages.length > 1 && (
              <div className="flex gap-2 overflow-x-auto">
                {allImages.map((url, i) => (
                  <button key={url} type="button" onClick={() => setSelectedImage(url)} className={`relative w-20 h-24 shrink-0 rounded-md overflow-hidden border-2 ${selectedImage === url ? "border-primary" : "border-border"}`}>
                    <Image src={url} alt={`View ${i + 1}`} fill className="object-cover" />
                  </button>
                ))}
              </div>
            )}
          </section>

          <div className="space-y-6">
            <section className="bg-card rounded-lg border border-border p-6 space-y-3">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-bold uppercase text-primary">{product.category}</p>
                  <h1 className="font-heading text-[28px] sm:text-[32px] leading-tight font-semibold">{product.name}</h1>
                </div>
                {product.price !== null && product.price !== undefined && (
                  <p className="font-heading text-2xl font-semibold text-primary tabular-nums"><CurrencyDisplay amount={product.price} sourceCurrency={product.currency || "INR"} /></p>
                )}
              </div>
              {product.description && <p className="text-sm text-muted-foreground">{product.description}</p>}
            </section>

            {(product.fabric || product.material || product.pattern || product.occasion) && (
              <section className="grid grid-cols-2 gap-2">
                {product.fabric && <AttributeCard label="Fabric" value={product.fabric} />}
                {product.material && <AttributeCard label="Material" value={product.material} />}
                {product.pattern && <AttributeCard label="Pattern" value={product.pattern} />}
                {product.occasion && <AttributeCard label="Occasion" value={product.occasion} />}
              </section>
            )}

            {!!(product.sizes?.length || product.colors?.length) && (
              <section className="bg-card rounded-lg border border-border p-6 space-y-4">
                {!!product.sizes?.length && (
                  <div className="space-y-2">
                    <p className="text-sm font-bold">Select size</p>
                    <div className="flex flex-wrap gap-2">
                      {product.sizes.map((size) => (
                        <button key={size.name} type="button" disabled={!size.available} aria-pressed={selectedSize === size.name} onClick={() => setSelectedSize(size.name)} className={`px-4 py-2 rounded-full border text-sm font-bold transition-colors ${
  selectedSize === size.name ? "border-primary bg-primary text-primary-foreground"
  : size.available ? "border-border bg-card hover:border-primary"
  : "border-border bg-muted text-muted-foreground/60 line-through cursor-not-allowed"}`}>
                          {size.name}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
                {!!product.colors?.length && (
                  <div className="space-y-2">
                    <p className="text-sm font-bold">Colour</p>
                    <div className="flex flex-wrap gap-2">
                      {product.colors.map((color) => (
                        <button key={color.name} type="button" disabled={!color.available} aria-pressed={selectedColor === color.name} onClick={() => setSelectedColor(color.name)} className={`px-4 py-2 rounded-full border text-sm font-bold transition-colors ${
  selectedColor === color.name ? "border-primary bg-primary text-primary-foreground"
  : color.available ? "border-border bg-card hover:border-primary"
  : "border-border bg-muted text-muted-foreground/60 line-through cursor-not-allowed"}`}>
                          {color.hex && <span className="inline-block w-3 h-3 mr-2 rounded-full border border-border" style={{ backgroundColor: color.hex }} />}
                          {color.name}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </section>
            )}

            <div className="flex flex-col sm:flex-row gap-2">
              <Link href={`/tryon/${product.qr_code_uuid}`} className="flex-1 h-12 flex items-center justify-center gap-2 rounded-full text-sm font-bold text-white" style={{ backgroundColor: brandColor }}>
                <Sparkles className="h-4 w-4" /> Try it on with AI
              </Link>
              {product.price !== null && product.price !== undefined && (
                <Link href={`/payment?t=${tenant.slug}&p=${product.id}`} className="flex-1 h-12 flex items-center justify-center gap-2 rounded-full border border-border bg-card text-sm font-bold hover:border-primary">
                  <QrCode className="h-4 w-4" /> Proceed to payment
                </Link>
              )}
            </div>
          </div>
        </div>

        <SimilarProducts productId={product.id} tenantId={tenant.id} />
      </main>

    </div>
  );
}

function AttributeCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="p-4 rounded-md border border-border bg-muted">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="font-bold">{value}</p>
    </div>
  );
}
