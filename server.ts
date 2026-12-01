import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import { z } from 'zod';
import { db, initDatabase, getAllSettings, hashPassword, verifyScryptPassword, DEFAULT_SETTINGS } from './src/server/db.ts';

dotenv.config();
initDatabase();

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
const SESSION_COOKIE = 'smp_admin_session';
const UPLOADS_DIR = path.resolve(process.cwd(), 'public', 'uploads');

if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

app.set('trust proxy', 1);
app.use(express.json({ limit: '8mb' }));

// Parse cookies without extra dependencies
function parseCookies(req: Request): Record<string, string> {
  const header = req.headers.cookie;
  if (!header) return {};
  const result: Record<string, string> = {};
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx > 0) {
      const k = part.slice(0, idx).trim();
      const v = part.slice(idx + 1).trim();
      result[k] = decodeURIComponent(v);
    }
  }
  return result;
}

function createSessionToken(): string {
  const payload = Buffer.from(
    JSON.stringify({ role: 'admin', exp: Date.now() + 8 * 60 * 60 * 1000 })
  ).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

function verifySessionToken(token: string | undefined): boolean {
  if (!token) return false;
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payload, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return false;
  }
  try {
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as { role?: string; exp?: number };
    return decoded.role === 'admin' && typeof decoded.exp === 'number' && decoded.exp > Date.now();
  } catch {
    return false;
  }
}

function getAdminTokenFromReq(req: Request): string | undefined {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  const cookies = parseCookies(req);
  return cookies[SESSION_COOKIE];
}

function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const token = getAdminTokenFromReq(req);
  if (!verifySessionToken(token)) {
    res.status(401).json({ error: 'Admin authentication required.' });
    return;
  }
  // CSRF check for cookie-authenticated state-changing requests
  const usedBearer = Boolean(req.headers.authorization?.startsWith('Bearer '));
  if (!usedBearer && ['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)) {
    const origin = req.headers.origin;
    const host = (req.headers['x-forwarded-host'] as string | undefined) || req.headers.host;
    const hasCustomHeader = req.headers['x-requested-with'] === 'XMLHttpRequest';
    if (origin && host) {
      try {
        const originHost = new URL(origin).host;
        if (originHost !== host && !hasCustomHeader) {
          res.status(403).json({ error: 'Cross-origin request blocked.' });
          return;
        }
      } catch {
        res.status(403).json({ error: 'Invalid origin.' });
        return;
      }
    } else if (!hasCustomHeader) {
      res.status(403).json({ error: 'Missing request verification header.' });
      return;
    }
  }
  next();
}

function formatProductRow(row: Record<string, unknown>) {
  const settings = getAllSettings();
  const stockQty = Number(row.stock_qty) || 0;
  let stockStatus: 'In Stock' | 'Low Stock' | 'Out of Stock' = 'In Stock';
  if (stockQty <= 0) stockStatus = 'Out of Stock';
  else if (stockQty <= settings.lowStockThreshold) stockStatus = 'Low Stock';

  return {
    id: Number(row.id),
    name: String(row.name),
    slug: String(row.slug),
    sku: String(row.sku),
    category_id: Number(row.category_id),
    category_name: row.category_name ? String(row.category_name) : undefined,
    category_slug: row.category_slug ? String(row.category_slug) : undefined,
    brand: String(row.brand || ''),
    price: Number(row.price),
    sale_price: row.sale_price !== null && row.sale_price !== undefined ? Number(row.sale_price) : null,
    stock_qty: stockQty,
    stock_status: stockStatus,
    short_description: String(row.short_description || ''),
    description: String(row.description || ''),
    images: safeJsonParse<string[]>(row.images_json, []),
    sizes: safeJsonParse<string[]>(row.sizes_json, []),
    colors: safeJsonParse<string[]>(row.colors_json, []),
    tags: safeJsonParse<string[]>(row.tags_json, []),
    badge: String(row.badge || '') as '' | 'New' | 'Sale' | 'Best Seller',
    is_featured: Boolean(row.is_featured),
    is_new_arrival: Boolean(row.is_new_arrival),
    is_best_seller: Boolean(row.is_best_seller),
    is_published: Boolean(row.is_published),
    created_at: String(row.created_at),
    updated_at: String(row.updated_at),
  };
}

function safeJsonParse<T>(val: unknown, fallback: T): T {
  if (typeof val !== 'string') return fallback;
  try {
    return JSON.parse(val) as T;
  } catch {
    return fallback;
  }
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'item';
}

function sanitizeCsvCell(val: unknown): string {
  const s = String(val ?? '');
  const safe = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
  return `"${safe.replace(/"/g, '""')}"`;
}

// Serve uploaded images safely
app.use('/uploads', express.static(UPLOADS_DIR));

// ==================== PUBLIC STOREFRONT ROUTES ====================

app.get('/api/bootstrap', (_req, res) => {
  const settings = getAllSettings();
  const categories = db
    .prepare(`
      SELECT c.*, (SELECT COUNT(*) FROM products p WHERE p.category_id = c.id AND p.is_published = 1) as product_count
      FROM categories c
      WHERE c.is_visible = 1
      ORDER BY c.sort_order ASC, c.id ASC
    `)
    .all()
    .map((c: unknown) => {
      const row = c as Record<string, unknown>;
      return {
        id: Number(row.id),
        name: String(row.name),
        slug: String(row.slug),
        description: String(row.description || ''),
        image: String(row.image || ''),
        sort_order: Number(row.sort_order),
        is_visible: Boolean(row.is_visible),
        product_count: Number(row.product_count || 0),
      };
    });

  const banners = db
    .prepare('SELECT * FROM banners WHERE is_active = 1 ORDER BY sort_order ASC, id ASC')
    .all()
    .map((b: unknown) => {
      const row = b as Record<string, unknown>;
      return {
        id: Number(row.id),
        title: String(row.title),
        subtitle: String(row.subtitle || ''),
        cta_text: String(row.cta_text || 'Shop Now'),
        cta_link: String(row.cta_link || '/shop'),
        image: String(row.image),
        sort_order: Number(row.sort_order),
        is_active: Boolean(row.is_active),
      };
    });

  const testimonials = db
    .prepare('SELECT * FROM testimonials WHERE is_visible = 1 ORDER BY sort_order ASC, id ASC')
    .all()
    .map((t: unknown) => {
      const row = t as Record<string, unknown>;
      return {
        id: Number(row.id),
        name: String(row.name),
        role: String(row.role || ''),
        city: String(row.city || ''),
        rating: Number(row.rating),
        quote: String(row.quote),
        is_visible: Boolean(row.is_visible),
        sort_order: Number(row.sort_order),
      };
    });

  const faqs = db
    .prepare('SELECT * FROM faqs WHERE is_visible = 1 ORDER BY sort_order ASC, id ASC')
    .all()
    .map((f: unknown) => {
      const row = f as Record<string, unknown>;
      return {
        id: Number(row.id),
        question: String(row.question),
        answer: String(row.answer),
        sort_order: Number(row.sort_order),
        is_visible: Boolean(row.is_visible),
      };
    });

  res.json({ settings, categories, banners, testimonials, faqs });
});

