import path from "node:path";
import { randomUUID } from "node:crypto";
import { lookup } from "node:dns/promises";
import { fileURLToPath } from "node:url";
import { BlockList } from "node:net";
import dotenv from "dotenv";
import express, { type ErrorRequestHandler } from "express";
import { GoogleGenAI } from "@google/genai";
import { neon } from "@neondatabase/serverless";
import bcrypt from "bcryptjs";
import QRCode from "qrcode";
import { z } from "zod";

const currentDirectory = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(currentDirectory, "../../.env.local") });
dotenv.config({ path: path.resolve(currentDirectory, "../../.env") });

const app = express();
const port = Number(process.env.BACKEND_PORT ?? 4000);
const frontendUrl = (process.env.FRONTEND_URL ?? "http://localhost:3000").replace(/\/$/, "");
const allowedOrigins = new Set(
  (process.env.CORS_ORIGIN ?? "http://localhost:3000")
    .split(",")
    .map((origin) => origin.trim()),
);

app.use((req, res, next) => {
  const origin = req.headers.origin;
  if (origin && allowedOrigins.has(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Vary", "Origin");
    res.setHeader("Access-Control-Allow-Credentials", "true");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");
    res.setHeader("Access-Control-Allow-Methods", "GET,POST,OPTIONS");
  }
  if (req.method === "OPTIONS") {
    res.sendStatus(204);
    return;
  }
  next();
});
app.use(express.json({ limit: "10mb" }));

const databaseUrl = process.env.DATABASE_URL;
const sql = databaseUrl ? neon(databaseUrl) : null;

function database() {
  if (!sql) {
    throw new Error("DATABASE_URL is missing. Set it in the project root .env.local.");
  }
  return sql;
}

const blockedIpRanges = new BlockList();
for (const subnet of [
  "0.0.0.0/8",
  "10.0.0.0/8",
  "100.64.0.0/10",
  "127.0.0.0/8",
  "169.254.0.0/16",
  "172.16.0.0/12",
  "192.0.0.0/24",
  "192.0.2.0/24",
  "192.88.99.0/24",
  "192.168.0.0/16",
  "198.18.0.0/15",
  "198.51.100.0/24",
  "203.0.113.0/24",
  "224.0.0.0/4",
  "240.0.0.0/4",
]) {
  const [address, prefix] = subnet.split("/");
  blockedIpRanges.addSubnet(address, Number(prefix), "ipv4");
}
for (const [address, prefix] of [
  ["::", 128],
  ["::1", 128],
  ["fc00::", 7],
  ["fe80::", 10],
  ["ff00::", 8],
  ["2001:db8::", 32],
  ["::ffff:0:0", 96],
] as const) {
  blockedIpRanges.addSubnet(address, prefix, "ipv6");
}
const globalIpv6Ranges = new BlockList();
globalIpv6Ranges.addSubnet("2000::", 3, "ipv6");

function isPublicAddress(address: string, family: number) {
  if (family === 4) return !blockedIpRanges.check(address, "ipv4");
  return family === 6 &&
    globalIpv6Ranges.check(address, "ipv6") &&
    !blockedIpRanges.check(address, "ipv6");
}

async function fetchProductImage(imageUrl: string) {
  const url = new URL(imageUrl);
  if (
    url.protocol !== "https:" ||
    url.username ||
    url.password ||
    url.hostname === "localhost" ||
    url.hostname.endsWith(".localhost") ||
    url.hostname.endsWith(".local")
  ) {
    throw new Error("Product image URL must be a public HTTPS image.");
  }

  const addresses = await lookup(url.hostname, { all: true, verbatim: true });
  if (!addresses.length || addresses.some(({ address, family }) => !isPublicAddress(address, family))) {
    throw new Error("Product image host must resolve to a public IP address.");
  }

  const response = await fetch(url, {
    redirect: "error",
    signal: AbortSignal.timeout(15_000),
    headers: { Accept: "image/jpeg,image/png,image/webp" },
  });
  if (!response.ok || !response.body) {
    throw new Error("Could not retrieve the product image.");
  }

  const contentType = response.headers.get("content-type")?.split(";")[0].trim().toLowerCase();
  if (!["image/jpeg", "image/png", "image/webp"].includes(contentType ?? "")) {
    throw new Error("Product image must be JPG, PNG, or WebP.");
  }
  const contentLength = Number(response.headers.get("content-length"));
  const maxImageBytes = 8 * 1024 * 1024;
  if (Number.isFinite(contentLength) && contentLength > maxImageBytes) {
    throw new Error("Product image is too large.");
  }

  const reader = response.body.getReader();
  const chunks: Buffer[] = [];
  let totalBytes = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    totalBytes += value.byteLength;
    if (totalBytes > maxImageBytes) {
      await reader.cancel();
      throw new Error("Product image is too large.");
    }
    chunks.push(Buffer.from(value));
  }

  return { data: Buffer.concat(chunks).toString("base64"), mimeType: contentType };
}

