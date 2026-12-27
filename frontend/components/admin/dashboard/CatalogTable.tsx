"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { QrCode } from "lucide-react";
import { Input } from "@/components/ui/input";
import { CurrencyDisplay } from "@/components/shared/CurrencyDisplay";
import type { Product } from "@/types";

export function CatalogTable({ products, tenantSlug }: { products: Product[]; tenantSlug: string }) {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const rows = products.filter(
    (p) => p.name.toLowerCase().includes(search.toLowerCase()) && (status === "all" || p.is_active === (status === "active"))
  );

  return (
    <section className="rounded-xl border border-border bg-card p-4 sm:p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-heading text-2xl font-semibold">Product catalog and QR codes</h2>
        <div className="flex gap-2">
          <Input aria-label="Filter products" placeholder="Filter products…" value={search} onChange={(e) => setSearch(e.target.value)} />
          <select aria-label="Status" value={status} onChange={(e) => setStatus(e.target.value)} className="rounded-full border border-border bg-muted px-3 text-xs font-bold">
            <option value="all">All statuses</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm whitespace-nowrap">
          <thead>
            <tr className="border-b border-border text-left text-xs text-muted-foreground">
              {["Garment", "Category", "Price", "Try-ons", "Status", "QR code"].map((h) => (
                <th key={h} className="py-2 pr-4 font-bold">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((p) => (
              <tr key={p.id} className="border-b border-border last:border-0">
                <td className="py-3 pr-4">
                  <Link href={`/${tenantSlug}/products/${p.id}`} className="flex items-center gap-2 font-bold hover:text-primary">
                    <span className="relative h-12 w-10 shrink-0 overflow-hidden rounded-sm bg-muted">
                      <Image src={p.base_image_url} alt="" fill className="object-cover" />
                    </span>
                    {p.name}
                  </Link>
                </td>
                <td className="pr-4 text-muted-foreground">{p.category}</td>
                <td className="pr-4 font-bold tabular-nums">
                  {p.price != null ? <CurrencyDisplay amount={p.price} sourceCurrency={p.currency || "INR"} /> : "—"}
                </td>
                <td className="pr-4 font-mono">{p.total_tryons || 0}</td>
                <td className="pr-4">
                  <span className={`rounded-full px-3 py-1 text-xs font-bold ${p.is_active ? "bg-secondary text-secondary-foreground" : "bg-muted text-muted-foreground"}`}>
                    {p.is_active ? "Active" : "Inactive"}
                  </span>
                </td>
                <td>
                  {p.qr_code_image_url ? (
                    <a href={p.qr_code_image_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 rounded-full border border-border bg-muted px-3 py-1 text-xs font-bold">
                      <QrCode className="h-3 w-3" /> Open
                    </a>
                  ) : "—"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {rows.length === 0 && <p className="py-8 text-center text-sm text-muted-foreground">No products match.</p>}
      </div>
    </section>
  );
}
