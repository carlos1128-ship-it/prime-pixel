const fs = require("node:fs");
const http = require("node:http");
const path = require("node:path");
const crypto = require("node:crypto");
const { URL } = require("node:url");
const { Pool } = require("pg");
const QRCode = require("qrcode");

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

function sendError(res, status, error, details = undefined) {
  send(res, status, { error: error instanceof Error ? error.message : String(error), errors: details });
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

function normalizeEmail(value) {
  return String(value || "").trim().toLowerCase();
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
    categoryName: row.category_name || row.category || "",
    image: row.image_url || "",
    price: Number(row.price || 0),
    oldPrice: Number(row.compare_at_price || row.old_price || 0),
    discountPercent: Number(row.discount_percent || 0),
    stock: Number(row.stock || 0),
    description: row.description || "",
    active: (row.active ?? row.is_active) !== false,
    isFeatured: row.is_featured === true,
    deliveryType: row.delivery_type || "key",
    deliveryUrl: row.delivery_url || "",
    delivery: "Entrega digital imediata",
  };
}

function mapCoupon(row) {
  const discountType = row.type || row.discount_type || "percentage";
  const discountValue = Number(row.value ?? row.discount_value ?? 0);
  return {
    id: row.id,
    code: row.code,
    discountType,
    discountValue,
    discountPercent: discountType === "percentage" ? discountValue : 0,
    active: (row.active ?? row.is_active) !== false,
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
    discountTotal: Number(row.discount ?? row.discount_total ?? 0),
    couponCode: row.coupon_code || "",
    total: Number(row.total || 0),
    status: row.status || "pending",
    deliveryStatus: row.delivery_status || "pending",
    paymentMethod: row.payment_method || "",
    mercadoPagoPaymentId: row.mercado_pago_payment_id || "",
    pixQrCode: row.pix_qr_code || "",
    pixCopyPaste: row.pix_copy_paste || row.pix_qr_code || "",
    pixQrCodeBase64: row.pix_qr_code_base64 || "",
    pixTicketUrl: row.pix_ticket_url || "",
    expiresAt: row.expires_at,
    paidAt: row.paid_at,
    publicOrderToken: row.public_order_token || "",
    date: row.created_at,
    items: Array.isArray(row.items)
      ? row.items.map((item) => ({
          id: item.id || "",
          productId: item.productId || item.product_id || "",
          productName: item.productName || item.product_name || "Produto",
          quantity: Number(item.quantity || 0),
          unitPrice: Number(item.unitPrice ?? item.unit_price ?? 0),
          total: Number(item.total || 0),
        }))
      : [],
  };
}

function mapGameKey(row) {
  return {
    id: row.id,
    productId: row.product_id,
    productName: row.product_name || "",
    keyCode: row.key_code || row.value || "",
    type: row.type || "key",
    status: row.status,
    orderId: row.order_id || "",
    deliveredAt: row.delivered_at,
    createdAt: row.created_at,
  };
}

