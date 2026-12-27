import crypto from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";
import { neon } from "@neondatabase/serverless";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
dotenv.config({ path: path.join(root, ".env.local") });

const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";
const frontendUrl = process.env.FRONTEND_URL ?? "http://localhost:3001";
const sql = neon(process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL);
const slug = `tryit-check-${crypto.randomUUID().slice(0, 8)}`;
const ownerPassword = `Temp-${crypto.randomUUID()}-A1`;
let tenantId;

try {
  const healthResponse = await fetch(`${apiUrl}/health`);
  const health = await healthResponse.json();
  if (!healthResponse.ok || !health.ok || health.database !== "neon") {
    throw new Error("Backend health check did not confirm the Neon database.");
  }
  const corsResponse = await fetch(`${apiUrl}/api/v1/stores`, {
    method: "OPTIONS",
    headers: {
      Origin: frontendUrl,
      "Access-Control-Request-Method": "POST",
      "Access-Control-Request-Headers": "content-type",
    },
  });
  if (corsResponse.headers.get("access-control-allow-origin") !== frontendUrl) {
    throw new Error("Backend CORS does not allow the configured frontend origin.");
  }
  console.log("Backend health and frontend CORS: PASS");

  const response = await fetch(`${apiUrl}/api/v1/stores`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      full_name: "Automated Flow Check",
      store_name: "Automated Flow Check",
      slug,
      email: `${slug}@example.test`,
      password: ownerPassword,
    }),
  });
  const created = await response.json();
  if (response.status !== 201) {
    throw new Error(`Store creation failed (${response.status}): ${created.error}`);
  }
  tenantId = created.store.id;
  if (
    !created.qr_code_data_url?.startsWith("data:image/png;base64,") ||
    created.store_url !== `${frontendUrl}/store/${slug}`
  ) {
    throw new Error("Store creation did not return the expected QR and storefront URL.");
  }
  console.log("Store creation and store QR: PASS");

  const productResponse = await fetch(
    `${apiUrl}/api/v1/stores/${slug}/products`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        owner_email: `${slug}@example.test`,
        owner_password: ownerPassword,
        name: "Flow check product",
        category: "Top",
        base_image_url: "https://example.test/product.png",
        price: 250,
        currency: "INR",
      }),
    },
  );
  const productCreated = await productResponse.json();
  if (!productResponse.ok) {
    throw new Error(`Product creation failed: ${productCreated.error}`);
  }
  const productQrUuid = productCreated.product.qr_code_uuid;

  const publicStoreResponse = await fetch(`${apiUrl}/api/v1/stores/${slug}`);
  const publicStore = await publicStoreResponse.json();
  if (!publicStoreResponse.ok || publicStore.products.length !== 1) {
    throw new Error("Unauthenticated public store lookup failed.");
  }
  console.log("Owner-authenticated product creation: PASS");
  console.log("Public store and product listing (no shopper login): PASS");

  const qrResponse = await fetch(`${apiUrl}/api/v1/try-on/${productQrUuid}`);
  const qrProduct = await qrResponse.json();
  if (!qrResponse.ok || qrProduct.product.id === undefined) {
    throw new Error("Unauthenticated product QR lookup failed.");
  }
  console.log("Public product QR lookup (no login): PASS");

  const storePage = await fetch(`${frontendUrl}/store/${slug}`);
  if (!storePage.ok) {
    throw new Error(`Storefront page returned HTTP ${storePage.status}.`);
  }
  const tryOnPage = await fetch(`${frontendUrl}/tryon/${productQrUuid}`);
  if (!tryOnPage.ok) {
    throw new Error(`Guest try-on page returned HTTP ${tryOnPage.status}.`);
  }
  console.log("Frontend storefront and guest try-on pages: PASS");
} finally {
  if (tenantId) {
    await sql`delete from public.tenants where id = ${tenantId}::uuid`;
    console.log("Temporary test store cleaned up.");
  }
}