app.get('/api/products', (req, res) => {
  const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
  const category = typeof req.query.category === 'string' ? req.query.category.trim() : '';
  const brand = typeof req.query.brand === 'string' ? req.query.brand.trim() : '';
  const size = typeof req.query.size === 'string' ? req.query.size.trim() : '';
  const color = typeof req.query.color === 'string' ? req.query.color.trim() : '';
  const stock = typeof req.query.stock === 'string' ? req.query.stock.trim() : '';
  const minPrice = req.query.minPrice ? Number(req.query.minPrice) : null;
  const maxPrice = req.query.maxPrice ? Number(req.query.maxPrice) : null;
  const sort = typeof req.query.sort === 'string' ? req.query.sort : 'newest';
  const featured = req.query.featured === '1';
  const newArrival = req.query.newArrival === '1';
  const bestSeller = req.query.bestSeller === '1';
  const onSale = req.query.onSale === '1';
  const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 50));
  const offset = Math.max(0, Number(req.query.offset) || 0);

  const where: string[] = ['p.is_published = 1'];
  const params: Array<string | number> = [];

  if (search) {
    where.push('(p.name LIKE ? OR p.sku LIKE ? OR p.brand LIKE ? OR p.short_description LIKE ?)');
    const like = `%${search}%`;
    params.push(like, like, like, like);
  }
  if (category) {
    where.push('c.slug = ?');
    params.push(category);
  }
  if (brand) {
    where.push('LOWER(p.brand) = LOWER(?)');
    params.push(brand);
  }
  if (size) {
    where.push('p.sizes_json LIKE ?');
    params.push(`%${size}%`);
  }
  if (color) {
    where.push('p.colors_json LIKE ?');
    params.push(`%${color}%`);
  }
  if (stock === 'in_stock') {
    where.push('p.stock_qty > 0');
  }
  if (minPrice !== null && !Number.isNaN(minPrice)) {
    where.push('COALESCE(p.sale_price, p.price) >= ?');
    params.push(minPrice);
  }
  if (maxPrice !== null && !Number.isNaN(maxPrice)) {
    where.push('COALESCE(p.sale_price, p.price) <= ?');
    params.push(maxPrice);
  }
  if (featured) where.push('p.is_featured = 1');
  if (newArrival) where.push('p.is_new_arrival = 1');
  if (bestSeller) where.push('p.is_best_seller = 1');
  if (onSale) where.push('p.sale_price IS NOT NULL AND p.sale_price < p.price');

  let orderBy = 'p.id DESC';
  if (sort === 'price_asc') orderBy = 'COALESCE(p.sale_price, p.price) ASC';
  else if (sort === 'price_desc') orderBy = 'COALESCE(p.sale_price, p.price) DESC';
  else if (sort === 'name_asc') orderBy = 'p.name ASC';
  else if (sort === 'best_seller') orderBy = 'p.is_best_seller DESC, p.id DESC';

  const whereClause = where.join(' AND ');
  const countRow = db
    .prepare(`SELECT COUNT(*) as total FROM products p JOIN categories c ON p.category_id = c.id WHERE ${whereClause}`)
    .get(...params) as { total: number };

  const rows = db
    .prepare(`
      SELECT p.*, c.name as category_name, c.slug as category_slug
      FROM products p
      JOIN categories c ON p.category_id = c.id
      WHERE ${whereClause}
      ORDER BY ${orderBy}
      LIMIT ? OFFSET ?
    `)
    .all(...params, limit, offset) as Array<Record<string, unknown>>;

  res.json({
    products: rows.map(formatProductRow),
    total: countRow.total,
  });
});

app.get('/api/products/:slug', (req, res) => {
  const row = db
    .prepare(`
      SELECT p.*, c.name as category_name, c.slug as category_slug
      FROM products p
      JOIN categories c ON p.category_id = c.id
      WHERE p.slug = ? AND p.is_published = 1
    `)
    .get(req.params.slug) as Record<string, unknown> | undefined;

  if (!row) {
    res.status(404).json({ error: 'Product not found.' });
    return;
  }

  const product = formatProductRow(row);
  const reviews = db
    .prepare('SELECT * FROM product_reviews WHERE product_id = ? AND is_approved = 1 ORDER BY id DESC')
    .all(product.id);

  const relatedRows = db
    .prepare(`
      SELECT p.*, c.name as category_name, c.slug as category_slug
      FROM products p
      JOIN categories c ON p.category_id = c.id
      WHERE p.is_published = 1 AND p.id != ? AND (p.category_id = ? OR p.brand = ?)
      ORDER BY p.is_featured DESC, p.id DESC
      LIMIT 4
    `)
    .all(product.id, product.category_id, product.brand) as Array<Record<string, unknown>>;

  res.json({
    product,
    reviews,
    related: relatedRows.map(formatProductRow),
  });
});

const reviewSchema = z.object({
  author_name: z.string().trim().min(2).max(80),
  city: z.string().trim().max(60).optional().default(''),
  rating: z.number().int().min(1).max(5),
  comment: z.string().trim().min(5).max(800),
});

