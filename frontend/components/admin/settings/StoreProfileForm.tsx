"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { toast } from "sonner";
import type { Tenant } from "@/types";
import { Copy, ExternalLink } from "lucide-react";

interface StoreProfileFormProps {
  tenant: Tenant;
  logoUrl: string;
  brandColor: string;
  adminRole: string;
}

export function StoreProfileForm({
  tenant,
  logoUrl,
  brandColor,
  adminRole,
}: StoreProfileFormProps) {
  const [name, setName] = useState(tenant.name);
  const [billingEmail, setBillingEmail] = useState(tenant.billing_email || "");
  const [logo, setLogo] = useState(logoUrl);
  const [color, setColor] = useState(brandColor);
  const [loading, setLoading] = useState(false);

  const storeInfo = tenant.store_info || {};
  const [address, setAddress] = useState(storeInfo.address || "");
  const [contactNumber, setContactNumber] = useState(storeInfo.contact_number || "");
  const [whatsappNumber, setWhatsappNumber] = useState(storeInfo.whatsapp_number || "");
  const [workingHours, setWorkingHours] = useState(storeInfo.working_hours || "");
  const [storeName, setStoreName] = useState(storeInfo.name || "");

  const canEdit = adminRole !== "tenant_viewer";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canEdit) {
      toast.error("You do not have permission to edit store settings");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          billing_email: billingEmail.trim(),
          logo_url: logo.trim(),
          brand_color: color.trim(),
          store_info: {
            name: storeName.trim() || tenant.name,
            logo_url: logo.trim(),
            address: address.trim() || null,
            contact_number: contactNumber.trim() || null,
            whatsapp_number: whatsappNumber.trim() || null,
            working_hours: workingHours.trim() || null,
          },
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to update store");
      toast.success("Store profile updated");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Store Profile</CardTitle>
        <CardDescription>
          Manage your store name, branding, contact details and address.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="rounded-lg border border-border p-4 space-y-2 bg-muted">
          <Label className="text-sm font-medium">Customer Storefront Link</Label>
          <div className="flex gap-2">
            <Input
              readOnly
              value={`${process.env.NEXT_PUBLIC_APP_URL || ""}/store/${tenant.slug}`}
              className="bg-white"
            />
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                navigator.clipboard.writeText(`${process.env.NEXT_PUBLIC_APP_URL || ""}/store/${tenant.slug}`);
                toast.success("Customer page link copied");
              }}
            >
              <Copy className="h-4 w-4" />
            </Button>
            <a
              href={`${process.env.NEXT_PUBLIC_APP_URL || ""}/store/${tenant.slug}`}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Open storefront"
              className="inline-flex h-8 items-center rounded-full border border-border px-3 hover:bg-muted"
            >
              <ExternalLink className="h-4 w-4" />
            </a>
          </div>
          <p className="text-xs text-muted-foreground">
            Share this link with customers. They can browse all your products and images.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="storeName">Store Name</Label>
            <Input
              id="storeName"
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={!canEdit}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="displayName">Display Name (optional)</Label>
            <Input
              id="displayName"
              value={storeName}
              onChange={(e) => setStoreName(e.target.value)}
              disabled={!canEdit}
              placeholder="Shown on customer-facing pages"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="billingEmail">Billing Email</Label>
            <Input
              id="billingEmail"
              type="email"
              value={billingEmail}
              onChange={(e) => setBillingEmail(e.target.value)}
              disabled={!canEdit}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="contactNumber">Contact Number</Label>
              <Input
                id="contactNumber"
                value={contactNumber}
                onChange={(e) => setContactNumber(e.target.value)}
                disabled={!canEdit}
                placeholder="+91..."
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="whatsappNumber">WhatsApp Number</Label>
              <Input
                id="whatsappNumber"
                value={whatsappNumber}
                onChange={(e) => setWhatsappNumber(e.target.value)}
                disabled={!canEdit}
                placeholder="+91..."
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="workingHours">Working Hours</Label>
            <Input
              id="workingHours"
              value={workingHours}
              onChange={(e) => setWorkingHours(e.target.value)}
              disabled={!canEdit}
              placeholder="Mon-Sat 10:00 AM - 9:00 PM"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="address">Store Address</Label>
            <Textarea
              id="address"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              disabled={!canEdit}
              placeholder="Full store address for directions"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="logoUrl">Logo URL</Label>
            <Input
              id="logoUrl"
              value={logo}
              onChange={(e) => setLogo(e.target.value)}
              disabled={!canEdit}
              placeholder="https://..."
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="brandColor">Brand Color</Label>
            <div className="flex items-center gap-2">
              <Input
                id="brandColor"
                type="color"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                disabled={!canEdit}
                className="h-10 w-14 p-1"
              />
              <Input
                value={color}
                onChange={(e) => setColor(e.target.value)}
                disabled={!canEdit}
              />
            </div>
          </div>
          <Button type="submit" disabled={loading || !canEdit}>
            {loading ? "Saving..." : "Save Store Profile"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
