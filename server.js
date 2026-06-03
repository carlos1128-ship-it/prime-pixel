const fs = require("node:fs");
const http = require("node:http");
const path = require("node:path");
const crypto = require("node:crypto");
const { URL } = require("node:url");
const { Pool } = require("pg");

const root = __dirname;

function loadEnvFile() {
  const envPath = path.join(root, ".env");
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const index = trimmed.indexOf("=");
    if (index === -1) continue;
    const key = trimmed.slice(0, index).trim();
    let value = trimmed.slice(index + 1).trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    if (key && process.env[key] === undefined) process.env[key] = value;
  }
}

loadEnvFile();

const port = Number(process.env.PORT || 8000);
const adminPassword = process.env.ADMIN_PASSWORD || "288911";
const sessions = new Map();

const mime = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".svg": "image/svg+xml",
};

const pool = process.env.DATABASE_URL
  ? new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: { rejectUnauthorized: false },
    })
  : null;

async function initDatabase() {
  if (!pool) return;
  const sql = fs.readFileSync(path.join(root, "supabase-schema.sql"), "utf8");
  await pool.query(sql);
}

async function readBody(req) {
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  if (!chunks.length) return {};
  try {
    return JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } catch {
    throw new Error("JSON invalido");
  }
}

function send(res, status, body) {
  const payload = body === undefined ? "" : JSON.stringify(body);
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
  });
  res.end(payload);
}

function parseCookies(req) {
  return Object.fromEntries(
    String(req.headers.cookie || "")
      .split(";")
      .map((part) => part.trim())
      .filter(Boolean)
      .map((part) => {
        const index = part.indexOf("=");
        return [part.slice(0, index), decodeURIComponent(part.slice(index + 1))];
      })
  );
}

function setCookie(res, name, value, maxAge = 28800) {
  res.setHeader(
    "Set-Cookie",
    `${name}=${encodeURIComponent(value)}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${maxAge}`
  );
}

function clearCookie(res, name) {
  res.setHeader("Set-Cookie", `${name}=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0`);
}

function createSession(type, data = {}) {
  const payload = {
    type,
    ...data,
    createdAt: Date.now(),
    expiresAt: Date.now() + 8 * 60 * 60 * 1000,
  };
  const encoded = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const secret = process.env.WEBHOOK_SECRET || adminPassword;
  const signature = crypto.createHmac("sha256", secret).update(encoded).digest("base64url");
  const token = `${encoded}.${signature}`;
  sessions.set(token, payload);
  return token;
}

function sessionFromCookie(req, cookieName, type) {
  const token = parseCookies(req)[cookieName];
  let session = token && sessions.get(token);
  if (!session && token && token.includes(".")) {
    const [encoded, signature] = token.split(".");
    const secret = process.env.WEBHOOK_SECRET || adminPassword;
    const expected = crypto.createHmac("sha256", secret).update(encoded).digest("base64url");
    const valid =
      signature &&
      expected.length === signature.length &&
      crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(signature));
    if (valid) {
      try {
        session = JSON.parse(Buffer.from(encoded, "base64url").toString("utf8"));
      } catch {
        session = null;
      }
    }
  }
  if (!session || session.type !== type) return null;
  if (session.expiresAt < Date.now()) {
    sessions.delete(token);
    return null;
  }
  return { token, ...session };
}

function isAdmin(req) {
  return Boolean(sessionFromCookie(req, "prime_pixel_admin", "admin"));
}

function requireAdmin(req, res) {
  if (isAdmin(req)) return true;
  send(res, 401, { error: "Login administrativo necessario" });
  return false;
}

function customerSession(req) {
  return sessionFromCookie(req, "prime_pixel_customer", "customer");
}

function isUuid(value) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    String(value || "")
  );
}

function slugify(text) {
  return String(text || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 80);
}

function requireText(value, label) {
  const normalized = String(value || "").trim();
  if (!normalized) throw new Error(`${label} e obrigatorio`);
  return normalized;
}

function money(value, label) {
  const number = Number(value);
  if (!Number.isFinite(number) || number < 0) throw new Error(`${label} invalido`);
  return number;
}