app.post('/api/products/:id/reviews', (req, res) => {
  const productId = Number(req.params.id);
  if (!Number.isInteger(productId) || productId <= 0) {
    res.status(400).json({ error: 'Invalid product ID.' });
    return;
  }
  const parsed = reviewSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Please fill in your name, rating (1-5), and review comment.' });
    return;
  }
  const exists = db.prepare('SELECT id FROM products WHERE id = ? AND is_published = 1').get(productId);
  if (!exists) {
    res.status(404).json({ error: 'Product not found.' });
    return;
  }
  const info = db
    .prepare('INSERT INTO product_reviews (product_id, author_name, city, rating, comment, is_approved) VALUES (?, ?, ?, ?, ?, 1)')
    .run(productId, parsed.data.author_name, parsed.data.city, parsed.data.rating, parsed.data.comment);

  const created = db.prepare('SELECT * FROM product_reviews WHERE id = ?').get(info.lastInsertRowid);
  res.status(201).json({ review: created });
});

// ==================== ORDERS (STRICTLY CASH ON DELIVERY) ====================

const orderSchema = z.object({
  customer_name: z.string().trim().min(2, 'Full name is required').max(120),
  customer_phone: z.string().trim().min(7, 'Valid phone number is required').max(30),
  customer_email: z.string().trim().email('Valid email required').or(z.literal('')).optional().default(''),
  address: z.string().trim().min(5, 'Complete street address is required').max(300),
  city: z.string().trim().min(2, 'City is required').max(80),
  province: z.string().trim().max(80).optional().default(''),
  postal_code: z.string().trim().max(20).optional().default(''),
  country: z.string().trim().min(2).max(60).optional().default('Pakistan'),
  notes: z.string().trim().max(500).optional().default(''),
  items: z
    .array(
      z.object({
        productId: z.number().int().positive(),
        quantity: z.number().int().min(1).max(50),
        size: z.string().trim().max(120).optional().default(''),
        color: z.string().trim().max(120).optional().default(''),
      })
    )
    .min(1, 'Cart cannot be empty'),
});

app.post('/api/orders', (req, res) => {
  const parsed = orderSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid checkout information.' });
    return;
  }

  const data = parsed.data;
  const settings = getAllSettings();
  if (!settings.codEnabled) {
    res.status(400).json({ error: 'Cash on Delivery checkout is currently paused.' });
    return;
  }

  const normalizedPhone = data.customer_phone.replace(/\D/g, '');
  const cartFingerprint = crypto
    .createHash('sha256')
    .update(normalizedPhone + JSON.stringify(data.items))
    .digest('hex');

  // Prevent accidental duplicate order submission within 15 seconds
  const recentDup = db
    .prepare(
      "SELECT order_number FROM orders WHERE cart_fingerprint = ? AND datetime(created_at) >= datetime('now', '-15 seconds')"
    )
    .get(cartFingerprint) as { order_number: string } | undefined;

  if (recentDup) {
    res.status(409).json({
      error: `Duplicate order detected. Your order ${recentDup.order_number} was already placed.`,
      orderNumber: recentDup.order_number,
    });
    return;
  }

  try {
    const placeOrderTx = db.transaction(() => {
      const resolvedItems: Array<Record<string, unknown>> = [];
      let subtotal = 0;

      for (const reqItem of data.items) {
        const prod = db
          .prepare('SELECT * FROM products WHERE id = ? AND is_published = 1')
          .get(reqItem.productId) as Record<string, unknown> | undefined;

        if (!prod) {
          throw new Error('One or more items in your cart are no longer available.');
        }

        const stockQty = Number(prod.stock_qty);
        if (stockQty < reqItem.quantity) {
          throw new Error(`Insufficient stock for "${String(prod.name)}" (Available: ${stockQty}).`);
        }

        const unitPrice =
          prod.sale_price !== null && prod.sale_price !== undefined && Number(prod.sale_price) < Number(prod.price)
            ? Number(prod.sale_price)
            : Number(prod.price);

        const images = safeJsonParse<string[]>(prod.images_json, []);
        subtotal += unitPrice * reqItem.quantity;

        resolvedItems.push({
          product_id: Number(prod.id),
          name: String(prod.name),
          slug: String(prod.slug),
          sku: String(prod.sku),
          image: images[0] || '/assets/brand/logo.jpg',
          price: unitPrice,
          quantity: reqItem.quantity,
          size: reqItem.size,
          color: reqItem.color,
        });

        db.prepare("UPDATE products SET stock_qty = stock_qty - ?, updated_at = datetime('now') WHERE id = ?").run(
          reqItem.quantity,
          Number(prod.id)
        );
      }

      const shippingFee =
        subtotal >= settings.freeShippingThreshold ? 0 : settings.flatShippingFee;
      const totalAmount = subtotal + shippingFee;

      const lastOrder = db.prepare('SELECT MAX(id) as maxId FROM orders').get() as { maxId: number | null };
      const nextNum = 1001 + Number(lastOrder?.maxId || 0);
      const orderNumber = `SMP-2026-${nextNum}`;

      db.prepare(`
        INSERT INTO orders (
          order_number, customer_name, customer_phone, customer_email,
          address, city, province, postal_code, country, notes,
          items_json, subtotal, shipping_fee, total_amount,
          payment_method, payment_status, status, tracking_note, cart_fingerprint
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Cash on Delivery', 'Pending', 'Order Received', ?, ?)
      `).run(
        orderNumber,
        data.customer_name,
        data.customer_phone,
        data.customer_email,
        data.address,
        data.city,
        data.province,
        data.postal_code,
        data.country,
        data.notes,
        JSON.stringify(resolvedItems),
        subtotal,
        shippingFee,
        totalAmount,
        'Order placed via Cash on Delivery. Pending confirmation.',
        cartFingerprint
      );

      return db.prepare('SELECT * FROM orders WHERE order_number = ?').get(orderNumber) as Record<string, unknown>;
    });

    const created = placeOrderTx();
    res.status(201).json({
      order: {
        ...created,
        items: safeJsonParse(created.items_json, []),
      },
    });
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : 'Unable to place order.' });
  }
});