const storeSchema = z.object({
  full_name: z.string().trim().min(2).max(120),
  store_name: z.string().trim().min(2).max(120),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .min(3)
    .max(60)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers, and hyphens."),
  email: z.string().trim().email().max(254),
  password: z
    .string()
    .min(8)
    .max(72)
    .refine((value) => Buffer.byteLength(value, "utf8") <= 72, "Password must be at most 72 UTF-8 bytes."),
});

const tryOnSchema = z.object({
  qr_uuid: z.string().uuid(),
  user_photo_base64: z
    .string()
    .min(100)
    .max(8_000_000)
    .regex(/^[A-Za-z0-9+/]+={0,2}$/, "Photo must be valid base64."),
  content_type: z.enum(["image/jpeg", "image/png", "image/webp"]),
});

const productSchema = z.object({
  owner_email: z.string().trim().email().max(254),
  owner_password: z
    .string()
    .min(8)
    .max(72)
    .refine((value) => Buffer.byteLength(value, "utf8") <= 72, "Password must be at most 72 UTF-8 bytes."),
  name: z.string().trim().min(2).max(160),
  category: z.string().trim().min(1).max(80),
  description: z.string().trim().max(2000).optional().default(""),
  base_image_url: z
    .string()
    .url()
    .refine((value) => new URL(value).protocol === "https:", "Product image must use HTTPS."),
  price: z.number().nonnegative().nullable().optional().default(null),
  currency: z.string().trim().length(3).toUpperCase().default("INR"),
});

const registrationAttempts = new Map<string, { startedAt: number; count: number }>();
const registrationWindowMs = 15 * 60 * 1000;
const registrationLimit = 5;

function registrationRateLimit(req: express.Request, res: express.Response, next: express.NextFunction) {
  const ip = req.ip ?? "unknown";
  const now = Date.now();
  const previous = registrationAttempts.get(ip);
  const current =
    !previous || now - previous.startedAt >= registrationWindowMs
      ? { startedAt: now, count: 0 }
      : previous;

  current.count += 1;
  registrationAttempts.set(ip, current);
  if (current.count > registrationLimit) {
    res.status(429).json({ error: "Too many store sign-up attempts. Try again later." });
    return;
  }
  next();
}

app.get("/health", async (_req, res) => {
  try {
    const [result] = await database()`select 1 as ready`;
    res.json({ ok: result?.ready === 1, service: "tryit-backend", database: "neon" });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Database unavailable.";
    res.status(503).json({ ok: false, error: message });
  }
});

app.post("/api/v1/stores", registrationRateLimit, async (req, res, next) => {
  try {
    const parsed = storeSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: "Please check the store details and try again.",
        fields: parsed.error.flatten().fieldErrors,
      });
      return;
    }

    const input = { ...parsed.data, email: parsed.data.email.toLowerCase() };
    const passwordHash = await bcrypt.hash(input.password, 12);
    const tenantId = randomUUID();
    const adminId = randomUUID();
    const storeUrl = `${frontendUrl}/store/${input.slug}`;
    const qrCodeDataUrl = await QRCode.toDataURL(storeUrl, {
      width: 512,
      margin: 2,
      errorCorrectionLevel: "H",
      color: { dark: "#1d1c17", light: "#ffffff" },
    });
    const [store] = await database()`
      with new_tenant as (
        insert into public.tenants (id, name, slug, status, qr_code_uuid, store_info)
        values (
          ${tenantId}::uuid,
          ${input.store_name},
          ${input.slug},
          'trial',
          gen_random_uuid(),
          jsonb_build_object('name', ${input.store_name}::text)
        )
        returning id, name, slug, status, qr_code_uuid
      ),
      new_admin as (
        insert into public.admins (id, tenant_id, email, full_name, role, password_hash)
        select ${adminId}::uuid, id, ${input.email}, ${input.full_name}, 'tenant_owner', ${passwordHash}
        from new_tenant
        returning id
      )
      select new_tenant.id, new_tenant.name, new_tenant.slug,
             new_tenant.status, new_tenant.qr_code_uuid
      from new_tenant cross join new_admin
    `;

    res.status(201).json({
      store,
      store_url: storeUrl,
      qr_code_data_url: qrCodeDataUrl,
      message: "Store created. Scan its QR code to open the public storefront.",
    });
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "23505"
    ) {
      res.status(409).json({
        error: "That store URL or email is already in use. Choose another one.",
      });
      return;
    }
    next(error);
  }
});