function integer(value, label) {
  const number = Number(value);
  if (!Number.isInteger(number) || number < 0) throw new Error(`${label} invalido`);
  return number;
}

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(String(password), salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

function verifyPassword(password, stored) {
  const [salt, hash] = String(stored || "").split(":");
  if (!salt || !hash) return false;
  const candidate = crypto.scryptSync(String(password), salt, 64);
  return crypto.timingSafeEqual(Buffer.from(hash, "hex"), candidate);
}

function mapCategory(row) {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    description: row.description || "",
    active: row.is_active !== false,
    featured: row.is_active !== false,
  };
}

function mapProduct(row) {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    categoryId: row.category_id,
    categoryName: row.category_name || "",
    image: row.image_url || "",
    price: Number(row.price || 0),
    oldPrice: Number(row.old_price || 0),
    discountPercent: Number(row.discount_percent || 0),
    stock: Number(row.stock || 0),
    description: row.description || "",
    active: row.is_active !== false,
    isFeatured: row.is_featured === true,
    delivery: "Entrega digital imediata",
  };
}

function mapCoupon(row) {
  const discountType = row.discount_type || "percentage";
  const discountValue = Number(row.discount_value || 0);
  return {
    id: row.id,
    code: row.code,
    discountType,
    discountValue,
    discountPercent: discountType === "percentage" ? discountValue : 0,
    active: row.is_active !== false,
    startsAt: row.starts_at,
    expiresAt: row.expires_at,
    maxUses: row.max_uses,
    usedCount: Number(row.used_count || 0),
    minOrderValue: Number(row.min_order_value || 0),
    productId: row.product_id,
  };
}

function mapOrder(row) {
  return {
    id: row.id,
    customer: row.customer_name || row.customer_email || "Cliente",
    customerName: row.customer_name || "",
    customerEmail: row.customer_email || "",
    customerPhone: row.customer_phone || "",
    subtotal: Number(row.subtotal || 0),
    discountTotal: Number(row.discount_total || 0),
    couponCode: row.coupon_code || "",
    total: Number(row.total || 0),
    status: row.status || "pending",
    paymentMethod: row.payment_method || "",
    mercadoPagoPaymentId: row.mercado_pago_payment_id || "",
    pixQrCode: row.pix_qr_code || "",
    pixQrCodeBase64: row.pix_qr_code_base64 || "",
    pixTicketUrl: row.pix_ticket_url || "",
    paidAt: row.paid_at,
    date: row.created_at,
  };
}

async function bootstrap(req) {
  const admin = isAdmin(req);
  const customer = customerSession(req);
  const [categories, products, coupons, orders] = await Promise.all([
    pool.query(
      `select id, name, slug, description, is_active
       from categories
       ${admin ? "" : "where is_active = true"}
       order by created_at desc, name`
    ),
    pool.query(
      `select p.*, c.name as category_name
       from products p
       left join categories c on c.id = p.category_id
       ${admin ? "" : "where p.is_active = true"}
       order by p.updated_at desc, p.created_at desc`
    ),
    pool.query(
      `select id, code, discount_type, discount_value, is_active, starts_at, expires_at,
        max_uses, used_count, min_order_value, product_id
       from coupons
       ${admin ? "" : "where is_active = true and (starts_at is null or starts_at <= now()) and (expires_at is null or expires_at > now())"}
       order by created_at desc`
    ),
    admin
      ? pool.query("select * from orders order by created_at desc limit 50")
      : customer
        ? pool.query("select * from orders where customer_email = $1 order by created_at desc limit 25", [customer.email])
        : Promise.resolve({ rows: [] }),
  ]);

  return {
    categories: categories.rows.map(mapCategory),
    products: products.rows.map(mapProduct),
    coupons: coupons.rows.map(mapCoupon),
    orders: orders.rows.map(mapOrder),
    customer: customer ? { name: customer.name, email: customer.email } : null,
  };
}

async function findCategoryId(value) {
  if (isUuid(value)) return value;
  const slug = slugify(value);
  if (!slug) return null;
  const result = await pool.query("select id from categories where slug = $1", [slug]);
  return result.rows[0]?.id || null;
}

async function upsertCategory(input) {
  const name = requireText(input.name, "Nome");
  const slug = slugify(input.slug || input.id || name);
  const id = isUuid(input.id) ? input.id : null;
  const active = input.active ?? input.is_active ?? input.featured ?? true;
  const result = await pool.query(
    `insert into categories (id, name, slug, description, is_active)
     values (coalesce($1::uuid, gen_random_uuid()), $2, $3, $4, $5)
     on conflict (slug) do update set
       name = excluded.name,
       description = excluded.description,
       is_active = excluded.is_active
     returning id, name, slug, description, is_active`,
    [id, name, slug, String(input.description || ""), Boolean(active)]
  );
  return mapCategory(result.rows[0]);
}