app.get('/api/orders/track', (req, res) => {
  const orderNumber = typeof req.query.orderNumber === 'string' ? req.query.orderNumber.trim().toUpperCase() : '';
  const phone = typeof req.query.phone === 'string' ? req.query.phone.replace(/\D/g, '') : '';

  if (!orderNumber || phone.length < 4) {
    res.status(400).json({ error: 'Enter your Order Number and at least the last 4 digits of your phone number.' });
    return;
  }

  const row = db.prepare('SELECT * FROM orders WHERE UPPER(order_number) = ?').get(orderNumber) as
    | Record<string, unknown>
    | undefined;

  if (!row) {
    res.status(404).json({ error: 'No order found matching that Order Number.' });
    return;
  }

  const storedDigits = String(row.customer_phone).replace(/\D/g, '');
  if (!storedDigits.endsWith(phone) && storedDigits !== phone) {
    res.status(403).json({ error: 'Phone number does not match our records for this order.' });
    return;
  }

  res.json({
    order: {
      order_number: row.order_number,
      customer_name: row.customer_name,
      city: row.city,
      province: row.province,
      items: safeJsonParse(row.items_json, []),
      subtotal: row.subtotal,
      shipping_fee: row.shipping_fee,
      total_amount: row.total_amount,
      payment_method: row.payment_method,
      payment_status: row.payment_status,
      status: row.status,
      tracking_note: row.tracking_note,
      created_at: row.created_at,
      updated_at: row.updated_at,
    },
  });
});

app.get('/api/orders/confirmation/:orderNumber', (req, res) => {
  const orderNumber = req.params.orderNumber.trim().toUpperCase();
  const row = db.prepare('SELECT * FROM orders WHERE UPPER(order_number) = ?').get(orderNumber) as
    | Record<string, unknown>
    | undefined;

  if (!row) {
    res.status(404).json({ error: 'Order confirmation not found.' });
    return;
  }

  res.json({
    order: {
      order_number: row.order_number,
      customer_name: row.customer_name,
      customer_phone: row.customer_phone,
      customer_email: row.customer_email,
      address: row.address,
      city: row.city,
      province: row.province,
      postal_code: row.postal_code,
      country: row.country,
      notes: row.notes,
      items: safeJsonParse(row.items_json, []),
      subtotal: row.subtotal,
      shipping_fee: row.shipping_fee,
      total_amount: row.total_amount,
      payment_method: row.payment_method,
      payment_status: row.payment_status,
      status: row.status,
      tracking_note: row.tracking_note,
      created_at: row.created_at,
    },
  });
});

// ==================== CONTACT & NEWSLETTER ====================

const inquirySchema = z.object({
  name: z.string().trim().min(2, 'Name is required').max(100),
  phone: z.string().trim().min(7, 'Phone number is required').max(30),
  email: z.string().trim().email('Valid email required').or(z.literal('')).optional().default(''),
  subject: z.string().trim().max(120).optional().default('General Inquiry'),
  message: z.string().trim().min(5, 'Message is required').max(1500),
});

app.post('/api/inquiries', (req, res) => {
  const parsed = inquirySchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Please complete all required fields.' });
    return;
  }
  const d = parsed.data;
  db.prepare('INSERT INTO inquiries (name, phone, email, subject, message) VALUES (?, ?, ?, ?, ?)').run(
    d.name,
    d.phone,
    d.email,
    d.subject,
    d.message
  );
  res.status(201).json({ success: true, message: 'Thank you! Your inquiry has been received.' });
});

const newsletterSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address.'),
});

app.post('/api/newsletter', (req, res) => {
  const parsed = newsletterSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid email.' });
    return;
  }
  const email = parsed.data.email.toLowerCase();
  const existing = db.prepare('SELECT id FROM subscribers WHERE email = ?').get(email);
  if (existing) {
    res.json({ success: true, message: 'You are already subscribed for parts updates.' });
    return;
  }
  db.prepare('INSERT INTO subscribers (email) VALUES (?)').run(email);
  res.status(201).json({ success: true, message: 'Subscribed successfully! Thank you.' });
});

// ==================== ADMIN AUTHENTICATION ====================

function getAuthState() {
  const envPass = process.env.ADMIN_PASSCODE?.trim();
  const row = db.prepare('SELECT password_hash, salt FROM admin_auth WHERE id = 1').get() as
    | { password_hash: string; salt: string }
    | undefined;
  return {
    envManaged: Boolean(envPass),
    hasCustomPassword: Boolean(row),
    isDefaultActive: !envPass && !row,
  };
}

app.get('/api/admin/auth/status', (req, res) => {
  const token = getAdminTokenFromReq(req);
  const authenticated = verifySessionToken(token);
  const state = getAuthState();
  res.json({
    authenticated,
    ...state,
  });
});

app.post('/api/admin/auth/login', (req, res) => {
  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  if (!password) {
    res.status(400).json({ error: 'Password is required.' });
    return;
  }

  const envPass = process.env.ADMIN_PASSCODE?.trim();
  const row = db.prepare('SELECT password_hash, salt FROM admin_auth WHERE id = 1').get() as
    | { password_hash: string; salt: string }
    | undefined;

  let valid = false;
  if (envPass) {
    const a = Buffer.from(password);
    const b = Buffer.from(envPass);
    valid = a.length === b.length && crypto.timingSafeEqual(a, b);
  } else if (row) {
    valid = verifyScryptPassword(password, row.password_hash, row.salt);
  } else {
    // Initial development fallback ('0000') until a custom password is claimed/changed
    valid = password === '0000';
  }

  if (!valid) {
    res.status(401).json({ error: 'Invalid admin password.' });
    return;
  }

  const token = createSessionToken();
  const isHttps = req.secure || req.headers['x-forwarded-proto'] === 'https';
  res.cookie(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: isHttps,
    sameSite: isHttps ? 'none' : 'lax',
    partitioned: isHttps,
    maxAge: 8 * 60 * 60 * 1000,
    path: '/',
  });

  res.json({
    authenticated: true,
    token,
    ...getAuthState(),
  });
});

app.post('/api/admin/auth/logout', (_req, res) => {
  res.clearCookie(SESSION_COOKIE, { path: '/' });
  res.json({ authenticated: false });
});