async function bootstrap(req) {
  const admin = isAdmin(req);
  const customer = customerSession(req);
  const [categories, products, coupons, orders, gameKeys] = await Promise.all([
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
       ${admin ? "" : "where coalesce(p.active, p.is_active, true) = true"}
       order by p.updated_at desc, p.created_at desc`
    ),
    pool.query(
      `select id, code, type, discount_type, value, discount_value, active, is_active, starts_at, expires_at,
        max_uses, used_count, min_order_value, product_id
       from coupons
       ${admin ? "" : "where coalesce(active, is_active, true) = true and (starts_at is null or starts_at <= now()) and (expires_at is null or expires_at > now())"}
       order by created_at desc`
    ),
    admin
      ? pool.query(
          `select o.*,
            coalesce(
              json_agg(
                json_build_object(
                  'id', oi.id,
                  'productId', oi.product_id,
                  'productName', oi.product_name,
                  'quantity', oi.quantity,
                  'unitPrice', oi.unit_price,
                  'total', oi.total
                )
                order by oi.created_at
              ) filter (where oi.id is not null),
              '[]'::json
            ) as items
           from orders o
           left join order_items oi on oi.order_id = o.id
           group by o.id
           order by o.created_at desc
           limit 50`
        )
      : customer
        ? pool.query("select * from orders where customer_email = $1 order by created_at desc limit 25", [customer.email])
        : Promise.resolve({ rows: [] }),
    admin
      ? pool.query(
          `select d.*, p.name as product_name
           from product_deliverables d
           left join products p on p.id = d.product_id
           order by d.created_at desc
           limit 300`
        )
      : Promise.resolve({ rows: [] }),
  ]);

  return {
    categories: categories.rows.map(mapCategory),
    products: products.rows.map(mapProduct),
    coupons: coupons.rows.map(mapCoupon),
    orders: orders.rows.map(mapOrder),
    gameKeys: gameKeys.rows.map(mapGameKey),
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
       id, name, slug, description, category, category_id, image_url, price, compare_at_price, old_price,
       discount_percent, stock, active, is_active, is_featured, delivery_type, delivery_url
     )
     values (
       coalesce($1::uuid, gen_random_uuid()), $2, $3, $4, $5, $6, $7, $8, $9,
       $9, $10, $11, $12, $12, $13, $14, $15
     )
     on conflict (slug) do update set
       name = excluded.name,
       description = excluded.description,
       category = excluded.category,
       category_id = excluded.category_id,
       image_url = excluded.image_url,
       price = excluded.price,
       compare_at_price = excluded.compare_at_price,
       old_price = excluded.old_price,
       discount_percent = excluded.discount_percent,
       stock = excluded.stock,
       active = excluded.active,
       is_active = excluded.is_active,
       is_featured = excluded.is_featured,
       delivery_type = excluded.delivery_type,
       delivery_url = excluded.delivery_url
     returning *`,
    [
      id,
      name,
      slug,
      String(input.description || ""),
      input.category || input.categoryName || null,
      categoryId,
      image,
      price,
      oldPrice === "" || oldPrice === undefined ? null : money(oldPrice, "Preco antigo"),
      discountPercent === "" || discountPercent === undefined ? null : money(discountPercent, "Desconto"),
      stock,
      input.active ?? input.is_active ?? true,
      input.isFeatured ?? input.is_featured ?? false,
      ["key", "link", "manual"].includes(input.deliveryType || input.delivery_type) ? input.deliveryType || input.delivery_type : "key",
      String(input.deliveryUrl || input.delivery_url || ""),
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
       id, code, type, discount_type, value, discount_value, active, is_active, starts_at, expires_at,
       max_uses, used_count, min_order_value, product_id
     )
     values (coalesce($1::uuid, gen_random_uuid()), $2, $3, $3, $4, $4, $5, $5, $6, $7, $8, coalesce($9, 0), $10, $11)
     on conflict (code) do update set
       type = excluded.type,
       discount_type = excluded.discount_type,
       value = excluded.value,
       discount_value = excluded.discount_value,
       active = excluded.active,
       is_active = excluded.is_active,
       starts_at = excluded.starts_at,
       expires_at = excluded.expires_at,
       max_uses = excluded.max_uses,
       min_order_value = excluded.min_order_value,
       product_id = excluded.product_id
     returning id, code, type, discount_type, value, discount_value, active, is_active, starts_at, expires_at,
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
       id, customer_name, customer_email, customer_phone, subtotal, discount, discount_total, coupon_code,
       total, status, payment_method, mercado_pago_payment_id,
       pix_qr_code, pix_copy_paste, pix_qr_code_base64, pix_ticket_url, expires_at
     )
     values (coalesce($1::uuid, gen_random_uuid()), $2, $3, $4, $5, $6, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16)
     on conflict (id) do update set
       customer_name = excluded.customer_name,
       customer_email = excluded.customer_email,
       customer_phone = excluded.customer_phone,
       subtotal = excluded.subtotal,
       discount = excluded.discount,
       discount_total = excluded.discount_total,
       coupon_code = excluded.coupon_code,
       total = excluded.total,
       status = excluded.status,
       payment_method = excluded.payment_method,
       mercado_pago_payment_id = excluded.mercado_pago_payment_id,
       pix_qr_code = excluded.pix_qr_code,
       pix_copy_paste = excluded.pix_copy_paste,
       pix_qr_code_base64 = excluded.pix_qr_code_base64,
       pix_ticket_url = excluded.pix_ticket_url,
       expires_at = excluded.expires_at,
       updated_at = now()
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
      input.pixCopyPaste || input.pix_copy_paste || input.pixQrCode || input.pix_qr_code || "",
      input.pixQrCodeBase64 || input.pix_qr_code_base64 || "",
      input.pixTicketUrl || input.pix_ticket_url || "",
      input.expiresAt || input.expires_at || null,
    ]
  );
  return mapOrder(result.rows[0]);
}