async function upsertProduct(input) {
  const name = requireText(input.name, "Nome");
  const image = requireText(input.image || input.imageUrl || input.image_url, "Imagem");
  const categoryId = await findCategoryId(input.categoryId || input.category_id);
  if (!categoryId) throw new Error("Categoria e obrigatoria");
  const id = isUuid(input.id) ? input.id : null;
  const slug = slugify(input.slug || input.id || name);
  const price = money(input.price, "Preco");
  const stock = integer(input.stock, "Estoque");
  const oldPrice = input.oldPrice ?? input.old_price;
  const discountPercent = input.discountPercent ?? input.discount_percent;

  const result = await pool.query(
    `insert into products (
       id, name, slug, description, category_id, image_url, price, old_price,
       discount_percent, stock, is_active, is_featured
     )
     values (
       coalesce($1::uuid, gen_random_uuid()), $2, $3, $4, $5, $6, $7, $8,
       $9, $10, $11, $12
     )
     on conflict (slug) do update set
       name = excluded.name,
       description = excluded.description,
       category_id = excluded.category_id,
       image_url = excluded.image_url,
       price = excluded.price,
       old_price = excluded.old_price,
       discount_percent = excluded.discount_percent,
       stock = excluded.stock,
       is_active = excluded.is_active,
       is_featured = excluded.is_featured
     returning *`,
    [
      id,
      name,
      slug,
      String(input.description || ""),
      categoryId,
      image,
      price,
      oldPrice === "" || oldPrice === undefined ? null : money(oldPrice, "Preco antigo"),
      discountPercent === "" || discountPercent === undefined ? null : money(discountPercent, "Desconto"),
      stock,
      input.active ?? input.is_active ?? true,
      input.isFeatured ?? input.is_featured ?? false,
    ]
  );
  const withCategory = await pool.query(
    `select p.*, c.name as category_name from products p left join categories c on c.id = p.category_id where p.id = $1`,
    [result.rows[0].id]
  );
  return mapProduct(withCategory.rows[0]);
}

async function upsertCoupon(input) {
  const code = requireText(input.code, "Codigo").toUpperCase();
  const discountType = input.discountType || input.discount_type || "percentage";
  if (!["percentage", "fixed"].includes(discountType)) throw new Error("Tipo de desconto invalido");
  const discountValue = money(input.discountValue ?? input.discount_value ?? input.discountPercent, "Desconto");
  const id = isUuid(input.id) ? input.id : null;
  const result = await pool.query(
    `insert into coupons (
       id, code, discount_type, discount_value, is_active, starts_at, expires_at,
       max_uses, used_count, min_order_value, product_id
     )
     values (coalesce($1::uuid, gen_random_uuid()), $2, $3, $4, $5, $6, $7, $8, coalesce($9, 0), $10, $11)
     on conflict (code) do update set
       discount_type = excluded.discount_type,
       discount_value = excluded.discount_value,
       is_active = excluded.is_active,
       starts_at = excluded.starts_at,
       expires_at = excluded.expires_at,
       max_uses = excluded.max_uses,
       min_order_value = excluded.min_order_value,
       product_id = excluded.product_id
     returning id, code, discount_type, discount_value, is_active, starts_at, expires_at,
       max_uses, used_count, min_order_value, product_id`,
    [
      id,
      code,
      discountType,
      discountValue,
      input.active ?? input.is_active ?? true,
      input.startsAt || input.starts_at || null,
      input.expiresAt || input.expires_at || null,
      input.maxUses === "" || input.maxUses === undefined ? null : integer(input.maxUses, "Limite de uso"),
      input.usedCount === "" || input.usedCount === undefined ? null : integer(input.usedCount, "Usos"),
      input.minOrderValue === "" || input.minOrderValue === undefined ? 0 : money(input.minOrderValue, "Pedido minimo"),
      isUuid(input.productId || input.product_id) ? input.productId || input.product_id : null,
    ]
  );
  return mapCoupon(result.rows[0]);
}

