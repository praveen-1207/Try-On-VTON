import Link from "next/link";
import { Shirt, QrCode, BarChart3, ShieldCheck, Camera, Sparkles } from "lucide-react";

const steps = [
  [QrCode, "Scan or browse a garment", "Each product has its own QR code. Shoppers scan the tag or pick a piece in your storefront."],
  [Camera, "Upload a photo", "One full-length photo, with no app to install or account to create."],
  [Sparkles, "See it and pay", "AI shows the garment on the shopper, who can then pay with a UPI app."],
] as const;

const features = [
  [Shirt, "Product catalog", "Manage garments, sizes and prices in one place."],
  [QrCode, "QR experiences", "Generate QR codes so customers can try products on their phones."],
  [BarChart3, "Analytics", "Track try-ons and engagement across stores."],
  [ShieldCheck, "Admin controls", "Separate super admin and store portals with role-based access."],
] as const;

const primary = "inline-flex h-12 items-center rounded-full bg-primary px-6 text-sm font-bold text-primary-foreground";
const outline = "inline-flex h-12 items-center rounded-full border border-border bg-card px-6 text-sm font-bold";
const wrap = "mx-auto max-w-7xl px-4 sm:px-6";

function Cards({ items }: { items: typeof steps | typeof features }) {
  return items.map(([Icon, title, text]) => (
    <div key={title} className="rounded-lg border border-border bg-card p-6 space-y-3">
      <Icon className="size-7 text-primary" />
      <h3 className="font-sans text-lg font-bold">{title}</h3>
      <p className="text-sm text-muted-foreground">{text}</p>
    </div>
  ));
}

export default function Home() {
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card">
        <div className={`${wrap} flex h-16 items-center justify-between`}>
          <Link href="/" className="font-heading text-2xl font-semibold">TryIt</Link>
          <Link href="/auth/login" className={outline}>Sign in</Link>
        </div>
      </header>
      <main>
        <section className={`${wrap} py-16 sm:py-24 text-center space-y-6`}>
          <h1 className="font-heading text-[32px] sm:text-[44px] font-semibold tracking-tight">Virtual try-on for every modern retailer</h1>
          <p className="mx-auto max-w-2xl text-muted-foreground">Let shoppers see garments on themselves before they buy, in store through QR tags or online through your storefront.</p>
          <Link href="/auth/signup" className={primary}>Start 14-day free trial</Link>
        </section>
        <section className="border-y border-border bg-muted py-12">
          <div className={`${wrap} space-y-6`}>
            <h2 className="font-heading text-[32px] font-semibold">How TryIt works</h2>
            <div className="grid gap-4 md:grid-cols-3"><Cards items={steps} /></div>
          </div>
        </section>
        <section className={`${wrap} py-12 space-y-6`}>
          <h2 className="font-heading text-[32px] font-semibold">Built for fashion retail</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"><Cards items={features} /></div>
        </section>
      </main>
      <footer className="border-t border-border bg-muted py-6 text-center text-sm text-muted-foreground">
        © {new Date().getFullYear()} TryIt. All rights reserved.
      </footer>
    </div>
  );
}