async function importGameKeys(input) {
  const productId = requireText(input.productId || input.product_id, "Produto");
  if (!isUuid(productId)) throw new Error("Produto invalido");
  const type = String(input.type || input.deliveryType || "key").trim().toLowerCase();
  if (!["key", "link"].includes(type)) throw new Error("Tipo de entregavel invalido");
  const rawKeys = Array.isArray(input.keys)
    ? input.keys
    : String(input.keys || input.keyCode || input.key_code || "")
        .split(/\r?\n|,/)
        .map((item) => item.trim())
        .filter(Boolean);
  const uniqueKeys = [...new Set(rawKeys)];
  if (!uniqueKeys.length) throw new Error("Informe ao menos um entregavel");
  const product = await pool.query("select id from products where id = $1", [productId]);
  if (!product.rows[0]) throw new Error("Produto nao encontrado");
  const client = await pool.connect();
  try {
    await client.query("begin");
    await client.query(
      `update products
       set delivery_type = $2, updated_at = now()
       where id = $1 and coalesce(delivery_type, 'key') <> $2`,
      [productId, type]
    );
    for (const key of uniqueKeys) {
      await client.query(
        `insert into product_deliverables (product_id, type, value, status)
         values ($1, $2, $3, 'available')`,
        [productId, type, key]
      );
      if (type === "key") {
        await client.query(
          `insert into game_keys (product_id, key_code, status)
           values ($1, $2, 'available')`,
          [productId, key]
        );
      }
    }
    await client.query("commit");
    return { imported: uniqueKeys.length };
  } catch (error) {
    await client.query("rollback").catch(() => {});
    throw error;
  } finally {
    client.release();
  }
}

async function logIntegration(provider, message, context = {}, level = "error", client = pool) {
  try {
    await client.query(
      "insert into integration_logs (provider, level, message, context) values ($1, $2, $3, $4::jsonb)",
      [provider, level, message, JSON.stringify(context)]
    );
  } catch {
    // Logging must never block checkout/webhook handling.
  }
}

async function logWebhook({ provider, eventType, paymentId, orderId, payload, status, errorMessage }, client = pool) {
  try {
    await client.query(
      `insert into webhook_logs (provider, event_type, payment_id, order_id, payload, status, error_message)
       values ($1, $2, $3, $4, $5::jsonb, $6, $7)`,
      [
        provider,
        eventType || null,
        paymentId ? String(paymentId) : null,
        isUuid(orderId) ? orderId : null,
        JSON.stringify(payload || {}),
        status || null,
        errorMessage || null,
      ]
    );
  } catch {
    // Webhook logging is best effort.
  }
}

function roundMoney(value) {
  return Math.round((Number(value || 0) + Number.EPSILON) * 100) / 100;
}

function normalizeCartItems(items) {
  if (!Array.isArray(items) || !items.length) throw new Error("Carrinho vazio");
  return items.map((item) => ({
    id: requireText(item.product_id || item.productId || item.id, "Produto"),
    quantity: integer(item.quantity || 1, "Quantidade"),
    variation: String(item.variation || ""),
  }));
}

const firstPurchaseCoupons = new Set(["PRIMEPIXEL30"]);
const activeOrderStatuses = ["pending", "paid", "paid_pending_delivery", "delivered"];

function isFirstPurchaseCoupon(code) {
  return firstPurchaseCoupons.has(String(code || "").trim().toUpperCase());
}

async function assertFirstPurchaseCouponAvailable(code, email, client = pool) {
  if (!isFirstPurchaseCoupon(code)) return;
  const customerEmail = normalizeEmail(email);
  if (!customerEmail) throw new Error(`${code} e exclusivo para primeira compra. Informe o email para validar.`);
  const previous = await client.query(
    `select id
     from orders
     where lower(customer_email) = $1
       and status = any($2::text[])
     limit 1`,
    [customerEmail, activeOrderStatuses]
  );
  if (previous.rows.length) throw new Error(`${code} e exclusivo para a primeira compra deste email.`);
}