async function upsertOrder(input) {
  const id = isUuid(input.id) ? input.id : null;
  const customerName = input.customerName || input.customer_name || input.customer || "";
  const result = await pool.query(
    `insert into orders (
       id, customer_name, customer_email, customer_phone, subtotal, discount_total, coupon_code,
       total, status, payment_method, mercado_pago_payment_id, pix_qr_code, pix_qr_code_base64, pix_ticket_url
     )
     values (coalesce($1::uuid, gen_random_uuid()), $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
     on conflict (id) do update set
       customer_name = excluded.customer_name,
       customer_email = excluded.customer_email,
       customer_phone = excluded.customer_phone,
       subtotal = excluded.subtotal,
       discount_total = excluded.discount_total,
       coupon_code = excluded.coupon_code,
       total = excluded.total,
       status = excluded.status,
       payment_method = excluded.payment_method,
       mercado_pago_payment_id = excluded.mercado_pago_payment_id,
       pix_qr_code = excluded.pix_qr_code,
       pix_qr_code_base64 = excluded.pix_qr_code_base64,
       pix_ticket_url = excluded.pix_ticket_url
     returning *`,
    [
      id,
      customerName,
      input.customerEmail || input.customer_email || "",
      input.customerPhone || input.customer_phone || "",
      money(input.subtotal ?? input.total, "Subtotal"),
      money(input.discountTotal ?? input.discount_total ?? 0, "Desconto"),
      input.couponCode || input.coupon_code || null,
      money(input.total, "Total"),
      input.status || "pending",
      input.paymentMethod || input.payment_method || "",
      input.mercadoPagoPaymentId || input.mercado_pago_payment_id || null,
      input.pixQrCode || input.pix_qr_code || "",
      input.pixQrCodeBase64 || input.pix_qr_code_base64 || "",
      input.pixTicketUrl || input.pix_ticket_url || "",
    ]
  );
  return mapOrder(result.rows[0]);
}

function roundMoney(value) {
  return Math.round((Number(value || 0) + Number.EPSILON) * 100) / 100;
}

function normalizeCartItems(items) {
  if (!Array.isArray(items) || !items.length) throw new Error("Carrinho vazio");
  return items.map((item) => ({
    id: requireText(item.id || item.productId, "Produto"),
    quantity: integer(item.quantity || 1, "Quantidade"),
    variation: String(item.variation || ""),
  }));
}

async function calculateCart(input) {
  const cartItems = normalizeCartItems(input.items || input.cart || []);
  const ids = [...new Set(cartItems.map((item) => item.id))];
  const products = await pool.query(
    `select p.*, c.name as category_name
     from products p
     left join categories c on c.id = p.category_id
     where p.id = any($1::uuid[]) and p.is_active = true`,
    [ids]
  );
  const byId = new Map(products.rows.map((row) => [row.id, row]));
  const lines = cartItems.map((item) => {
    const product = byId.get(item.id);
    if (!product) throw new Error("Produto indisponivel");
    if (Number(product.stock || 0) < item.quantity) throw new Error(`Estoque insuficiente para ${product.name}`);
    const unitPrice = Number(product.price || 0);
    const subtotal = roundMoney(unitPrice * item.quantity);
    return {
      productId: product.id,
      id: product.id,
      name: product.name,
      image: product.image_url || "",
      variation: item.variation,
      quantity: item.quantity,
      unitPrice,
      subtotal,
    };
  });

  const subtotal = roundMoney(lines.reduce((sum, item) => sum + item.subtotal, 0));
  const couponCode = String(input.coupon || input.couponCode || "").trim().toUpperCase();
  let coupon = null;
  let discount = 0;
  let couponMessage = "";

  if (couponCode) {
    const couponResult = await pool.query(
      `select id, code, discount_type, discount_value, is_active, starts_at, expires_at,
        max_uses, used_count, min_order_value, product_id
       from coupons
       where code = $1`,
      [couponCode]
    );
    coupon = couponResult.rows[0];
    if (!coupon) throw new Error("Cupom invalido");
    if (coupon.is_active === false) throw new Error("Cupom inativo");
    const now = Date.now();
    if (coupon.starts_at && new Date(coupon.starts_at).getTime() > now) throw new Error("Cupom ainda nao esta ativo");
    if (coupon.expires_at && new Date(coupon.expires_at).getTime() <= now) throw new Error("Cupom expirado");
    if (coupon.max_uses !== null && Number(coupon.used_count || 0) >= Number(coupon.max_uses)) throw new Error("Cupom sem usos disponiveis");
    if (subtotal < Number(coupon.min_order_value || 0)) throw new Error("Pedido abaixo do minimo do cupom");
    if (coupon.product_id && !lines.some((item) => item.productId === coupon.product_id)) throw new Error("Cupom nao se aplica a estes produtos");

    discount = coupon.discount_type === "fixed"
      ? Number(coupon.discount_value)
      : subtotal * (Number(coupon.discount_value) / 100);
    discount = roundMoney(Math.min(discount, subtotal));
    couponMessage = `${coupon.code} aplicado`;
  }

  return {
    items: lines,
    subtotal,
    discount,
    total: roundMoney(Math.max(0, subtotal - discount)),
    coupon: coupon ? mapCoupon(coupon) : null,
    couponCode: coupon?.code || "",
    couponMessage,
  };
}