app.post('/api/admin/auth/change-password', requireAdmin, (req, res) => {
  if (process.env.ADMIN_PASSCODE?.trim()) {
    res.status(400).json({ error: 'Admin passcode is managed via environment configuration.' });
    return;
  }
  const newPassword = typeof req.body?.newPassword === 'string' ? req.body.newPassword.trim() : '';
  if (newPassword.length < 4 || newPassword.length > 128) {
    res.status(400).json({ error: 'New password must be between 4 and 128 characters.' });
    return;
  }
  const { hash, salt } = hashPassword(newPassword);
  db.prepare(`
    INSERT INTO admin_auth (id, password_hash, salt, updated_at)
    VALUES (1, ?, ?, datetime('now'))
    ON CONFLICT(id) DO UPDATE SET password_hash = excluded.password_hash, salt = excluded.salt, updated_at = datetime('now')
  `).run(hash, salt);

  res.json({ success: true, message: 'Admin password updated securely.' });
});

// ==================== ADMIN DASHBOARD & STATS ====================

app.get('/api/admin/dashboard', requireAdmin, (_req, res) => {
  const settings = getAllSettings();
  const orderStats = db
    .prepare(`
      SELECT
        COUNT(*) as totalOrders,
        COALESCE(SUM(CASE WHEN status != 'Cancelled' THEN total_amount ELSE 0 END), 0) as totalSales,
        COALESCE(SUM(CASE WHEN status IN ('Order Received', 'Confirmed', 'Processing', 'Shipped', 'Out for Delivery') THEN 1 ELSE 0 END), 0) as pendingOrders,
        COALESCE(SUM(CASE WHEN status = 'Delivered' THEN 1 ELSE 0 END), 0) as completedOrders
      FROM orders
    `)
    .get() as { totalOrders: number; totalSales: number; pendingOrders: number; completedOrders: number };

  const totalProducts = (db.prepare('SELECT COUNT(*) as cnt FROM products').get() as { cnt: number }).cnt;
  const totalCustomers = (
    db.prepare('SELECT COUNT(DISTINCT customer_phone) as cnt FROM orders').get() as { cnt: number }
  ).cnt;

  const lowStockProducts = db
    .prepare(`
      SELECT p.*, c.name as category_name, c.slug as category_slug
      FROM products p
      JOIN categories c ON p.category_id = c.id
      WHERE p.stock_qty <= ?
      ORDER BY p.stock_qty ASC
      LIMIT 10
    `)
    .all(settings.lowStockThreshold) as Array<Record<string, unknown>>;

  const recentOrders = db
    .prepare('SELECT * FROM orders ORDER BY id DESC LIMIT 8')
    .all()
    .map((o: unknown) => {
      const row = o as Record<string, unknown>;
      return { ...row, items: safeJsonParse(row.items_json, []) };
    });

  const salesByCategory = db
    .prepare(`
      SELECT c.name, COUNT(p.id) as productCount, COALESCE(SUM(p.stock_qty), 0) as stockCount
      FROM categories c
      LEFT JOIN products p ON p.category_id = c.id
      GROUP BY c.id
      ORDER BY c.sort_order ASC
    `)
    .all();

  const ordersByStatus = db
    .prepare(`
      SELECT status, COUNT(*) as count, COALESCE(SUM(total_amount), 0) as value
      FROM orders
      GROUP BY status
    `)
    .all();

  res.json({
    stats: {
      ...orderStats,
      totalProducts,
      totalCustomers,
    },
    lowStockProducts: lowStockProducts.map(formatProductRow),
    recentOrders,
    salesByCategory,
    ordersByStatus,
  });
});

// ==================== ADMIN FILE UPLOAD ====================

app.post('/api/admin/upload', requireAdmin, (req, res) => {
  const dataUrl = typeof req.body?.dataUrl === 'string' ? req.body.dataUrl : '';
  const match = dataUrl.match(/^data:image\/(png|jpeg|jpg|webp);base64,([A-Za-z0-9+/=]+)$/);
  if (!match) {
    res.status(400).json({ error: 'Only PNG, JPG, and WEBP image uploads are supported.' });
    return;
  }

  const ext = match[1] === 'jpeg' ? 'jpg' : match[1];
  const buffer = Buffer.from(match[2], 'base64');
  if (buffer.length > 5 * 1024 * 1024) {
    res.status(400).json({ error: 'Image size must be under 5 MB.' });
    return;
  }

  const filename = `part-${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${ext}`;
  const targetPath = path.resolve(UPLOADS_DIR, filename);
  if (!targetPath.startsWith(UPLOADS_DIR + path.sep)) {
    res.status(400).json({ error: 'Invalid upload path.' });
    return;
  }

  fs.writeFileSync(targetPath, buffer);
  res.status(201).json({ url: `/uploads/${filename}` });
});

// ==================== ADMIN PRODUCT CRUD ====================

const productPayloadSchema = z.object({
  name: z.string().trim().min(2).max(180),
  slug: z.string().trim().max(200).optional(),
  sku: z.string().trim().min(2).max(60),
  category_id: z.number().int().positive(),
  brand: z.string().trim().max(80).optional().default(''),
  price: z.number().int().min(0),
  sale_price: z.number().int().min(0).nullable().optional().default(null),
  stock_qty: z.number().int().min(0),
  short_description: z.string().trim().max(300).optional().default(''),
  description: z.string().trim().max(4000).optional().default(''),
  images: z.array(z.string().trim().min(1)).default([]),
  sizes: z.array(z.string().trim()).default([]),
  colors: z.array(z.string().trim()).default([]),
  tags: z.array(z.string().trim()).default([]),
  badge: z.enum(['', 'New', 'Sale', 'Best Seller']).optional().default(''),
  is_featured: z.boolean().optional().default(false),
  is_new_arrival: z.boolean().optional().default(false),
  is_best_seller: z.boolean().optional().default(false),
  is_published: z.boolean().optional().default(true),
});

app.get('/api/admin/products', requireAdmin, (_req, res) => {
  const rows = db
    .prepare(`
      SELECT p.*, c.name as category_name, c.slug as category_slug
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      ORDER BY p.id DESC
    `)
    .all() as Array<Record<string, unknown>>;
  res.json({ products: rows.map(formatProductRow) });
});

