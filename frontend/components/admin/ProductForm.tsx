"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { Product } from "@/types";
import { SearchableSelect } from "./SearchableSelect";
import {
  ProductImageManager,
  ProductImageItem,
} from "./ProductImageManager";
import { ProductPreviewCard } from "./ProductPreviewCard";
import { Save } from "lucide-react";
import { createProduct } from "@/app/(admin)/[tenant_slug]/products/actions";
import { cn } from "@/lib/utils";

interface ProductFormProps {
  tenantSlug: string;
  product?: Product;
  mode?: "create" | "edit";
}

const CATEGORIES = ["Men", "Women", "Kids"];
const SUBCATEGORIES: Record<string, string[]> = {
  Men: ["Top", "Bottom", "Ethnic Wear", "Full Set"],
  Women: ["Top", "Bottom", "Ethnic Wear", "Full Set"],
  Kids: ["Top", "Bottom", "Ethnic Wear", "Full Set"],
};

const SIZE_OPTIONS = ["XS", "S", "M", "L", "XL", "XXL"];
const PRODUCT_TYPE_OPTIONS = ["Clothing", "Accessories", "Footwear"];
const STATUS_OPTIONS = [
  { value: "in_stock", label: "In Stock" },
  { value: "out_of_stock", label: "Out of Stock" },
  { value: "low_stock", label: "Low Stock" },
];

interface FormState {
  name: string;
  description: string;
  brand: string;
  sku: string;
  category: string;
  subcategory: string;
  productType: string;
  originalPrice: string;
  sellingPrice: string;
  discount: string;
  stock: string;
  availabilityStatus: string;
  gender: string;
  fabric: string;
  color: string;
  pattern: string;
  fitType: string;
  occasion: string;
  season: string;
  sizes: string[];
  colors: { name: string; hex?: string; available?: boolean }[];
  tags: string[];
  images: ProductImageItem[];
  isActive: boolean;
}

const initialForm: FormState = {
  name: "",
  description: "",
  brand: "",
  sku: "",
  category: "",
  subcategory: "",
  productType: "Clothing",
  originalPrice: "",
  sellingPrice: "",
  discount: "",
  stock: "",
  availabilityStatus: "in_stock",
  gender: "",
  fabric: "",
  color: "",
  pattern: "",
  fitType: "",
  occasion: "",
  season: "",
  sizes: [],
  colors: [],
  tags: [],
  images: [],
  isActive: true,
};

function toNumber(value: string) {
  const num = parseFloat(value);
  return Number.isNaN(num) ? undefined : num;
}

