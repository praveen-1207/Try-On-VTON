"use client";

import Image from "next/image";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface CreatedStore {
  store_url: string;
  qr_code_data_url: string;
  store: { name: string; slug: string };
}

export function CreateTenantForm() {
  const [storeName, setStoreName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugEdited, setSlugEdited] = useState(false);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [created, setCreated] = useState<CreatedStore | null>(null);
  const [error, setError] = useState("");

  function onStoreNameChange(name: string) {
    setStoreName(name);
    if (!slugEdited) {
      setSlug(name.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, ""));
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");

    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";
      const response = await fetch(`${apiUrl}/api/v1/stores`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          store_name: storeName,
          slug,
          full_name: fullName,
          email,
          password,
        }),
      });
      const result = await response.json();
      if (!response.ok) {
        setError(result.error ?? "Could not create the store.");
        return;
      }
      setCreated(result);
    } catch (requestError) {
      console.error("Create store request failed.", requestError);
      setError("Backend unavailable. Start it in terminal 1 with npm run backend:dev.");
    } finally {
      setLoading(false);
    }
  }

  if (created) {
    return (
      <Card>
        <CardHeader><CardTitle>{created.store.name} is ready</CardTitle></CardHeader>
        <CardContent className="space-y-4 text-center">
          <p className="text-sm text-muted-foreground">
            Share this QR code. Customers can browse and try products without signing in.
          </p>
          <Image
            src={created.qr_code_data_url}
            alt={`QR code for ${created.store.name}`}
            width={256}
            height={256}
            className="mx-auto rounded-lg border border-border p-2"
            unoptimized
          />
          <a className="font-medium text-primary underline" href={created.store_url} target="_blank" rel="noreferrer">
            Open public store
          </a>
          <p className="break-all font-mono text-xs text-muted-foreground">{created.store_url}</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader><CardTitle>Create a store</CardTitle></CardHeader>
      <CardContent>
        <form className="space-y-4" onSubmit={handleSubmit}>
          <div className="space-y-2">
            <Label htmlFor="tenant-store-name">Store name</Label>
            <Input id="tenant-store-name" value={storeName} onChange={(event) => onStoreNameChange(event.target.value)} required minLength={2} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="tenant-store-slug">Public store URL name</Label>
            <Input id="tenant-store-slug" value={slug} onChange={(event) => { setSlug(event.target.value); setSlugEdited(true); }} required pattern="[a-z0-9]+(?:-[a-z0-9]+)*" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="tenant-owner-name">Owner name</Label>
            <Input id="tenant-owner-name" value={fullName} onChange={(event) => setFullName(event.target.value)} required minLength={2} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="tenant-owner-email">Owner email</Label>
            <Input id="tenant-owner-email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="tenant-owner-password">Owner password</Label>
            <Input id="tenant-owner-password" type="password" value={password} onChange={(event) => setPassword(event.target.value)} minLength={8} maxLength={72} required />
          </div>
          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          <Button className="w-full" disabled={loading}>
            {loading ? "Creating store..." : "Create store and QR code"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