app.post("/api/v1/stores/:slug/products", async (req, res, next) => {
  try {
    const parsed = productSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Please check the product details and try again." });
      return;
    }

    const [owner] = await database()`
      select a.id, a.tenant_id, a.password_hash
      from public.admins a
      join public.tenants t on t.id = a.tenant_id
      where t.slug = ${req.params.slug}
        and lower(a.email) = ${parsed.data.owner_email.toLowerCase()}
        and a.is_active = true
        and a.role in ('tenant_owner', 'tenant_admin')
      limit 1
    `;
    if (!owner?.password_hash || !(await bcrypt.compare(parsed.data.owner_password, owner.password_hash))) {
      res.status(401).json({ error: "Store owner credentials did not match." });
      return;
    }

    const qrUuid = randomUUID();
    const tryOnUrl = `${frontendUrl}/tryon/${qrUuid}`;
    const qrCodeDataUrl = await QRCode.toDataURL(tryOnUrl, {
      width: 512,
      margin: 2,
      errorCorrectionLevel: "H",
      color: { dark: "#1d1c17", light: "#ffffff" },
    });
    const [product] = await database()`
      insert into public.products (
        tenant_id, admin_id, name, description, category, price,
        currency, base_image_url, qr_code_uuid, is_active
      )
      values (
        ${owner.tenant_id}::uuid,
        ${owner.id}::uuid,
        ${parsed.data.name},
        ${parsed.data.description},
        ${parsed.data.category},
        ${parsed.data.price},
        ${parsed.data.currency},
        ${parsed.data.base_image_url},
        ${qrUuid}::uuid,
        true
      )
      returning id, name, qr_code_uuid
    `;

    res.status(201).json({
      product,
      try_on_url: tryOnUrl,
      qr_code_data_url: qrCodeDataUrl,
      message: "Product added. Customers can scan its QR code and try it on without signing in.",
    });
  } catch (error) {
    next(error);
  }
});

app.get("/api/v1/stores/:slug", async (req, res, next) => {
  try {
    const [store] = await database()`
      select id, name, slug, status, settings, store_info, qr_code_uuid
      from public.tenants
      where slug = ${req.params.slug}
        and status not in ('suspended', 'cancelled')
      limit 1
    `;
    if (!store) {
      res.status(404).json({ error: "Store not found." });
      return;
    }

    const products = await database()`
      select id, tenant_id, name, description, category, price, currency,
             base_image_url, qr_code_uuid, is_active, created_at
      from public.products
      where tenant_id = ${store.id}::uuid and is_active = true
      order by created_at desc
    `;

    res.json({ store, products });
  } catch (error) {
    next(error);
  }
});

app.get("/api/v1/try-on/:qrUuid", async (req, res, next) => {
  try {
    const [record] = await database()`
      select p.id, p.name, p.description, p.category, p.price, p.currency,
             p.base_image_url, p.qr_code_uuid, p.is_active,
             t.id as tenant_id, t.name as tenant_name, t.slug as tenant_slug,
             t.status as tenant_status, t.settings as tenant_settings
      from public.products p
      join public.tenants t on t.id = p.tenant_id
      where p.qr_code_uuid = ${req.params.qrUuid}::uuid
        and p.is_active = true
        and t.status not in ('suspended', 'cancelled')
      limit 1
    `;
    if (!record) {
      res.status(404).json({ error: "This product QR code is invalid or inactive." });
      return;
    }
    res.json({
      product: {
        id: record.id,
        name: record.name,
        description: record.description,
        category: record.category,
        price: record.price === null ? null : Number(record.price),
        currency: record.currency,
        base_image_url: record.base_image_url,
        qr_code_uuid: record.qr_code_uuid,
      },
      tenant: {
        id: record.tenant_id,
        name: record.tenant_name,
        slug: record.tenant_slug,
        status: record.tenant_status,
        settings: record.tenant_settings,
      },
    });
  } catch (error) {
    next(error);
  }
});