async function calculateCart(input, options = {}) {
  const queryClient = options.client || pool;
  const cartItems = normalizeCartItems(input.items || input.cart || []);
  const ids = [...new Set(cartItems.map((item) => item.id).filter(isUuid))];
  const slugs = [...new Set(cartItems.map((item) => item.id).filter((id) => !isUuid(id)))];
  const products = await queryClient.query(
    `select p.*, c.name as category_name
     from products p
     left join categories c on c.id = p.category_id
     where (p.id = any($1::uuid[]) or p.slug = any($2::text[]))
       and coalesce(p.active, p.is_active, true) = true`,
    [ids, slugs]
  );
  const byId = new Map(products.rows.map((row) => [row.id, row]));
  const bySlug = new Map(products.rows.map((row) => [row.slug, row]));
  const lines = cartItems.map((item) => {
    const product = byId.get(item.id) || bySlug.get(item.id);
    if (!product) throw new Error("Produto indisponivel");
    const unitPrice = Number(product.price || 0);
    const subtotal = roundMoney(unitPrice * item.quantity);
    return {
      productId: product.id,
      id: product.id,
      name: product.name,
      image: product.image_url || "",
      variation: item.variation,
      quantity: item.quantity,
      productName: product.name,
      unitPrice,
      price: unitPrice,
      subtotal,
      total: subtotal,
      deliveryType: product.delivery_type || "key",
    };
  });

  const subtotal = roundMoney(lines.reduce((sum, item) => sum + item.subtotal, 0));
  const couponCode = String(input.coupon || input.couponCode || "").trim().toUpperCase();
  let coupon = null;
  let discount = 0;
  let couponMessage = "";

  if (couponCode) {
    const couponResult = await queryClient.query(
      `select id, code, type, discount_type, value, discount_value, active, is_active, starts_at, expires_at,
        max_uses, used_count, min_order_value, product_id
       from coupons
       where code = $1`,
      [couponCode]
    );
    coupon = couponResult.rows[0];
    if (!coupon) throw new Error("Cupom invalido");
    if ((coupon.active ?? coupon.is_active) === false) throw new Error("Cupom inativo");
    const now = Date.now();
    if (coupon.starts_at && new Date(coupon.starts_at).getTime() > now) throw new Error("Cupom ainda nao esta ativo");
    if (coupon.expires_at && new Date(coupon.expires_at).getTime() <= now) throw new Error("Cupom expirado");
    if (coupon.max_uses !== null && Number(coupon.used_count || 0) >= Number(coupon.max_uses)) throw new Error("Cupom sem usos disponiveis");
    if (subtotal < Number(coupon.min_order_value || 0)) throw new Error("Pedido abaixo do minimo do cupom");
    if (coupon.product_id && !lines.some((item) => item.productId === coupon.product_id)) throw new Error("Cupom nao se aplica a estes produtos");
    const couponCustomerEmail = options.customerEmail || input.customer?.email;
    if (couponCustomerEmail) await assertFirstPurchaseCouponAvailable(coupon.code, couponCustomerEmail, queryClient);

    const discountType = coupon.type || coupon.discount_type;
    const discountValue = Number(coupon.value ?? coupon.discount_value ?? 0);
    discount = discountType === "fixed"
      ? discountValue
      : subtotal * (discountValue / 100);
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

function getFirstValue(source, paths) {
  for (const pathParts of paths) {
    let current = source;
    for (const part of pathParts) current = current?.[part];
    if (current !== undefined && current !== null && String(current).trim() !== "") return current;
  }
  return "";
}

async function pixBase64FromCopyPaste(copyPaste) {
  if (!copyPaste) return "";
  const dataUrl = await QRCode.toDataURL(copyPaste, { margin: 1, width: 280 });
  return dataUrl.replace(/^data:image\/png;base64,/, "");
}

async function createMercadoPagoPix({ orderId, total, customer }) {
  const accessToken = process.env.MERCADO_PAGO_ACCESS_TOKEN;
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || `http://127.0.0.1:${port}`;
  if (!accessToken) {
    const fakeCode = `00020126580014br.gov.bcb.pix0136prime-pixel-demo-${orderId.slice(0, 8)}520400005303986540${total.toFixed(2)}5802BR5911PRIME PIXEL6009SAO PAULO62070503***6304TEST`;
    const qrCodeBase64 = await pixBase64FromCopyPaste(fakeCode);
    return {
      paymentId: `demo-${orderId}`,
      qrCode: fakeCode,
      copyPaste: fakeCode,
      qrCodeBase64,
      ticketUrl: `${siteUrl}/checkout/pix-demo/${orderId}`,
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
      status: "pending",
      sandbox: true,
    };
  }

  const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);
  const response = await fetch("https://api.mercadopago.com/v1/payments", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
      "X-Idempotency-Key": orderId,
    },
    body: JSON.stringify({
      transaction_amount: total,
      description: `Pedido Prime Pixel #${orderId}`,
      payment_method_id: "pix",
      external_reference: orderId,
      notification_url: `${siteUrl.replace(/\/$/, "")}/api/webhooks/mercadopago`,
      payer: {
        email: customer.email,
        first_name: customer.name || "Cliente Prime Pixel",
      },
      date_of_expiration: expiresAt.toISOString(),
    }),
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    await logIntegration("mercadopago", "Mercado Pago recusou a criacao do Pix", {
      status: response.status,
      payload,
      orderId,
    });
    throw new Error(payload.message || payload.error || "Mercado Pago recusou a criacao do Pix");
  }
  const transaction = payload.point_of_interaction?.transaction_data || {};
  const copyPaste = transaction.qr_code || "";
  let qrCodeBase64 = String(transaction.qr_code_base64 || "").replace(/^data:image\/png;base64,/, "");
  if (!copyPaste && !qrCodeBase64) {
    await logIntegration("mercadopago", "Resposta Mercado Pago sem QR Code Pix", { payload, orderId });
    throw new Error("Mercado Pago nao retornou QR Code Pix para este pedido");
  }
  if (!qrCodeBase64 && copyPaste) qrCodeBase64 = await pixBase64FromCopyPaste(copyPaste);
  return {
    paymentId: String(payload.id),
    qrCode: copyPaste,
    copyPaste,
    qrCodeBase64,
    ticketUrl: transaction.ticket_url || "",
    expiresAt: payload.date_of_expiration || expiresAt.toISOString(),
    status: payload.status || "pending",
    sandbox: false,
  };
}