app.post('/api/admin/products', requireAdmin, (req, res) => {
  const parsed = productPayloadSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid product data.' });
    return;
  }
  const d = parsed.data;
  const baseSlug = slugify(d.slug || d.name);
  let uniqueSlug = baseSlug;
  let counter = 1;
  while (db.prepare('SELECT id FROM products WHERE slug = ?').get(uniqueSlug)) {
    uniqueSlug = `${baseSlug}-${counter++}`;
  }

  try {
    const info = db
      .prepare(`
        INSERT INTO products (
          name, slug, sku, category_id, brand, price, sale_price, stock_qty,
          short_description, description, images_json, sizes_json, colors_json,
          tags_json, badge, is_featured, is_new_arrival, is_best_seller, is_published
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `)
      .run(
        d.name,
        uniqueSlug,
        d.sku,
        d.category_id,
        d.brand,
        d.price,
        d.sale_price,
        d.stock_qty,
        d.short_description,
        d.description,
        JSON.stringify(d.images),
        JSON.stringify(d.sizes),
        JSON.stringify(d.colors),
        JSON.stringify(d.tags),
        d.badge,
        d.is_featured ? 1 : 0,
        d.is_new_arrival ? 1 : 0,
        d.is_best_seller ? 1 : 0,
        d.is_published ? 1 : 0
      );
    const created = db
      .prepare('SELECT p.*, c.name as category_name, c.slug as category_slug FROM products p LEFT JOIN categories c ON p.category_id = c.id WHERE p.id = ?')
      .get(info.lastInsertRowid) as Record<string, unknown>;
    res.status(201).json({ product: formatProductRow(created) });
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : 'Could not create product (check SKU uniqueness).' });
  }
});

app.put('/api/admin/products/:id', requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  const parsed = productPayloadSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid product data.' });
    return;
  }
  const d = parsed.data;
  const targetSlug = slugify(d.slug || d.name);

  try {
    db.prepare(`
      UPDATE products SET
        name = ?, slug = ?, sku = ?, category_id = ?, brand = ?, price = ?, sale_price = ?, stock_qty = ?,
        short_description = ?, description = ?, images_json = ?, sizes_json = ?, colors_json = ?,
        tags_json = ?, badge = ?, is_featured = ?, is_new_arrival = ?, is_best_seller = ?, is_published = ?,
        updated_at = datetime('now')
      WHERE id = ?
    `).run(
      d.name,
      targetSlug,
      d.sku,
      d.category_id,
      d.brand,
      d.price,
      d.sale_price,
      d.stock_qty,
      d.short_description,
      d.description,
      JSON.stringify(d.images),
      JSON.stringify(d.sizes),
      JSON.stringify(d.colors),
      JSON.stringify(d.tags),
      d.badge,
      d.is_featured ? 1 : 0,
      d.is_new_arrival ? 1 : 0,
      d.is_best_seller ? 1 : 0,
      d.is_published ? 1 : 0,
      id
    );

    const updated = db
      .prepare('SELECT p.*, c.name as category_name, c.slug as category_slug FROM products p LEFT JOIN categories c ON p.category_id = c.id WHERE p.id = ?')
      .get(id) as Record<string, unknown> | undefined;

    if (!updated) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }
    res.json({ product: formatProductRow(updated) });
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : 'Failed to update product.' });
  }
});

app.post('/api/admin/products/:id/duplicate', requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  const orig = db.prepare('SELECT * FROM products WHERE id = ?').get(id) as Record<string, unknown> | undefined;
  if (!orig) {
    res.status(404).json({ error: 'Product not found.' });
    return;
  }

  const newSlug = `${String(orig.slug)}-copy-${Date.now().toString().slice(-4)}`;
  const newSku = `${String(orig.sku)}-CPY-${Date.now().toString().slice(-4)}`;
  const info = db
    .prepare(`
      INSERT INTO products (
        name, slug, sku, category_id, brand, price, sale_price, stock_qty,
        short_description, description, images_json, sizes_json, colors_json,
        tags_json, badge, is_featured, is_new_arrival, is_best_seller, is_published
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `)
    .run(
      `${String(orig.name)} (Copy)`,
      newSlug,
      newSku,
      orig.category_id,
      orig.brand,
      orig.price,
      orig.sale_price,
      orig.stock_qty,
      orig.short_description,
      orig.description,
      orig.images_json,
      orig.sizes_json,
      orig.colors_json,
      orig.tags_json,
      orig.badge,
      orig.is_featured,
      orig.is_new_arrival,
      orig.is_best_seller,
      0
    );

  const created = db
    .prepare('SELECT p.*, c.name as category_name, c.slug as category_slug FROM products p LEFT JOIN categories c ON p.category_id = c.id WHERE p.id = ?')
    .get(info.lastInsertRowid) as Record<string, unknown>;
  res.status(201).json({ product: formatProductRow(created) });
});

app.post('/api/admin/products/bulk', requireAdmin, (req, res) => {
  const ids = Array.isArray(req.body?.ids) ? (req.body.ids as number[]).filter((n) => Number.isInteger(n)) : [];
  const action = typeof req.body?.action === 'string' ? req.body.action : '';
  if (ids.length === 0) {
    res.status(400).json({ error: 'No products selected.' });
    return;
  }

  const placeholders = ids.map(() => '?').join(',');
  if (action === 'publish') {
    db.prepare(`UPDATE products SET is_published = 1 WHERE id IN (${placeholders})`).run(...ids);
  } else if (action === 'unpublish') {
    db.prepare(`UPDATE products SET is_published = 0 WHERE id IN (${placeholders})`).run(...ids);
  } else if (action === 'delete') {
    db.prepare(`DELETE FROM products WHERE id IN (${placeholders})`).run(...ids);
  } else {
    res.status(400).json({ error: 'Invalid bulk action.' });
    return;
  }
  res.json({ success: true });
});

app.delete('/api/admin/products/:id', requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  db.prepare('DELETE FROM products WHERE id = ?').run(id);
  res.json({ success: true });
});

// ==================== ADMIN CATEGORY MANAGEMENT ====================

