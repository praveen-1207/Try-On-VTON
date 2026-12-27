"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import QRCodeLib from "qrcode";
import { CurrencySelector } from "@/components/shared/CurrencySelector";
import { CurrencyDisplay } from "@/components/shared/CurrencyDisplay";
import { ArrowLeft, Phone, MessageCircle, Download, CreditCard, Store } from "lucide-react";
import type { StoreInfo, PaymentInfo } from "@/types";

interface PaymentPageClientProps {
  tenant: {
    id: string;
    name: string;
    slug: string;
    settings: { brand_color?: string } | null;
    store_info: StoreInfo;
    payment_info: PaymentInfo;
  };
  productId?: string;
  productName?: string;
  amount: number | null;
  currency?: string;
}

export function PaymentPageClient({
  tenant,
  productId,
  productName,
  amount,
  currency = "INR",
}: PaymentPageClientProps) {
  const payment = tenant.payment_info;
  const store = tenant.store_info;
  const brandColor = tenant.settings?.brand_color || "#77561E";
  const [generatedQr, setGeneratedQr] = useState<string | null>(null);

  const upiUrl = payment.upi_id
    ? `upi://pay?pa=${encodeURIComponent(payment.upi_id)}${
        amount && currency.toUpperCase() === "INR" ? `&am=${amount}&cu=INR` : ""
      }&pn=${encodeURIComponent(payment.merchant_name || tenant.name || "")}`
    : "";

  useEffect(() => {
    if (upiUrl && !payment.qr_code_url) {
      QRCodeLib.toDataURL(upiUrl, { width: 256, margin: 2, color: { dark: "#000000", light: "#ffffff" } })
        .then(setGeneratedQr)
        .catch(() => setGeneratedQr(null));
    }
  }, [upiUrl, payment.qr_code_url]);

  const maskedAccount = payment.account_number
    ? "****" + payment.account_number.slice(-4)
    : null;

  const storeName = payment.merchant_name || store.name || tenant.name;
  const backHref = productId ? `/product/${productId}` : `/store/${tenant.slug}`;
  const qr = payment.qr_code_url || generatedQr;
  const outline = "flex-1 h-12 px-4 flex items-center justify-center gap-2 rounded-full border border-border bg-card text-sm font-bold whitespace-nowrap hover:border-primary";
  const label = "text-xs font-bold uppercase text-muted-foreground";

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="bg-card border-b border-border px-4 py-3">
        <div className="max-w-3xl mx-auto flex items-center justify-between gap-2">
          <Link href={backHref} className="h-10 px-3 flex items-center gap-2 rounded-full border border-border bg-muted text-sm font-bold">
            <ArrowLeft className="h-4 w-4" /> Back
          </Link>
          <h1 className="font-sans text-base font-bold">Payment</h1>
          <CurrencySelector className="w-[110px]" />
        </div>
      </header>

      <main className="max-w-lg mx-auto px-4 py-8 space-y-6">
        <section className="text-center space-y-2">
          <div className="relative w-16 h-16 mx-auto rounded-full overflow-hidden bg-primary text-primary-foreground flex items-center justify-center font-heading text-2xl font-semibold">
            {store.logo_url ? <Image src={store.logo_url} alt={storeName} fill className="object-cover" /> : (storeName || "B").charAt(0).toUpperCase()}
          </div>
          <h2 className="font-heading text-2xl font-semibold">{storeName}</h2>
          {payment.is_active === false && <p className="text-sm font-bold text-destructive">Payments paused</p>}
        </section>

        <section className="rounded-xl bg-[#32302B] text-[#F5F0E8] p-6 text-center space-y-2">
          <p className="text-sm">{productName ? `Pay for ${productName}` : "Total amount"}</p>
          {amount !== null ? (
            <>
              <p className="font-heading text-[44px] leading-[52px] font-semibold text-[#ECBF7D] tabular-nums">
                <CurrencyDisplay amount={amount} sourceCurrency={currency} />
              </p>
              <p className="text-xs font-bold">{currency.toUpperCase() === "INR" ? "Charged in INR" : "Ask the store for the amount in rupees before paying."}</p>
            </>
          ) : (
            <p className="font-bold">Enter the amount in your payment app</p>
          )}
        </section>

        <section className="bg-card border border-border rounded-xl p-6 text-center space-y-4">
          <h3 className="font-heading text-2xl font-semibold">Scan to pay</h3>
          {qr ? (
            <div className="relative w-56 h-56 mx-auto rounded-lg overflow-hidden border border-border bg-white">
              <Image src={qr} alt="Payment QR code" fill className="object-contain p-3" unoptimized={!payment.qr_code_url} />
            </div>
          ) : (
            <p className="py-12 rounded-lg bg-muted text-sm text-muted-foreground">No QR code available</p>
          )}
          {upiUrl && (
            <a href={upiUrl} className="h-12 flex items-center justify-center gap-2 rounded-full text-white text-sm font-bold" style={{ backgroundColor: brandColor }}>
              <CreditCard className="h-4 w-4" /> Open payment app
            </a>
          )}
          {qr && (
            <a href={qr} download={`payment-qr-${tenant.slug}.png`} className="inline-flex items-center gap-2 text-sm font-bold text-primary">
              <Download className="h-4 w-4" /> Download QR
            </a>
          )}
        </section>

        <section className="space-y-2">
          <h3 className={label}>Accepted payment methods</h3>
          <div className="flex flex-wrap gap-2">
            {["UPI", "Google Pay", "PhonePe", "Paytm", "BHIM"].map((method) => (
              <span key={method} className="px-3 py-1 rounded-full border border-border bg-card text-xs font-bold">{method}</span>
            ))}
          </div>
        </section>

        <section className="bg-card border border-border rounded-lg p-4 space-y-2">
          <h3 className={label}>Payment details</h3>
          <div className="text-sm">
            {payment.upi_id && <DetailRow label="UPI ID" value={payment.upi_id} mono />}
            {payment.account_holder_name && <DetailRow label="Account holder" value={payment.account_holder_name} />}
            {payment.merchant_name && <DetailRow label="Merchant name" value={payment.merchant_name} />}
            {payment.bank_name && <DetailRow label="Bank name" value={payment.bank_name} />}
            {maskedAccount && <DetailRow label="Account number" value={maskedAccount} mono />}
          </div>
        </section>

        <section className="bg-muted border border-border rounded-lg p-4 space-y-2">
          <h3 className={label}>How to pay</h3>
          <ol className="list-decimal list-inside space-y-1 text-sm">
            <li>Scan the QR code or tap Open payment app.</li>
            <li>Check that the name is {storeName} before paying.</li>
            <li>Enter the amount if it isn’t filled in.</li>
            <li>Complete the payment in your app.</li>
            <li>Show the payment confirmation to the store staff.</li>
          </ol>
        </section>

        <div className="flex flex-wrap gap-2">
          {store.contact_number && (
            <a href={`tel:${store.contact_number}`} className={outline}><Phone className="h-4 w-4" /> Call store</a>
          )}
          {store.whatsapp_number && (
            <a href={`https://wa.me/${store.whatsapp_number.replace(/\D/g, "")}`} target="_blank" rel="noreferrer" className={outline}><MessageCircle className="h-4 w-4" /> WhatsApp</a>
          )}
          <Link href={`/store/${tenant.slug}`} className={outline}><Store className="h-4 w-4" /> Return to store</Link>
        </div>
      </main>
    </div>
  );
}

function DetailRow({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="flex justify-between gap-3 py-2 border-b border-border last:border-0">
      <span className="text-muted-foreground">{label}</span>
      <span className={`text-right break-all ${mono ? "font-mono" : "font-bold"}`}>{value}</span>
    </div>
  );
}