async function createMercadoPagoPix({ orderId, total, customer }) {
  const accessToken = process.env.MERCADO_PAGO_ACCESS_TOKEN;
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || `http://127.0.0.1:${port}`;
  if (!accessToken) {
    const fakeCode = `00020126580014br.gov.bcb.pix0136prime-pixel-demo-${orderId.slice(0, 8)}520400005303986540${total.toFixed(2)}5802BR5911PRIME PIXEL6009SAO PAULO62070503***6304TEST`;
    return {
      paymentId: `demo-${orderId}`,
      qrCode: fakeCode,
      qrCodeBase64: "",
      ticketUrl: `${siteUrl}/checkout/pix-demo/${orderId}`,
      status: "pending",
      sandbox: true,
    };
  }

  const response = await fetch("https://api.mercadopago.com/v1/payments", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
      "X-Idempotency-Key": orderId,
    },
    body: JSON.stringify({
      transaction_amount: total,
      description: `Pedido Prime Pixel ${orderId}`,
      payment_method_id: "pix",
      external_reference: orderId,
      notification_url: `${siteUrl.replace(/\/$/, "")}/api/webhooks/mercadopago`,
      payer: {
        email: customer.email,
        first_name: customer.name || "Cliente",
      },
      date_of_expiration: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
    }),
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(payload.message || payload.error || "Mercado Pago recusou a criacao do Pix");
  const transaction = payload.point_of_interaction?.transaction_data || {};
  return {
    paymentId: String(payload.id),
    qrCode: transaction.qr_code || "",
    qrCodeBase64: transaction.qr_code_base64 || "",
    ticketUrl: transaction.ticket_url || "",
    status: payload.status || "pending",
    sandbox: false,
  };
}

async function createPixCheckout(input, req) {
  const quote = await calculateCart(input);
  if (quote.total <= 0) throw new Error("Total invalido para Pix");
  const session = customerSession(req);
  const customer = {
    name: input.customer?.name || session?.name || "Cliente Prime Pixel",
    email: requireText(input.customer?.email || session?.email, "Email"),
    phone: input.customer?.phone || "",
  };

  const client = await pool.connect();
  try {
    await client.query("begin");
    const order = await client.query(
      `insert into orders (
        customer_name, customer_email, customer_phone, subtotal, discount_total, coupon_code,
        total, status, payment_method
      )
      values ($1,$2,$3,$4,$5,$6,$7,'pending','pix')
      returning *`,
      [customer.name, customer.email, customer.phone, quote.subtotal, quote.discount, quote.couponCode || null, quote.total]
    );
    const orderId = order.rows[0].id;
    for (const item of quote.items) {
      await client.query(
        `insert into order_items (order_id, product_id, quantity, price, variation)
         values ($1,$2,$3,$4,$5)`,
        [orderId, item.productId, item.quantity, item.unitPrice, item.variation || null]
      );
    }
    await client.query("commit");

    const pix = await createMercadoPagoPix({ orderId, total: quote.total, customer });
    const updated = await pool.query(
      `update orders
       set mercado_pago_payment_id = $1, pix_qr_code = $2, pix_qr_code_base64 = $3, pix_ticket_url = $4
       where id = $5
       returning *`,
      [pix.paymentId, pix.qrCode, pix.qrCodeBase64, pix.ticketUrl, orderId]
    );

    return {
      order: mapOrder(updated.rows[0]),
      orderId,
      paymentId: pix.paymentId,
      qrCode: pix.qrCode,
      qrCodeBase64: pix.qrCodeBase64,
      ticketUrl: pix.ticketUrl,
      sandbox: pix.sandbox,
      quote,
    };
  } catch (error) {
    await client.query("rollback").catch(() => {});
    throw error;
  } finally {
    client.release();
  }
}