app.get('/api/admin/categories', requireAdmin, (_req, res) => {
  const rows = db
    .prepare(`
      SELECT c.*, (SELECT COUNT(*) FROM products p WHERE p.category_id = c.id) as product_count
      FROM categories c
      ORDER BY c.sort_order ASC, c.id ASC
    `)
    .all()
    .map((c: unknown) => {
      const row = c as Record<string, unknown>;
      return {
        ...row,
        is_visible: Boolean(row.is_visible),
      };
    });
  res.json({ categories: rows });
});

app.post('/api/admin/categories', requireAdmin, (req, res) => {
  const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
  if (!name) {
    res.status(400).json({ error: 'Category name is required.' });
    return;
  }
  const slug = slugify(req.body?.slug || name);
  const description = typeof req.body?.description === 'string' ? req.body.description.trim() : '';
  const image = typeof req.body?.image === 'string' ? req.body.image.trim() : '';
  const sortOrder = Number(req.body?.sort_order) || 0;
  const isVisible = req.body?.is_visible !== false ? 1 : 0;

  try {
    const info = db
      .prepare('INSERT INTO categories (name, slug, description, image, sort_order, is_visible) VALUES (?, ?, ?, ?, ?, ?)')
      .run(name, slug, description, image, sortOrder, isVisible);
    const created = db.prepare('SELECT * FROM categories WHERE id = ?').get(info.lastInsertRowid);
    res.status(201).json({ category: created });
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : 'Failed to create category.' });
  }
});

app.put('/api/admin/categories/:id', requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
  if (!name) {
    res.status(400).json({ error: 'Category name is required.' });
    return;
  }
  const slug = slugify(req.body?.slug || name);
  const description = typeof req.body?.description === 'string' ? req.body.description.trim() : '';
  const image = typeof req.body?.image === 'string' ? req.body.image.trim() : '';
  const sortOrder = Number(req.body?.sort_order) || 0;
  const isVisible = req.body?.is_visible !== false ? 1 : 0;

  db.prepare('UPDATE categories SET name = ?, slug = ?, description = ?, image = ?, sort_order = ?, is_visible = ? WHERE id = ?').run(
    name,
    slug,
    description,
    image,
    sortOrder,
    isVisible,
    id
  );
  res.json({ success: true });
});

app.delete('/api/admin/categories/:id', requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  const count = (db.prepare('SELECT COUNT(*) as cnt FROM products WHERE category_id = ?').get(id) as { cnt: number }).cnt;
  if (count > 0) {
    res.status(400).json({ error: 'Reassign or delete products in this category before deleting it.' });
    return;
  }
  db.prepare('DELETE FROM categories WHERE id = ?').run(id);
  res.json({ success: true });
});

// ==================== ADMIN ORDERS & CUSTOMERS ====================

app.get('/api/admin/orders', requireAdmin, (req, res) => {
  const status = typeof req.query.status === 'string' ? req.query.status : '';
  const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
  const where: string[] = ['1=1'];
  const params: Array<string> = [];

  if (status && status !== 'All') {
    where.push('status = ?');
    params.push(status);
  }
  if (search) {
    where.push('(order_number LIKE ? OR customer_name LIKE ? OR customer_phone LIKE ? OR city LIKE ?)');
    const like = `%${search}%`;
    params.push(like, like, like, like);
  }

  const rows = db
    .prepare(`SELECT * FROM orders WHERE ${where.join(' AND ')} ORDER BY id DESC`)
    .all(...params)
    .map((o: unknown) => {
      const row = o as Record<string, unknown>;
      return { ...row, items: safeJsonParse(row.items_json, []) };
    });

  res.json({ orders: rows });
});

app.patch('/api/admin/orders/:id', requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  const status = typeof req.body?.status === 'string' ? req.body.status : undefined;
  const paymentStatus = typeof req.body?.payment_status === 'string' ? req.body.payment_status : undefined;
  const trackingNote = typeof req.body?.tracking_note === 'string' ? req.body.tracking_note : undefined;
  const internalNotes = typeof req.body?.internal_notes === 'string' ? req.body.internal_notes : undefined;

  const existing = db.prepare('SELECT * FROM orders WHERE id = ?').get(id) as Record<string, unknown> | undefined;
  if (!existing) {
    res.status(404).json({ error: 'Order not found.' });
    return;
  }

  db.prepare(`
    UPDATE orders SET
      status = ?,
      payment_status = ?,
      tracking_note = ?,
      internal_notes = ?,
      updated_at = datetime('now')
    WHERE id = ?
  `).run(
    status ?? existing.status,
    paymentStatus ?? existing.payment_status,
    trackingNote ?? existing.tracking_note,
    internalNotes ?? existing.internal_notes,
    id
  );

  const updated = db.prepare('SELECT * FROM orders WHERE id = ?').get(id) as Record<string, unknown>;
  res.json({ order: { ...updated, items: safeJsonParse(updated.items_json, []) } });
});

app.get('/api/admin/orders/export', requireAdmin, (_req, res) => {
  const rows = db.prepare('SELECT * FROM orders ORDER BY id DESC').all() as Array<Record<string, unknown>>;
  const headers = [
    'Order Number',
    'Date',
    'Customer Name',
    'Phone',
    'City',
    'Address',
    'Payment Method',
    'Payment Status',
    'Order Status',
    'Total (PKR)',
  ];
  const lines = [headers.map(sanitizeCsvCell).join(',')];
  for (const r of rows) {
    lines.push(
      [
        r.order_number,
        r.created_at,
        r.customer_name,
        r.customer_phone,
        r.city,
        r.address,
        r.payment_method,
        r.payment_status,
        r.status,
        r.total_amount,
      ]
        .map(sanitizeCsvCell)
        .join(',')
    );
  }
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="sukkur-motors-orders.csv"');
  res.send(lines.join('\n'));
});

app.get('/api/admin/customers', requireAdmin, (_req, res) => {
  const rows = db
    .prepare(`
      SELECT
        customer_phone as phone,
        MAX(customer_name) as name,
        MAX(customer_email) as email,
        MAX(city) as city,
        MAX(address) as address,
        COUNT(*) as orderCount,
        COALESCE(SUM(CASE WHEN status != 'Cancelled' THEN total_amount ELSE 0 END), 0) as totalSpent,
        MAX(created_at) as lastOrderDate
      FROM orders
      GROUP BY customer_phone
      ORDER BY lastOrderDate DESC
    `)
    .all();
  res.json({ customers: rows });
});

