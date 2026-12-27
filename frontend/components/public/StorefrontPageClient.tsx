"use client";

import { useState, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { CurrencySelector } from "@/components/shared/CurrencySelector";
import { CurrencyDisplay } from "@/components/shared/CurrencyDisplay";
import { Phone, MessageCircle, MapPin, Search, Sparkles, Store, Shirt } from "lucide-react";
import type { Product, StoreInfo, PaymentInfo } from "@/types";

interface StorefrontPageClientProps {
  tenant: {
    id: string;
    name: string;
    slug: string;
    settings: { brand_color?: string } | null;
    store_info: StoreInfo;
    payment_info: PaymentInfo;
  };
  products: Array<
    Pick<Product, "id" | "name" | "category" | "base_image_url"> &
      Partial<Pick<Product, "price" | "currency" | "ai_product_image_url" | "qr_code_uuid">>
  >;
}

export function StorefrontPageClient({ tenant, products }: StorefrontPageClientProps) {
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);

  const store = tenant.store_info || {};
  const storeName = store.name || tenant.name;

  const categories = useMemo(() => {
    const set = new Set(products.map((p) => p.category));
    return Array.from(set);
  }, [products]);

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase());
      const matchesCategory = selectedCategory ? p.category === selectedCategory : true;
      return matchesSearch && matchesCategory;
    });
  }, [products, search, selectedCategory]);

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <header className="sticky top-0 z-40 bg-card border-b border-border px-4 sm:px-6 py-3">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-9 h-9 shrink-0 rounded-full bg-primary text-primary-foreground flex items-center justify-center">
              <Shirt className="h-4 w-4" />
            </div>
            <span className="font-heading text-xl sm:text-2xl font-semibold truncate">{storeName}</span>
          </div>
          <div className="flex items-center gap-2">
            <CurrencySelector className="w-24 sm:w-[140px] h-9 border-border bg-muted rounded-full text-xs" />
            <Dialog open={detailsOpen} onOpenChange={setDetailsOpen}>
              <DialogTrigger
                render={
                  <button
                    type="button"
                    aria-label="Store details"
                    className="flex items-center gap-2 h-10 px-3 sm:px-4 rounded-md border border-border bg-muted text-sm font-bold hover:bg-secondary transition-colors"
                  />
                }
              >
                <Store className="h-4 w-4" />
                <span className="hidden sm:inline">Store info</span>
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
                      <a href={`https://wa.me/${store.whatsapp_number.replace(/\D/g, "")}`} target="_blank" rel="noreferrer" className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border border-border text-sm font-medium text-primary bg-white hover:bg-muted transition">
                        <MessageCircle className="h-4 w-4 text-primary" /> WhatsApp
                      </a>
                    )}
                  </div>
                  {store.address && (
                    <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(store.address)}`} target="_blank" rel="noreferrer" className="flex items-center justify-center gap-2 w-full px-3 py-2.5 rounded-xl bg-primary text-white text-sm font-medium hover:bg-primary transition shadow-md shadow-primary/25"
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

      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
        <section className="text-center">
          <h1 className="font-heading text-[32px] leading-[38px] sm:text-[44px] sm:leading-[52px] font-semibold tracking-tight">Discover new products</h1>
          <p className="mt-4 max-w-xl mx-auto text-muted-foreground">Browse the collection and preview pieces on yourself with AI virtual try-on.</p>
          <div className="relative mt-6 max-w-2xl mx-auto">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-primary" />
            <Input
              aria-label="Search products"
              placeholder="Search products…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-12 h-12 bg-card"
            />
          </div>
        </section>

        <div className="mt-10 sm:mt-12 mb-4 flex items-center gap-3">
          <div className="flex flex-1 gap-2 overflow-x-auto">
            {[null, ...categories.filter(Boolean)].map((category) => (
              <button
                key={category ?? "all"}
                type="button"
                aria-pressed={selectedCategory === category}
                onClick={() => setSelectedCategory(category)}
                className={`px-4 py-2 rounded-full border text-sm font-bold whitespace-nowrap transition-colors ${
                  selectedCategory === category
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-card border-border hover:border-primary"
                }`}
              >
                {category ?? "All"}
              </button>
            ))}
          </div>
          <span className="shrink-0 text-xs font-bold tabular-nums bg-muted border border-border rounded-full px-3 py-1">
            {filteredProducts.length} {filteredProducts.length === 1 ? "item" : "items"}
          </span>
        </div>

        {filteredProducts.length === 0 ? (
          <p className="text-center py-16 text-muted-foreground bg-card rounded-lg border border-border">
            No products found. Try another search or category.
          </p>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6">
            {filteredProducts.map((product) => (
              <Link key={product.id} href={product.qr_code_uuid ? `/tryon/${product.qr_code_uuid}` : `/store/${tenant.slug}`} className="group rounded-lg overflow-hidden border border-border bg-card hover:border-primary transition-colors">
                <div className="relative aspect-[3/4] bg-muted">
                  <Image src={product.base_image_url} alt={product.name} fill className="object-cover" />
                  {product.ai_product_image_url && (
                    <Badge className="absolute top-3 right-3 bg-primary text-primary-foreground rounded-full border-0">
                      <Sparkles className="h-3 w-3 mr-0.5" /> AI
                    </Badge>
                  )}
                </div>
                <div className="p-3 sm:p-4 space-y-1">
                  <p className="text-xs font-bold text-muted-foreground">{product.category}</p>
                  <p className="font-bold line-clamp-2">{product.name}</p>
                  {product.price !== null && product.price !== undefined ? (
                    <p className="text-sm font-bold text-primary tabular-nums">
                      <CurrencyDisplay amount={product.price} sourceCurrency={product.currency || "INR"} />
                    </p>
                  ) : (
                    <p className="text-xs text-muted-foreground">Price on request</p>
                  )}
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>

      <footer className="border-t border-border bg-muted px-4 sm:px-6 py-6 text-sm text-muted-foreground">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between gap-2">
          <span>Powered by TryIt Virtual Try-On Platform</span>
          <span className="text-xs font-bold">Scan any in-store QR tag for instant fit previews</span>
        </div>
      </footer>
    </div>
  );
}
