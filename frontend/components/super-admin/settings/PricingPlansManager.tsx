"use client";
import type { PricingPlan } from "@/types";
export function PricingPlansManager({ plans }: { plans: PricingPlan[] }) {
  return <div className="rounded-lg border p-4 text-sm">{plans.length} pricing plans</div>;
}