function verifyMercadoPagoSignature(req, url, body) {
  const secret = process.env.WEBHOOK_SECRET;
  if (!secret) return true;
  const xSignature = req.headers["x-signature"];
  const xRequestId = req.headers["x-request-id"];
  if (!xSignature || !xRequestId) return false;
  const dataId = url.searchParams.get("data.id") || body?.data?.id || body?.id || "";
  const parts = Object.fromEntries(
    String(xSignature)
      .split(",")
      .map((part) => part.trim().split("="))
      .filter((part) => part.length === 2)
  );
  const manifest = `id:${dataId};request-id:${xRequestId};ts:${parts.ts};`;
  const expected = crypto.createHmac("sha256", secret).update(manifest).digest("hex");
  return Boolean(parts.v1) && crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(parts.v1));
}

async function fetchMercadoPagoPayment(paymentId) {
  if (String(paymentId).startsWith("demo-")) return { id: paymentId, status: "approved", external_reference: String(paymentId).replace("demo-", "") };
  const accessToken = process.env.MERCADO_PAGO_ACCESS_TOKEN;
  if (!accessToken) throw new Error("MERCADO_PAGO_ACCESS_TOKEN nao configurado");
  const response = await fetch(`https://api.mercadopago.com/v1/payments/${encodeURIComponent(paymentId)}`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(payload.message || "Nao foi possivel verificar o pagamento");
  return payload;
}

async function markOrderPaid(paymentId) {
  const payment = await fetchMercadoPagoPayment(paymentId);
  if (payment.status !== "approved") return { paid: false, status: payment.status };
  const orderId = payment.external_reference;
  if (!isUuid(orderId)) throw new Error("Pedido invalido no pagamento");

  const client = await pool.connect();
  try {
    await client.query("begin");
    const order = await client.query("select * from orders where id = $1 for update", [orderId]);
    if (!order.rows[0]) throw new Error("Pedido nao encontrado");
    if (order.rows[0].status === "paid") {
      await client.query("commit");
      return { paid: true, duplicate: true };
    }
    const items = await client.query("select * from order_items where order_id = $1", [orderId]);
    for (const item of items.rows) {
      const updated = await client.query(
        `update products
         set stock = stock - $1
         where id = $2 and stock >= $1
         returning id`,
        [item.quantity, item.product_id]
      );
      if (!updated.rowCount) throw new Error("Estoque insuficiente ao aprovar pedido");
      await client.query(
        `update product_keys
         set status = 'delivered', order_item_id = $1, delivered_at = now()
         where id in (
           select id from product_keys
           where product_id = $2 and status = 'available'
           order by created_at
           limit $3
         )`,
        [item.id, item.product_id, item.quantity]
      );
      await client.query("update order_items set delivered_at = now() where id = $1", [item.id]);
    }
    if (order.rows[0].coupon_code) {
      await client.query("update coupons set used_count = coalesce(used_count, 0) + 1 where code = $1", [order.rows[0].coupon_code]);
    }
    await client.query(
      "update orders set status = 'paid', paid_at = now(), mercado_pago_payment_id = coalesce(mercado_pago_payment_id, $1) where id = $2",
      [String(payment.id), orderId]
    );
    await client.query("commit");
    return { paid: true, orderId };
  } catch (error) {
    await client.query("rollback").catch(() => {});
    throw error;
  } finally {
    client.release();
  }
}

async function replaceBootstrap(store) {
  const categoryMap = new Map();
  for (const category of store.categories || []) {
    const saved = await upsertCategory(category);
    categoryMap.set(String(category.id), saved.id);
    categoryMap.set(String(category.slug), saved.id);
  }
  for (const product of store.products || []) {
    await upsertProduct({
      ...product,
      categoryId: categoryMap.get(String(product.categoryId)) || product.categoryId,
    });
  }
  for (const coupon of store.coupons || []) await upsertCoupon(coupon);
  for (const order of store.orders || []) await upsertOrder(order);
}

async function handleAdmin(req, res, url) {
  if (url.pathname === "/api/admin/session" && req.method === "GET") {
    return send(res, 200, { authenticated: isAdmin(req), role: isAdmin(req) ? "admin" : null });
  }

  if (url.pathname === "/api/admin/login" && req.method === "POST") {
    const body = await readBody(req);
    if (String(body.password || "").trim() !== adminPassword) return send(res, 401, { error: "Senha invalida" });
    const token = createSession("admin", { role: "admin" });
    setCookie(res, "prime_pixel_admin", token);
    return send(res, 200, { authenticated: true, role: "admin" });
  }

  if (url.pathname === "/api/admin/logout" && req.method === "POST") {
    const token = parseCookies(req).prime_pixel_admin;
    if (token) sessions.delete(token);
    clearCookie(res, "prime_pixel_admin");
    return send(res, 200, { authenticated: false });
  }

  return false;
}

async function handleCustomer(req, res, url) {
  if (url.pathname === "/api/customer/session" && req.method === "GET") {
    const session = customerSession(req);
    return send(res, 200, {
      authenticated: Boolean(session),
      customer: session ? { name: session.name, email: session.email } : null,
    });
  }

  if (url.pathname === "/api/customer/register" && req.method === "POST") {
    const body = await readBody(req);
    const name = requireText(body.name, "Nome");
    const email = requireText(body.email, "Email").toLowerCase();
    const password = requireText(body.password, "Senha");
    if (password.length < 6) throw new Error("A senha precisa ter pelo menos 6 caracteres");
    const result = await pool.query(
      `insert into customers (name, email, phone, password_hash)
       values ($1, $2, $3, $4)
       returning id, name, email`,
      [name, email, String(body.phone || ""), hashPassword(password)]
    );
    const customer = result.rows[0];
    const token = createSession("customer", customer);
    setCookie(res, "prime_pixel_customer", token, 30 * 24 * 60 * 60);
    return send(res, 201, { authenticated: true, customer });
  }

  if (url.pathname === "/api/customer/login" && req.method === "POST") {
    const body = await readBody(req);
    const email = requireText(body.email, "Email").toLowerCase();
    const result = await pool.query("select id, name, email, password_hash from customers where email = $1", [email]);
    const customer = result.rows[0];
    if (!customer || !verifyPassword(body.password || "", customer.password_hash)) {
      return send(res, 401, { error: "Email ou senha invalidos" });
    }
    const token = createSession("customer", { id: customer.id, name: customer.name, email: customer.email });
    setCookie(res, "prime_pixel_customer", token, 30 * 24 * 60 * 60);
    return send(res, 200, { authenticated: true, customer: { name: customer.name, email: customer.email } });
  }

  if (url.pathname === "/api/customer/logout" && req.method === "POST") {
    const token = parseCookies(req).prime_pixel_customer;
    if (token) sessions.delete(token);
    clearCookie(res, "prime_pixel_customer");
    return send(res, 200, { authenticated: false });
  }

  return false;
}

async function handleApi(req, res, url) {
  const adminHandled = await handleAdmin(req, res, url);
  if (adminHandled !== false) return;

  if (!pool) return send(res, 503, { error: "DATABASE_URL nao esta configurado" });

  const customerHandled = await handleCustomer(req, res, url);
  if (customerHandled !== false) return;

  if (url.pathname === "/api/cart/calculate" && req.method === "POST") {
    return send(res, 200, await calculateCart(await readBody(req)));
  }

  if (url.pathname === "/api/checkout/pix" && req.method === "POST") {
    return send(res, 200, await createPixCheckout(await readBody(req), req));
  }

  if (url.pathname.startsWith("/api/orders/") && req.method === "GET") {
    const id = decodeURIComponent(url.pathname.split("/").pop());
    const result = await pool.query("select * from orders where id = $1", [id]);
    if (!result.rows[0]) return send(res, 404, { error: "Pedido nao encontrado" });
    return send(res, 200, { order: mapOrder(result.rows[0]) });
  }

  if (url.pathname === "/api/webhooks/mercadopago" && req.method === "POST") {
    const body = await readBody(req);
    if (!verifyMercadoPagoSignature(req, url, body)) return send(res, 401, { error: "Assinatura invalida" });
    const paymentId = body?.data?.id || body?.id || url.searchParams.get("data.id");
    if (!paymentId) return send(res, 200, { received: true, ignored: true });
    const result = await markOrderPaid(paymentId);
    return send(res, 200, { received: true, ...result });
  }

  if (url.pathname === "/api/bootstrap" && req.method === "GET") {
    return send(res, 200, await bootstrap(req));
  }

  if (url.pathname === "/api/bootstrap" && req.method === "PUT") {
    const count = await pool.query("select count(*)::int as count from products");
    if (count.rows[0].count > 0 && !requireAdmin(req, res)) return;
    await replaceBootstrap(await readBody(req));
    return send(res, 200, await bootstrap(req));
  }

  if (url.pathname === "/api/products" && req.method === "POST") {
    if (!requireAdmin(req, res)) return;
    await upsertProduct(await readBody(req));
    return send(res, 200, await bootstrap(req));
  }

  if (url.pathname.startsWith("/api/products/") && req.method === "DELETE") {
    if (!requireAdmin(req, res)) return;
    await pool.query("delete from products where id = $1", [decodeURIComponent(url.pathname.split("/").pop())]);
    return send(res, 200, await bootstrap(req));
  }

  if (url.pathname === "/api/categories" && req.method === "POST") {
    if (!requireAdmin(req, res)) return;
    await upsertCategory(await readBody(req));
    return send(res, 200, await bootstrap(req));
  }

  if (url.pathname.startsWith("/api/categories/") && req.method === "DELETE") {
    if (!requireAdmin(req, res)) return;
    await pool.query("delete from categories where id = $1", [decodeURIComponent(url.pathname.split("/").pop())]);
    return send(res, 200, await bootstrap(req));
  }

  if (url.pathname === "/api/coupons" && req.method === "POST") {
    if (!requireAdmin(req, res)) return;
    await upsertCoupon(await readBody(req));
    return send(res, 200, await bootstrap(req));
  }

  if (url.pathname.startsWith("/api/coupons/") && req.method === "DELETE") {
    if (!requireAdmin(req, res)) return;
    const identifier = decodeURIComponent(url.pathname.split("/").pop());
    if (isUuid(identifier)) await pool.query("delete from coupons where id = $1", [identifier]);
    else await pool.query("delete from coupons where code = $1", [identifier.toUpperCase()]);
    return send(res, 200, await bootstrap(req));
  }

  if (url.pathname === "/api/orders" && req.method === "POST") {
    if (!requireAdmin(req, res)) return;
    await upsertOrder(await readBody(req));
    return send(res, 200, await bootstrap(req));
  }

  return send(res, 404, { error: "Nao encontrado" });
}

function serveStatic(req, res, url) {
  let requested = url.pathname === "/" ? "index.html" : decodeURIComponent(url.pathname.slice(1));
  if (requested.endsWith("/app.js")) requested = "app.js";
  if (requested.endsWith("/styles.css")) requested = "styles.css";
  if (requested.includes("/assets/")) requested = requested.slice(requested.indexOf("assets/"));
  const filePath = path.normalize(path.join(root, requested));
  if (!filePath.startsWith(root)) {
    res.writeHead(403);
    res.end("Forbidden");
    return;
  }
  fs.readFile(filePath, (error, content) => {
    if (error) {
      fs.readFile(path.join(root, "index.html"), (fallbackError, fallback) => {
        if (fallbackError) {
          res.writeHead(404);
          res.end("Not found");
          return;
        }
        res.writeHead(200, { "Content-Type": mime[".html"], "Cache-Control": "no-store" });
        res.end(fallback);
      });
      return;
    }
    res.writeHead(200, {
      "Content-Type": mime[path.extname(filePath)] || "application/octet-stream",
      "Cache-Control": "no-store",
    });
    res.end(content);
  });
}

let initPromise;

function ensureDatabase() {
  if (!initPromise) initPromise = initDatabase();
  return initPromise;
}

async function requestHandler(req, res) {
  await ensureDatabase();
  const url = new URL(req.url, `http://${req.headers.host}`);
  if (url.pathname.startsWith("/api/")) {
    await handleApi(req, res, url);
    return;
  }
  serveStatic(req, res, url);
}

function startServer() {
  ensureDatabase()
    .then(() => {
      http.createServer((req, res) => {
        requestHandler(req, res).catch((error) => send(res, 500, { error: error.message }));
      }).listen(port, "127.0.0.1", () => {
        console.log(`Prime Pixel running at http://127.0.0.1:${port}`);
      });
    })
    .catch((error) => {
      console.error("Failed to start Prime Pixel server:", error.message);
      process.exit(1);
    });
}

if (require.main === module) startServer();

module.exports = {
  requestHandler,
};