app.post("/api/v1/try-on", async (req, res, next) => {
  try {
    const parsed = tryOnSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Provide a valid product QR and a JPG, PNG, or WebP photo." });
      return;
    }
    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (!apiKey) {
      res.status(503).json({
        error: "Virtual try-on image generation is not configured yet. Add GEMINI_API_KEY to the project root .env.local.",
      });
      return;
    }

    const [product] = await database()`
      select p.id, p.tenant_id, p.name, p.category, p.base_image_url
      from public.products p
      join public.tenants t on t.id = p.tenant_id
      where p.qr_code_uuid = ${parsed.data.qr_uuid}::uuid
        and p.is_active = true
        and t.status not in ('suspended', 'cancelled')
      limit 1
    `;
    if (!product) {
      res.status(404).json({ error: "This product is no longer available." });
      return;
    }

    const userPhoto = Buffer.from(parsed.data.user_photo_base64, "base64");
    if (!userPhoto.length) {
      res.status(400).json({ error: "The uploaded photo could not be decoded." });
      return;
    }

    let generatedImageUrl: string;
    try {
      const productImage = await fetchProductImage(product.base_image_url);
      const ai = new GoogleGenAI({ apiKey });
      const interaction = await ai.interactions.create(
        {
          model: process.env.GEMINI_IMAGE_MODEL?.trim() || "gemini-nano-banana-3",
          store: false,
          input: [
            {
              type: "text",
              text: `Create a realistic virtual try-on image. The first image is the shopper and the second image is the product garment reference. Dress the same shopper in that garment, preserving their identity, face, hairstyle, body shape, skin tone, pose, and the original background. Match the garment's color, pattern, shape, and details as closely as possible. Do not change anything else. Return only the finished image. Garment category: ${product.category}.`,
            },
            {
              type: "image",
              data: parsed.data.user_photo_base64,
              mime_type: parsed.data.content_type,
            },
            {
              type: "image",
              data: productImage.data,
              mime_type: productImage.mimeType,
            },
          ],
        },
        { timeout: 90_000 },
      );
      const image = interaction.output_image;
      if (!image?.data || !image.mime_type || !["image/jpeg", "image/png", "image/webp"].includes(image.mime_type)) {
        throw new Error("Google AI Studio did not return a supported image.");
      }
      generatedImageUrl = `data:${image.mime_type};base64,${image.data}`;
    } catch (error) {
      console.error(
        "Google AI Studio try-on failed:",
        error instanceof Error ? error.message : "Unknown provider error.",
      );
      res.status(502).json({ error: "The try-on service could not process these images. Please try again." });
      return;
    }

    const sessionId = randomUUID();
    await database()`
      insert into public.tryon_sessions (
        id, tenant_id, product_id, user_photo_url, generated_image_url, status, completed_at
      )
      values (
        ${sessionId}::uuid,
        ${product.tenant_id}::uuid,
        ${product.id}::uuid,
        'guest-photo-not-retained',
        'inline:google-ai-studio',
        'completed',
        now()
      )
    `;
    res.json({ session_id: sessionId, status: "completed", generated_image_url: generatedImageUrl });
  } catch (error) {
    next(error);
  }
});

app.use(((error, _req, res, _next) => {
  console.error(error);
  res.status(500).json({ error: "Backend request failed. Check the backend terminal for details." });
}) satisfies ErrorRequestHandler);

app.listen(port, () => {
  console.log(`TryIt backend ready at http://localhost:${port}`);
  console.log(`Neon database: ${databaseUrl ? "configured" : "missing DATABASE_URL"}`);
  console.log(`Frontend origin: ${frontendUrl}`);
});
