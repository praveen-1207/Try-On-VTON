"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import Image from "next/image";

export function SignupForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [storeName, setStoreName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugEdited, setSlugEdited] = useState(false);
  const [loading, setLoading] = useState(false);
  const [createdStore, setCreatedStore] = useState<{
    url: string;
    qr: string;
    slug: string;
  } | null>(null);
  const [productName, setProductName] = useState("");
  const [productCategory, setProductCategory] = useState("");
  const [productImageUrl, setProductImageUrl] = useState("");
  const [productPrice, setProductPrice] = useState("");
  const [productLoading, setProductLoading] = useState(false);
  const [productError, setProductError] = useState("");
  const [productQr, setProductQr] = useState<{ url: string; qr: string } | null>(null);

  function generateSlug(name: string) {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const finalSlug = slug || generateSlug(storeName);
    if (!finalSlug) {
      toast.error("Add a valid store name before continuing.");
      return;
    }
    setLoading(true);

    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";
      const res = await fetch(`${apiUrl}/api/v1/stores`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          password,
          full_name: fullName,
          store_name: storeName,
          slug: finalSlug,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        toast.error(data.error || "Store creation failed");
        return;
      }

      setCreatedStore({
        url: data.store_url,
        qr: data.qr_code_data_url,
        slug: data.store.slug,
      });
      toast.success("Your store and QR code are ready.");
    } catch (error) {
      console.error("Store registration request failed.", error);
      toast.error("Could not reach the backend. Start it with npm run backend:dev.");
    } finally {
      setLoading(false);
    }
  }

  async function handleAddProduct(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!createdStore) return;
    setProductLoading(true);
    setProductError("");

    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";
      const response = await fetch(
        `${apiUrl}/api/v1/stores/${encodeURIComponent(createdStore.slug)}/products`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            owner_email: email,
            owner_password: password,
            name: productName,
            category: productCategory,
            base_image_url: productImageUrl,
            price: productPrice ? Number(productPrice) : null,
            currency: "INR",
          }),
        },
      );
      const data = await response.json();
      if (!response.ok) {
        setProductError(data.error || "Could not add this product.");
        return;
      }
      setProductQr({ url: data.try_on_url, qr: data.qr_code_data_url });
      toast.success("Product added with its own try-on QR code.");
    } catch (error) {
      console.error("Product creation request failed.", error);
      setProductError("Could not reach the backend. Start it with npm run backend:dev.");
    } finally {
      setProductLoading(false);
    }
  }

  if (createdStore) {
    return (
      <div className="space-y-6 rounded-xl border border-border bg-card p-8 text-center">
        <h2 className="font-heading text-2xl font-semibold">Your store is ready</h2>
        <p className="text-sm text-muted-foreground">
          Customers can scan this QR code to open your public store. No shopper login is needed.
        </p>
        <Image
          src={createdStore.qr}
          alt={`QR code for ${storeName}`}
          width={256}
          height={256}
          className="mx-auto rounded-lg border border-border p-2"
          unoptimized
        />
        <a
          href={createdStore.url}
          target="_blank"
          rel="noreferrer"
          className="inline-flex h-11 items-center rounded-full bg-primary px-5 font-bold text-primary-foreground"
        >
          Open public store
        </a>
        <p className="break-all font-mono text-xs text-muted-foreground">{createdStore.url}</p>
        <form className="space-y-4 border-t border-border pt-5 text-left" onSubmit={handleAddProduct}>
          <h3 className="text-center font-heading text-xl font-semibold">Add your first product</h3>
          <p className="text-center text-sm text-muted-foreground">
            Add a product image URL to create a separate QR that opens guest try-on directly.
          </p>
          <div className="space-y-2">
            <Label htmlFor="firstProductName">Product name</Label>
            <Input id="firstProductName" value={productName} onChange={(event) => setProductName(event.target.value)} required minLength={2} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="firstProductCategory">Category</Label>
            <Input id="firstProductCategory" value={productCategory} onChange={(event) => setProductCategory(event.target.value)} required placeholder="Dress, shirt, jacket..." />
          </div>
          <div className="space-y-2">
            <Label htmlFor="firstProductImage">Product image URL (HTTPS)</Label>
            <Input id="firstProductImage" type="url" value={productImageUrl} onChange={(event) => setProductImageUrl(event.target.value)} required placeholder="https://..." />
          </div>
          <div className="space-y-2">
            <Label htmlFor="firstProductPrice">Price in INR (optional)</Label>
            <Input id="firstProductPrice" type="number" min="0" step="0.01" value={productPrice} onChange={(event) => setProductPrice(event.target.value)} />
          </div>
          {productError && <p role="alert" className="text-sm text-destructive">{productError}</p>}
          <Button className="w-full" disabled={productLoading}>
            {productLoading ? "Adding product..." : "Add product and create try-on QR"}
          </Button>
        </form>
        {productQr && (
          <div className="space-y-3 border-t border-border pt-5">
            <h3 className="font-heading text-lg font-semibold">Product QR is ready</h3>
            <Image src={productQr.qr} alt={`Try-on QR for ${productName}`} width={220} height={220} className="mx-auto rounded-lg border border-border p-2" unoptimized />
            <a href={productQr.url} target="_blank" rel="noreferrer" className="text-sm font-medium text-primary underline">
              Open guest try-on
            </a>
          </div>
        )}
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5 bg-card p-8 rounded-xl border border-border">
      <div className="space-y-2">
        <Label htmlFor="fullName">Full name</Label>
        <Input
          id="fullName"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          required
          placeholder="Jane Doe"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="storeName">Store name</Label>
        <Input
          id="storeName"
          value={storeName}
          onChange={(e) => {
            setStoreName(e.target.value);
            if (!slugEdited) setSlug(generateSlug(e.target.value));
          }}
          required
          placeholder="My Boutique"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="slug">Store slug</Label>
        <Input
          id="slug"
          value={slug}
          onChange={(e) => {
            setSlug(e.target.value);
            setSlugEdited(true);
          }}
          required
          placeholder="my-boutique"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          placeholder="you@company.com"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="password">Password</Label>
        <Input
          id="password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          minLength={8}
          maxLength={72}
        />
      </div>

      <Button type="submit" className="w-full h-11 font-bold" disabled={loading}>
        {loading ? "Creating account..." : "Create store"}
      </Button>
    </form>
  );
}