export function ProductForm({ tenantSlug, product, mode = "create" }: ProductFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState<FormState>(() => {
    if (!product) return initialForm;
    return {
      name: product.name || "",
      description: product.description || "",
      brand: product.brand || "",
      sku: product.sku || "",
      category: product.category || "",
      subcategory: product.subcategory || "",
      productType: product.product_type || "Clothing",
      originalPrice: product.original_price?.toString() || "",
      sellingPrice: product.selling_price?.toString() || product.price?.toString() || "",
      discount: product.discount?.toString() || "",
      stock: product.stock?.toString() || "",
      availabilityStatus: product.availability_status || "in_stock",
      gender: product.gender || "",
      fabric: product.fabric || "",
      color: product.color || "",
      pattern: product.pattern || "",
      fitType: product.fit_type || "",
      occasion: product.occasion || "",
      season: product.season || "",
      sizes: (product.sizes || []).filter((s) => s.available).map((s) => s.name),
      colors: product.colors || [],
      tags: product.tags || [],
      images: (product.images || []).map((img, idx) => ({
        ...img,
        order: img.order ?? idx,
      })),
      isActive: product.is_active,
    };
  });

  const subcategoryOptions = useMemo(
    () => (form.category ? SUBCATEGORIES[form.category] || [] : []),
    [form.category]
  );

  const categoryOptions = useMemo(
    () => CATEGORIES.map((c) => ({ value: c, label: c })),
    []
  );

  const subcategorySelectOptions = useMemo(
    () => [
      { value: "", label: "Select subcategory", disabled: !form.category },
      ...subcategoryOptions.map((s) => ({ value: s, label: s })),
    ],
    [subcategoryOptions, form.category]
  );

  function updateField<K extends keyof FormState>(key: K, value: FormState[K] | null) {
    if (value === null) return;
    setForm((prev) => ({ ...prev, [key]: value as FormState[K] }));
  }

  function handleCategoryChange(value: string) {
    setForm((prev) => ({
      ...prev,
      category: value,
      subcategory: "",
    }));
  }

  function toggleSize(size: string) {
    setForm((prev) => ({
      ...prev,
      sizes: prev.sizes.includes(size)
        ? prev.sizes.filter((s) => s !== size)
        : [...prev.sizes, size].sort(
            (a, b) => SIZE_OPTIONS.indexOf(a) - SIZE_OPTIONS.indexOf(b)
          ),
    }));
  }

  function validate() {
    if (!form.name.trim()) return "Product name is required";
    if (!form.category) return "Category is required";
    if (!form.subcategory) return "Subcategory is required";
    if (form.images.length === 0) return "At least one product image is required";
    if (toNumber(form.sellingPrice) === null && toNumber(form.originalPrice) === null) {
      return "Selling price or original price is required";
    }
    return null;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const error = validate();
    if (error) {
      toast.error(error);
      return;
    }
    setLoading(true);
    try {
      const categoryName = form.category;
      const subcategoryName = form.subcategory;
      const originalPrice = toNumber(form.originalPrice);
      const sellingPrice = toNumber(form.sellingPrice);
      const discount =
        toNumber(form.discount) ??
        (originalPrice && sellingPrice
          ? Math.round(((originalPrice - sellingPrice) / originalPrice) * 100)
          : 0);

      const payload = {
        name: form.name.trim(),
        description: form.description.trim(),
        category: categoryName,
        subcategory: subcategoryName,
        brand: form.brand.trim() || null,
        sku: form.sku.trim() || null,
        product_type: form.productType,
        price: sellingPrice ?? originalPrice,
        original_price: originalPrice,
        selling_price: sellingPrice,
        discount: Math.max(0, Math.min(100, discount || 0)),
        stock: toNumber(form.stock) ?? 0,
        availability_status: form.availabilityStatus,
        base_image_url: form.images.find((i) => i.is_main)?.url || form.images[0].url,
        additional_image_urls: form.images.filter((i) => !i.is_main).map((i) => i.url),
        sizes: SIZE_OPTIONS.map((name) => ({
          name,
          available: form.sizes.includes(name),
        })),
        colors: form.colors,
        gender: form.gender || null,
        fabric: form.fabric || null,
        material: form.fabric || null,
        pattern: form.pattern || null,
        fit_type: form.fitType || null,
        occasion: form.occasion || null,
        season: form.season || null,
        tags: form.tags,
        images: form.images.map((img, idx) => ({ ...img, order: idx })),
        attributes: {
          fit_type: form.fitType,
          season: form.season,
          gender: form.gender,
        },
        is_active: form.isActive,
      };

      if (mode === "edit" && product) {
        const res = await fetch(`/api/admin/products/${product.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (!res.ok) {
          const data = (await res.json()) as { error?: string };
          throw new Error(data.error || "Failed to update product");
        }
      } else {
        await createProduct({
          name: payload.name,
          description: payload.description,
          category: payload.category,
          subcategory: payload.subcategory,
          brand: payload.brand || undefined,
          sku: payload.sku || undefined,
          product_type: payload.product_type,
          price: payload.price,
          original_price: payload.original_price,
          selling_price: payload.selling_price,
          discount: payload.discount,
          stock: payload.stock,
          availability_status: payload.availability_status,
          base_image_url: payload.base_image_url,
          additional_image_urls: payload.additional_image_urls,
          sizes: payload.sizes,
          colors: payload.colors,
          gender: payload.gender || undefined,
          fabric: payload.fabric || undefined,
          material: payload.material || undefined,
          pattern: payload.pattern || undefined,
          fit_type: payload.fit_type || undefined,
          occasion: payload.occasion || undefined,
          season: payload.season || undefined,
          tags: payload.tags,
          images: payload.images,
          attributes: payload.attributes,
        });
      }

      toast.success(mode === "create" ? "Product created" : "Product updated");
      router.push(`/${tenantSlug}/products`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save product");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid gap-6 2xl:grid-cols-[2fr_1fr]">
        <Card>
          <CardHeader>
            <CardTitle>Product Information</CardTitle>
            <CardDescription>Upload images, set pricing, sizing, and enter product details.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid gap-6 xl:grid-cols-[1fr_1.5fr]">
              <div className="space-y-6">
                <ProductImageManager
                  images={form.images}
                  onChange={(images) => updateField("images", images)}
                />

                <div className="space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="originalPrice">Original Price *</Label>
                      <Input
                        id="originalPrice"
                        type="number"
                        step="0.01"
                        min="0"
                        value={form.originalPrice}
                        onChange={(e) => updateField("originalPrice", e.target.value)}
                        placeholder="0.00"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="sellingPrice">Selling Price *</Label>
                      <Input
                        id="sellingPrice"
                        type="number"
                        step="0.01"
                        min="0"
                        value={form.sellingPrice}
                        onChange={(e) => updateField("sellingPrice", e.target.value)}
                        placeholder="0.00"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="discount">Discount (%)</Label>
                      <Input
                        id="discount"
                        type="number"
                        step="0.01"
                        min="0"
                        max="100"
                        value={form.discount}
                        onChange={(e) => updateField("discount", e.target.value)}
                        placeholder="0"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="stock">Stock Quantity</Label>
                      <Input
                        id="stock"
                        type="number"
                        min="0"
                        value={form.stock}
                        onChange={(e) => updateField("stock", e.target.value)}
                        placeholder="0"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Availability Status</Label>
                    <Select
                      value={form.availabilityStatus || ""}
                      onValueChange={(v) => updateField("availabilityStatus", v)}
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                      <SelectContent>
                        {STATUS_OPTIONS.map((s) => (
                          <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>Size Multi Select</Label>
                    <div className="flex flex-wrap gap-2">
                      {SIZE_OPTIONS.map((size) => (
                        <button
                          key={size}
                          type="button"
                          onClick={() => toggleSize(size)}
                          className={cn(
                            "rounded-full border px-4 py-1.5 text-sm font-medium transition-colors",
                            form.sizes.includes(size)
                              ? "border-primary bg-primary text-primary-foreground"
                              : "border-input bg-background hover:bg-accent"
                          )}
                        >
                          {size}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2 sm:col-span-2">
                    <Label htmlFor="name">Product Name *</Label>
                    <Input
                      id="name"
                      value={form.name}
                      onChange={(e) => updateField("name", e.target.value)}
                      placeholder="e.g. Black Cotton Shirt"
                      required
                    />
                  </div>
                  <div className="space-y-2 sm:col-span-2">
                    <Label htmlFor="description">Description</Label>
                    <Textarea
                      id="description"
                      value={form.description}
                      onChange={(e) => updateField("description", e.target.value)}
                      placeholder="Describe the product..."
                      rows={2}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="brand">Brand Name</Label>
                    <Input
                      id="brand"
                      value={form.brand}
                      onChange={(e) => updateField("brand", e.target.value)}
                      placeholder="e.g. Allen Solly"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="sku">SKU / Product ID</Label>
                    <Input
                      id="sku"
                      value={form.sku}
                      onChange={(e) => updateField("sku", e.target.value)}
                      placeholder="e.g. AS-BLK-001"
                    />
                  </div>
                  <div className="space-y-2">
                    <SearchableSelect
                      label="Category *"
                      value={form.category}
                      onChange={handleCategoryChange}
                      options={categoryOptions}
                      placeholder="Select category"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Product Type</Label>
                    <Select
                      value={form.productType || ""}
                      onValueChange={(v) => updateField("productType", v)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select type" />
                      </SelectTrigger>
                      <SelectContent>
                        {PRODUCT_TYPE_OPTIONS.map((t) => (
                          <SelectItem key={t} value={t}>{t}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2 sm:col-span-2">
                    <SearchableSelect
                      label="Sub Category *"
                      value={form.subcategory}
                      onChange={(v) => updateField("subcategory", v)}
                      options={subcategorySelectOptions}
                      placeholder="Select subcategory"
                      disabled={!form.category}
                    />
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <ProductPreviewCard
          form={form}
          categoryName={form.category}
          subcategoryName={form.subcategory}
        />
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <Button type="submit" disabled={loading} className="sm:w-auto">
          <Save className="mr-2 h-4 w-4" />
          {loading ? "Saving..." : mode === "create" ? "Create Product" : "Update Product"}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => router.push(`/${tenantSlug}/products`)}
        >
          Cancel
        </Button>
      </div>
    </form>
  );
}

export type { FormState };