// ==================== ADMIN CMS (BANNERS, TESTIMONIALS, FAQS, INQUIRIES, SUBSCRIBERS, SETTINGS) ====================

app.get('/api/admin/cms', requireAdmin, (_req, res) => {
  const banners = db.prepare('SELECT * FROM banners ORDER BY sort_order ASC, id ASC').all();
  const testimonials = db.prepare('SELECT * FROM testimonials ORDER BY sort_order ASC, id ASC').all();
  const faqs = db.prepare('SELECT * FROM faqs ORDER BY sort_order ASC, id ASC').all();
  const inquiries = db.prepare('SELECT * FROM inquiries ORDER BY id DESC').all();
  const subscribers = db.prepare('SELECT * FROM subscribers ORDER BY id DESC').all();
  const settings = getAllSettings();
  res.json({ banners, testimonials, faqs, inquiries, subscribers, settings });
});

app.post('/api/admin/banners', requireAdmin, (req, res) => {
  const { title, subtitle, cta_text, cta_link, image, sort_order, is_active } = req.body;
  const info = db
    .prepare('INSERT INTO banners (title, subtitle, cta_text, cta_link, image, sort_order, is_active) VALUES (?, ?, ?, ?, ?, ?, ?)')
    .run(title || '', subtitle || '', cta_text || 'Shop Now', cta_link || '/shop', image || '', Number(sort_order) || 0, is_active !== false ? 1 : 0);
  res.status(201).json({ banner: db.prepare('SELECT * FROM banners WHERE id = ?').get(info.lastInsertRowid) });
});

app.put('/api/admin/banners/:id', requireAdmin, (req, res) => {
  const { title, subtitle, cta_text, cta_link, image, sort_order, is_active } = req.body;
  db.prepare('UPDATE banners SET title = ?, subtitle = ?, cta_text = ?, cta_link = ?, image = ?, sort_order = ?, is_active = ? WHERE id = ?').run(
    title || '',
    subtitle || '',
    cta_text || 'Shop Now',
    cta_link || '/shop',
    image || '',
    Number(sort_order) || 0,
    is_active ? 1 : 0,
    Number(req.params.id)
  );
  res.json({ success: true });
});

app.delete('/api/admin/banners/:id', requireAdmin, (req, res) => {
  db.prepare('DELETE FROM banners WHERE id = ?').run(Number(req.params.id));
  res.json({ success: true });
});

app.post('/api/admin/testimonials', requireAdmin, (req, res) => {
  const { name, role, city, rating, quote, is_visible, sort_order } = req.body;
  const info = db
    .prepare('INSERT INTO testimonials (name, role, city, rating, quote, is_visible, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?)')
    .run(name || '', role || '', city || '', Number(rating) || 5, quote || '', is_visible !== false ? 1 : 0, Number(sort_order) || 0);
  res.status(201).json({ testimonial: db.prepare('SELECT * FROM testimonials WHERE id = ?').get(info.lastInsertRowid) });
});

app.put('/api/admin/testimonials/:id', requireAdmin, (req, res) => {
  const { name, role, city, rating, quote, is_visible, sort_order } = req.body;
  db.prepare('UPDATE testimonials SET name = ?, role = ?, city = ?, rating = ?, quote = ?, is_visible = ?, sort_order = ? WHERE id = ?').run(
    name || '',
    role || '',
    city || '',
    Number(rating) || 5,
    quote || '',
    is_visible ? 1 : 0,
    Number(sort_order) || 0,
    Number(req.params.id)
  );
  res.json({ success: true });
});

app.delete('/api/admin/testimonials/:id', requireAdmin, (req, res) => {
  db.prepare('DELETE FROM testimonials WHERE id = ?').run(Number(req.params.id));
  res.json({ success: true });
});

app.post('/api/admin/faqs', requireAdmin, (req, res) => {
  const { question, answer, sort_order, is_visible } = req.body;
  const info = db
    .prepare('INSERT INTO faqs (question, answer, sort_order, is_visible) VALUES (?, ?, ?, ?)')
    .run(question || '', answer || '', Number(sort_order) || 0, is_visible !== false ? 1 : 0);
  res.status(201).json({ faq: db.prepare('SELECT * FROM faqs WHERE id = ?').get(info.lastInsertRowid) });
});

app.put('/api/admin/faqs/:id', requireAdmin, (req, res) => {
  const { question, answer, sort_order, is_visible } = req.body;
  db.prepare('UPDATE faqs SET question = ?, answer = ?, sort_order = ?, is_visible = ? WHERE id = ?').run(
    question || '',
    answer || '',
    Number(sort_order) || 0,
    is_visible ? 1 : 0,
    Number(req.params.id)
  );
  res.json({ success: true });
});

app.delete('/api/admin/faqs/:id', requireAdmin, (req, res) => {
  db.prepare('DELETE FROM faqs WHERE id = ?').run(Number(req.params.id));
  res.json({ success: true });
});

app.patch('/api/admin/inquiries/:id', requireAdmin, (req, res) => {
  const status = typeof req.body?.status === 'string' ? req.body.status : 'Reviewed';
  db.prepare('UPDATE inquiries SET status = ? WHERE id = ?').run(status, Number(req.params.id));
  res.json({ success: true });
});

app.put('/api/admin/settings', requireAdmin, (req, res) => {
  const incoming = req.body as Record<string, unknown>;
  const upsert = db.prepare(`
    INSERT INTO site_settings (key, value) VALUES (?, ?)
    ON CONFLICT(key) DO UPDATE SET value = excluded.value
  `);
  const validKeys = new Set(Object.keys(DEFAULT_SETTINGS));
  const tx = db.transaction(() => {
    for (const [key, value] of Object.entries(incoming)) {
      if (validKeys.has(key)) {
        upsert.run(key, JSON.stringify(value));
      }
    }
  });
  tx();
  res.json({ settings: getAllSettings() });
});

// ==================== VITE / STATIC SERVING ====================

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Sukkur Motor's Point server running at http://localhost:${PORT}`);
  });
}

startServer();
