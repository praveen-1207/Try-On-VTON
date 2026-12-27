export interface Product {
  id: string;
  tenant_id: string;
  admin_id: string;
  name: string;
  description: string | null;
  category: string;
  subcategory?: string | null;
  category_id?: string | null;
  subcategory_id?: string | null;
  brand?: string | null;
  sku?: string | null;
  product_type?: string | null;
  price: number | null;
  original_price?: number | null;
  selling_price?: number | null;
  discount?: number | null;
  stock?: number | null;
  availability_status?: string | null;
  currency?: string;
  base_image_url: string;
  additional_image_urls?: string[];
  ai_product_image_url?: string | null;
  sizes?: { name: string; available: boolean }[];
  colors?: { name: string; available: boolean; hex?: string }[];
  color?: string | null;
  gender?: string | null;
  fabric?: string | null;
  material?: string | null;
  pattern?: string | null;
  fit_type?: string | null;
  occasion?: string | null;
  season?: string | null;
  tags?: string[];
  images?: { url: string; is_main: boolean; order: number }[];
  attributes?: Record<string, unknown>;
  metadata?: Record<string, unknown>;
  is_active: boolean;
  qr_code_uuid?: string;
  qr_code_image_url?: string | null;
  total_tryons?: number;
  created_at: string;
  updated_at: string;
}

export interface StoreInfo {
  logo_url?: string | null;
  name?: string;
  address?: string | null;
  contact_number?: string | null;
  whatsapp_number?: string | null;
  working_hours?: string | null;
}

export interface PaymentInfo {
  upi_id?: string | null;
  merchant_name?: string | null;
  account_holder_name?: string | null;
  bank_name?: string | null;
  account_number?: string | null;
  qr_code_url?: string | null;
  is_active?: boolean;
}

export interface TryOnSession {
  id: string;
  tenant_id: string;
  product_id: string;
  user_photo_url: string;
  generated_image_url?: string | null;
  status: "pending" | "processing" | "completed" | "failed";
  error_message?: string | null;
  user_session_id?: string | null;
  user_metadata?: Record<string, unknown>;
  processing_time_ms?: number | null;
  created_at: string;
  completed_at?: string | null;
}

export interface AuditLog {
  id: string;
  tenant_id?: string | null;
  actor_id: string;
  actor_type: "super_admin" | "admin" | "system";
  action: string;
  resource_type?: string | null;
  resource_id?: string | null;
  changes?: Record<string, unknown>;
  ip_address?: string | null;
  user_agent?: string | null;
  created_at: string;
}

export interface Tenant {
  id: string;
  name: string;
  slug: string;
  status: "active" | "trial" | "suspended" | "cancelled";
  plan_id?: string | null;
  billing_email?: string | null;
  settings?: Record<string, unknown>;
  store_info?: StoreInfo;
  payment_info?: PaymentInfo;
  usage_limits?: Record<string, unknown>;
  current_usage?: Record<string, unknown>;
  trial_ends_at?: string | null;
  subscription_starts_at?: string | null;
  subscription_ends_at?: string | null;
  created_at: string;
  updated_at: string;
}

export interface SuperAdmin {
  id: string;
  email: string;
  full_name: string;
  role: "super_admin" | "developer" | "support" | "billing_admin";
  permissions?: unknown[];
  last_login_at?: string | null;
  is_active?: boolean;
  created_at: string;
}

export interface Category {
  id: string;
  tenant_id?: string | null;
  name: string;
  description?: string | null;
  icon?: string | null;
  sort_order?: number;
  created_at: string;
}

export interface Subcategory {
  id: string;
  category_id: string;
  tenant_id?: string | null;
  name: string;
  sort_order?: number;
  created_at: string;
}

export interface PricingPlan {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  price_monthly: number;
  price_yearly: number;
  currency?: string;
  features?: Record<string, unknown>;
  is_active?: boolean;
  is_default?: boolean;
  created_at: string;
  updated_at: string;
}

export interface Admin {
  id: string;
  tenant_id: string;
  email: string;
  full_name: string;
  role: "tenant_owner" | "tenant_admin" | "tenant_editor" | "tenant_viewer";
  permissions?: Record<string, unknown>;
  is_primary_owner?: boolean;
  last_login_at?: string | null;
  is_active?: boolean;
  invited_by?: string | null;
  created_at: string;
  updated_at: string;
}

export interface GlobalAnalytics {
  id: string;
  date: string;
  total_tenants: number;
  active_tenants: number;
  total_tryons: number;
  total_products: number;
  total_admins: number;
  new_tenants: number;
  churned_tenants: number;
  mrr: number;
  arr: number;
  created_at: string;
}

export interface TenantAnalytics {
  id: string;
  tenant_id: string;
  date: string;
  total_tryons: number;
  successful_tryons: number;
  failed_tryons: number;
  unique_users: number;
  avg_processing_time_ms?: number | null;
  top_product_id?: string | null;
  revenue_impact?: number | null;
  created_at: string;
}

export interface BillingEvent {
  id: string;
  tenant_id: string;
  event_type: string;
  amount: number;
  currency: string;
  description?: string | null;
  metadata?: Record<string, unknown> | null;
  created_at: string;
}