async function createPixCheckout(input, req) {
  const session = customerSession(req);
  const customer = {
    name: input.customer?.name || session?.name || "Cliente Prime Pixel",
    email: requireText(input.customer?.email || session?.email, "Email"),
    phone: input.customer?.phone || "",
  };
  const couponCode = String(input.coupon || input.couponCode || "").trim().toUpperCase();

  const client = await pool.connect();
  let quote;
  try {
    await client.query("begin");
    if (isFirstPurchaseCoupon(couponCode)) {
      await client.query("select pg_advisory_xact_lock(hashtext($1))", [`first-purchase:${normalizeEmail(customer.email)}`]);
    }
    quote = await calculateCart(input, { customerEmail: customer.email, client });
    if (quote.total <= 0) throw new Error("Total invalido para Pix");
    const order = await client.query(
      `insert into orders (
        customer_name, customer_email, customer_phone, subtotal, discount, discount_total, coupon_code,
        total, status, payment_method
      )
      values ($1,$2,$3,$4,$5,$5,$6,$7,'pending','pix')
      returning *`,
      [customer.name, customer.email, customer.phone, quote.subtotal, quote.discount, quote.couponCode || null, quote.total]
    );
    const orderId = order.rows[0].id;
    for (const item of quote.items) {
      await client.query(
        `insert into order_items (order_id, product_id, product_name, quantity, unit_price, total, price, variation)
         values ($1,$2,$3,$4,$5,$6,$5,$7)`,
        [orderId, item.productId, item.name, item.quantity, item.unitPrice, item.subtotal, item.variation || null]
      );
    }
    await client.query("commit");

    const pix = await createMercadoPagoPix({ orderId, total: quote.total, customer });
    const updated = await pool.query(
      `update orders
       set mercado_pago_payment_id = $1,
           pix_qr_code = $2,
           pix_copy_paste = $3,
           pix_qr_code_base64 = $4,
           pix_ticket_url = $5,
           expires_at = $6,
           updated_at = now()
       where id = $7
       returning *`,
      [pix.paymentId, pix.qrCode, pix.copyPaste || pix.qrCode, pix.qrCodeBase64, pix.ticketUrl, pix.expiresAt || null, orderId]
    );

    return {
      order: mapOrder(updated.rows[0]),
      orderId,
      paymentId: pix.paymentId,
      qrCode: pix.qrCode,
      pixCopyPaste: pix.copyPaste || pix.qrCode,
      qrCodeBase64: pix.qrCodeBase64,
      ticketUrl: pix.ticketUrl,
      expiresAt: pix.expiresAt,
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

async function readRawBody(req) {
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  return Buffer.concat(chunks);
}

function safeJsonParse(buffer) {
  try {
    return JSON.parse(buffer.toString("utf8") || "{}");
  } catch {
    throw new Error("JSON invalido");
  }
}

function safeTimingEqual(left, right) {
  const leftBuffer = Buffer.from(String(left || ""));
  const rightBuffer = Buffer.from(String(right || ""));
  return leftBuffer.length === rightBuffer.length && crypto.timingSafeEqual(leftBuffer, rightBuffer);
}

function verifyMercadoPagoSignature(req, url, body) {
  const secret = process.env.WEBHOOK_SECRET || process.env.MERCADO_PAGO_WEBHOOK_SECRET;
  if (!secret) return true;
  const xSignature = String(req.headers["x-signature"] || "");
  const xRequestId = String(req.headers["x-request-id"] || "");
  if (!xSignature || !xRequestId) return false;
  const parts = Object.fromEntries(
    xSignature
      .split(",")
      .map((part) => part.trim().split("="))
      .filter((part) => part.length === 2)
  );
  const paymentId = getMercadoPagoPaymentId(body, url);
  const manifest = `id:${paymentId};request-id:${xRequestId};ts:${parts.ts};`;
  const expected = crypto.createHmac("sha256", secret).update(manifest).digest("hex");
  return Boolean(parts.v1) && safeTimingEqual(expected, parts.v1);
}

function getMercadoPagoPaymentId(body, url) {
  const resource = String(body?.resource || "");
  const resourceMatch = resource.match(/\/payments\/(\d+)/);
  return String(
    body?.data?.id ||
      body?.id ||
      url.searchParams.get("data.id") ||
      url.searchParams.get("id") ||
      (resourceMatch ? resourceMatch[1] : "") ||
      ""
  );
}

async function fetchMercadoPagoPayment(paymentId) {
  if (String(paymentId).startsWith("demo-")) {
    return {
      id: paymentId,
      status: "approved",
      external_reference: String(paymentId).replace("demo-", ""),
    };
  }
  const accessToken = process.env.MERCADO_PAGO_ACCESS_TOKEN;
  if (!accessToken) throw new Error("MERCADO_PAGO_ACCESS_TOKEN nao configurado");
  const response = await fetch(`https://api.mercadopago.com/v1/payments/${encodeURIComponent(paymentId)}`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    await logIntegration("mercadopago", "Falha ao consultar pagamento Mercado Pago", {
      status: response.status,
      payload,
      paymentId: String(paymentId),
    });
    throw new Error(payload.message || "Nao foi possivel verificar o pagamento no Mercado Pago");
  }
  return payload;
}

async function findOrderForMercadoPagoPayment(payment, client) {
  const orderId = String(payment.external_reference || payment.metadata?.order_id || "");
  if (isUuid(orderId)) {
    const byReference = await client.query("select * from orders where id = $1 for update", [orderId]);
    if (byReference.rows[0]) return byReference.rows[0];
  }
  const paymentId = String(payment.id || "");
  if (paymentId) {
    const byPayment = await client.query("select * from orders where mercado_pago_payment_id = $1 for update", [paymentId]);
    if (byPayment.rows[0]) return byPayment.rows[0];
  }
  return null;
}

async function deliverOrder(orderId, client) {
  const order = await client.query("select * from orders where id = $1 for update", [orderId]);
  const orderRow = order.rows[0];
  if (!orderRow) throw new Error("Pedido nao encontrado para entrega");
  if (orderRow.status !== "paid") throw new Error("Pedido ainda nao esta pago");
  if (orderRow.delivery_status === "delivered" || orderRow.status === "delivered") {
    return { deliveryStatus: "delivered", duplicate: true };
  }

  const items = await client.query(
    `select oi.*, p.delivery_type, p.delivery_url
     from order_items oi
     join products p on p.id = oi.product_id
     where oi.order_id = $1
     order by oi.created_at`,
    [orderId]
  );
  let pendingDelivery = false;

  for (const item of items.rows) {
    const alreadyDelivered = await client.query(
      "select count(*)::int as count from order_deliveries where order_item_id = $1",
      [item.id]
    );
    const neededQuantity = Number(item.quantity || 0) - Number(alreadyDelivered.rows[0].count || 0);
    if (neededQuantity <= 0) continue;

    const deliveryType = item.delivery_type || "key";
    if (deliveryType === "manual") {
      const stock = await client.query(
        `update products
         set stock = stock - $1
         where id = $2 and stock >= $1
         returning stock`,
        [neededQuantity, item.product_id]
      );
      if (!stock.rowCount) {
        pendingDelivery = true;
        await logIntegration("mercadopago", "Estoque insuficiente para entregar pedido pago", {
          orderId,
          productId: item.product_id,
          quantity: neededQuantity,
        }, "error", client);
        continue;
      }
      pendingDelivery = true;
      for (let index = 0; index < neededQuantity; index += 1) {
        await client.query(
          `insert into order_deliveries (order_id, order_item_id, product_id, type, value, status)
           values ($1, $2, $3, 'manual', null, 'pending')`,
          [orderId, item.id, item.product_id]
        );
      }
      continue;
    }

    const deliverables = await client.query(
      `select id, type, value
       from product_deliverables
       where product_id = $1 and type = $2 and status = 'available'
       order by created_at
       limit $3
       for update skip locked`,
      [item.product_id, deliveryType, neededQuantity]
    );
    let selectedDeliverables = deliverables.rows;
    if (selectedDeliverables.length < neededQuantity) {
      const fallback = await client.query(
        `select id, type, value
         from product_deliverables
         where product_id = $1
           and type in ('key', 'link')
           and type <> $2
           and status = 'available'
         order by created_at
         limit $3
         for update skip locked`,
        [item.product_id, deliveryType, neededQuantity]
      );
      if (fallback.rowCount >= neededQuantity) selectedDeliverables = fallback.rows;
    }
    if (selectedDeliverables.length < neededQuantity) {
      pendingDelivery = true;
      await logIntegration("mercadopago", "Entregaveis insuficientes para pedido pago", {
        orderId,
        productId: item.product_id,
        type: deliveryType,
        quantity: neededQuantity,
        available: selectedDeliverables.length,
      }, "error", client);
      continue;
    }

    const stock = await client.query(
      `update products
       set stock = stock - $1
       where id = $2 and stock >= $1
       returning stock`,
      [neededQuantity, item.product_id]
    );
    if (!stock.rowCount) {
      pendingDelivery = true;
      await logIntegration("mercadopago", "Estoque insuficiente para entregar pedido pago", {
        orderId,
        productId: item.product_id,
        quantity: neededQuantity,
      }, "error", client);
      continue;
    }

    for (const deliverable of selectedDeliverables) {
      await client.query(
        `update product_deliverables
         set status = 'delivered', order_id = $1, order_item_id = $2, reserved_at = coalesce(reserved_at, now()), delivered_at = now(), updated_at = now()
         where id = $3 and status = 'available'`,
        [orderId, item.id, deliverable.id]
      );
      await client.query(
        `insert into order_deliveries (order_id, order_item_id, product_id, type, value, status, delivered_at)
         values ($1, $2, $3, $4, $5, 'delivered', now())`,
        [orderId, item.id, item.product_id, deliverable.type, deliverable.value]
      );
      if (deliverable.type === "key") {
        await client.query(
          `update game_keys
           set status = 'delivered', order_id = $1, delivered_at = now()
           where product_id = $2 and key_code = $3 and status = 'available'`,
          [orderId, item.product_id, deliverable.value]
        );
      }
    }
    await client.query("update order_items set delivered_at = now() where id = $1", [item.id]);
  }

  const deliveryStatus = pendingDelivery ? "paid_pending_delivery" : "delivered";
  await client.query(
    `update orders
     set status = $1, delivery_status = $2, updated_at = now()
     where id = $3`,
    [deliveryStatus, deliveryStatus, orderId]
  );
  await logIntegration("mercadopago", "Entrega digital processada", { orderId, deliveryStatus }, "info", client);
  return { deliveryStatus };
}

async function markMercadoPagoOrderPaid(paymentId) {
  const payment = await fetchMercadoPagoPayment(paymentId);
  if (payment.status !== "approved") return { paid: false, status: payment.status || "ignored", paymentId: String(payment.id || paymentId) };

  const client = await pool.connect();
  try {
    await client.query("begin");
    const orderRow = await findOrderForMercadoPagoPayment(payment, client);
    if (!orderRow) throw new Error("Pedido nao encontrado");
    if (["paid", "delivered", "paid_pending_delivery"].includes(orderRow.status)) {
      await client.query("commit");
      return { paid: true, duplicate: true };
    }
    const orderId = orderRow.id;
    if (orderRow.coupon_code) {
      await client.query("update coupons set used_count = coalesce(used_count, 0) + 1 where code = $1", [orderRow.coupon_code]);
    }
    await client.query(
      `update orders
       set status = 'paid',
           paid_at = now(),
           delivery_status = 'paid',
           mercado_pago_payment_id = coalesce(mercado_pago_payment_id, $1),
           updated_at = now()
       where id = $2`,
      [String(payment.id), orderId]
    );
    const delivery = await deliverOrder(orderId, client);
    await client.query("commit");
    return { paid: true, orderId, paymentId: String(payment.id), deliveryStatus: delivery.deliveryStatus };
  } catch (error) {
    await client.query("rollback").catch(() => {});
    await logIntegration("mercadopago", error.message, { paymentId: String(paymentId), payment });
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

async function getOrderDetails(id) {
  if (!isUuid(id)) throw new Error("Pedido invalido");
  const order = await pool.query("select * from orders where id = $1", [id]);
  if (!order.rows[0]) return null;
  const items = await pool.query(
    `select oi.*, p.image_url
     from order_items oi
     left join products p on p.id = oi.product_id
     where oi.order_id = $1
     order by oi.created_at`,
    [id]
  );
  const paidStatuses = ["paid", "delivered", "paid_pending_delivery"];
  const deliveries = paidStatuses.includes(order.rows[0].status)
    ? await pool.query(
        `select od.*, p.name as product_name
         from order_deliveries od
         left join products p on p.id = od.product_id
         where od.order_id = $1
         order by od.created_at`,
        [id]
      )
    : { rows: [] };
  return {
    order: mapOrder(order.rows[0]),
    items: items.rows.map((item) => ({
      id: item.id,
      productId: item.product_id,
      productName: item.product_name || "Produto",
      image: item.image_url || "",
      quantity: Number(item.quantity || 0),
      unitPrice: Number(item.unit_price ?? item.price ?? 0),
      total: Number(item.total ?? Number(item.quantity || 0) * Number(item.price || 0)),
      deliveredAt: item.delivered_at,
    })),
    deliveries: deliveries.rows.map((row) => ({
      id: row.id,
      productId: row.product_id,
      productName: row.product_name || "",
      type: row.type,
      value: row.value || "",
      status: row.status,
      deliveredAt: row.delivered_at,
    })),
    keys: deliveries.rows
      .filter((row) => row.type === "key" && row.status === "delivered")
      .map((row) => ({
        id: row.id,
        productId: row.product_id,
        productName: row.product_name || "",
        keyCode: row.value || "",
        status: row.status,
        orderId: row.order_id || "",
        deliveredAt: row.delivered_at,
      })),
  };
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
    const password = requireText(body.password, "Senha");
    if (password.length < 6) return send(res, 400, { error: "A senha precisa ter pelo menos 6 caracteres" });
    const result = await pool.query("select id, name, email, password_hash from customers where email = $1", [email]);
    let customer = result.rows[0];
    let created = false;
    if (!customer) {
      const suggestedName = String(body.name || email.split("@")[0] || "Cliente Prime Pixel").trim();
      const createdResult = await pool.query(
        `insert into customers (name, email, phone, password_hash)
         values ($1, $2, $3, $4)
         returning id, name, email`,
        [suggestedName, email, String(body.phone || ""), hashPassword(password)]
      );
      customer = createdResult.rows[0];
      created = true;
    } else if (!verifyPassword(password, customer.password_hash)) {
      return send(res, 401, { error: "Email ou senha invalidos" });
    }
    const token = createSession("customer", { id: customer.id, name: customer.name, email: customer.email });
    setCookie(res, "prime_pixel_customer", token, 30 * 24 * 60 * 60);
    return send(res, 200, { authenticated: true, created, customer: { name: customer.name, email: customer.email } });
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
    try {
      return send(res, 200, await calculateCart(await readBody(req)));
    } catch (error) {
      return sendError(res, 400, error, [error.message]);
    }
  }

  if (url.pathname === "/api/checkout/pix" && req.method === "POST") {
    try {
      return send(res, 200, await createPixCheckout(await readBody(req), req));
    } catch (error) {
      return sendError(res, 400, error, [error.message]);
    }
  }

  if (url.pathname.startsWith("/api/orders/") && req.method === "GET") {
    const parts = url.pathname.split("/").filter(Boolean);
    const id = decodeURIComponent(parts[2] || "");
    const details = await getOrderDetails(id);
    if (!details) return send(res, 404, { error: "Pedido nao encontrado" });
    return send(res, 200, details);
  }

  if (url.pathname === "/api/webhooks/mercadopago" && req.method === "POST") {
    const rawBody = await readRawBody(req);
    const body = safeJsonParse(rawBody);
    if (!verifyMercadoPagoSignature(req, url, body)) return send(res, 401, { error: "Assinatura invalida" });
    const paymentId = getMercadoPagoPaymentId(body, url);
    const eventType = body.action || body.type || url.searchParams.get("topic") || "payment";
    if (!paymentId) {
      await logWebhook({ provider: "mercado_pago", eventType, payload: body, status: "ignored", errorMessage: "payment_id ausente" });
      return send(res, 200, { received: true, ignored: true, reason: "payment_id ausente" });
    }
    try {
      const result = await markMercadoPagoOrderPaid(paymentId);
      await logWebhook({ provider: "mercado_pago", eventType, paymentId, orderId: result.orderId, payload: body, status: result.status || (result.paid ? "processed" : "ignored") });
      return send(res, 200, { received: true, ...result });
    } catch (error) {
      await logWebhook({ provider: "mercado_pago", eventType, paymentId, payload: body, status: "error", errorMessage: error.message });
      throw error;
    }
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

  if (url.pathname === "/api/game-keys" && req.method === "POST") {
    if (!requireAdmin(req, res)) return;
    const result = await importGameKeys(await readBody(req));
    return send(res, 200, { ...(await bootstrap(req)), imported: result.imported });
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
