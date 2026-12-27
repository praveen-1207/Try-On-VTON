import { CreateTenantForm } from "@/components/super-admin/CreateTenantForm";

export default function CreateTenantPage() {
  return (
    <div className="space-y-6 max-w-2xl">
      <h1 className="font-heading text-[32px] font-semibold">Create Tenant</h1>
      <CreateTenantForm />
    </div>
  );
}
