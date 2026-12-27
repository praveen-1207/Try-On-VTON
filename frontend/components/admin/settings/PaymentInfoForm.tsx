"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { toast } from "sonner";
import type { Tenant } from "@/types";

interface PaymentInfoFormProps {
  tenant: Tenant;
  adminRole: string;
}

export function PaymentInfoForm({ tenant, adminRole }: PaymentInfoFormProps) {
  const paymentInfo = tenant.payment_info || {};
  const [upiId, setUpiId] = useState(paymentInfo.upi_id || "");
  const [merchantName, setMerchantName] = useState(paymentInfo.merchant_name || "");
  const [accountHolderName, setAccountHolderName] = useState(paymentInfo.account_holder_name || "");
  const [bankName, setBankName] = useState(paymentInfo.bank_name || "");
  const [accountNumber, setAccountNumber] = useState(paymentInfo.account_number || "");
  const [qrCodeUrl, setQrCodeUrl] = useState(paymentInfo.qr_code_url || "");
  const [isActive, setIsActive] = useState(paymentInfo.is_active !== false);
  const [loading, setLoading] = useState(false);

  const canEdit = adminRole !== "tenant_viewer";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canEdit) {
      toast.error("You do not have permission to edit payment settings");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          payment_info: {
            upi_id: upiId.trim() || null,
            merchant_name: merchantName.trim() || null,
            account_holder_name: accountHolderName.trim() || null,
            bank_name: bankName.trim() || null,
            account_number: accountNumber.trim() || null,
            qr_code_url: qrCodeUrl.trim() || null,
            is_active: isActive,
          },
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to update payment settings");
      toast.success("Payment settings updated");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Payment Settings</CardTitle>
        <CardDescription>
          Configure UPI and payment details shown on the customer payment QR page.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex items-center justify-between rounded-lg border border-border p-4">
            <div className="space-y-0.5">
              <Label htmlFor="paymentActive" className="text-base">Accept Payments</Label>
              <p className="text-sm text-muted-foreground">Show the payment page to customers.</p>
            </div>
            <Switch
              id="paymentActive"
              checked={isActive}
              onCheckedChange={setIsActive}
              disabled={!canEdit}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="upiId">UPI ID</Label>
            <Input
              id="upiId"
              value={upiId}
              onChange={(e) => setUpiId(e.target.value)}
              disabled={!canEdit}
              placeholder="boutique@upi"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="merchantName">Merchant Name</Label>
              <Input
                id="merchantName"
                value={merchantName}
                onChange={(e) => setMerchantName(e.target.value)}
                disabled={!canEdit}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="accountHolderName">Account Holder Name</Label>
              <Input
                id="accountHolderName"
                value={accountHolderName}
                onChange={(e) => setAccountHolderName(e.target.value)}
                disabled={!canEdit}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="bankName">Bank Name (optional)</Label>
              <Input
                id="bankName"
                value={bankName}
                onChange={(e) => setBankName(e.target.value)}
                disabled={!canEdit}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="accountNumber">Account Number (optional)</Label>
              <Input
                id="accountNumber"
                value={accountNumber}
                onChange={(e) => setAccountNumber(e.target.value)}
                disabled={!canEdit}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="qrCodeUrl">Payment QR Code URL (optional)</Label>
            <Input
              id="qrCodeUrl"
              value={qrCodeUrl}
              onChange={(e) => setQrCodeUrl(e.target.value)}
              disabled={!canEdit}
              placeholder="https://..."
            />
            <p className="text-xs text-muted-foreground">
              Leave blank to generate a QR code automatically from the UPI ID.
            </p>
          </div>

          <Button type="submit" disabled={loading || !canEdit}>
            {loading ? "Saving..." : "Save Payment Settings"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
