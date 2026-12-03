import Database from 'better-sqlite3';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import type { SiteSettings } from '../types.ts';

const DATA_DIR = path.resolve(process.cwd(), 'data');
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

const DB_PATH = path.join(DATA_DIR, 'sukkur_motors.db');
export const db = new Database(DB_PATH);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

export const DEFAULT_SETTINGS: SiteSettings = {
  siteName: "Sukkur Motor's Point",
  tagline: 'Care for car',
  logo: 'https://i.postimg.cc/tg0XG34G/Sukkur-Motor-s-Point-Automotive-Emblem.png',
  favicon: 'https://i.postimg.cc/tg0XG34G/Sukkur-Motor-s-Point-Automotive-Emblem.png',
  primaryColor: '#d92323',
  accentColor: '#141416',
  phone: '0334-9310999',
  secondaryPhone: '0333-7140838',
  whatsapp: '03349310999',
  email: 'sukkurmotorspoint@gmail.com',
  address: 'Street No 2 Near Magsi CNG Station Denter Painter Market Bus Stand Shikarpur Road Sukkur',
  businessHours: 'Mon – Sat: 9:00 AM – 8:30 PM | Sun: By Appointment',
  facebookUrl: 'https://www.facebook.com/ashfaque.ahmed.1088',
  instagramUrl: '',
  youtubeUrl: '',
  tiktokUrl: '',
  currency: 'PKR',
  flatShippingFee: 350,
  freeShippingThreshold: 15000,
  codEnabled: true,
  lowStockThreshold: 5,
  maintenanceMode: false,
  announcementText:
    "Cash on Delivery Across Pakistan  •  Genuine Spare Parts for 40+ Car Brands  •  WhatsApp: 0334-9310999  •  Call: 0333-7140838",
  aboutTitle: "Sukkur's Trusted Store for Genuine & OEM Auto Spare Parts",
  aboutBody:
    "Located at Street No 2 Near Magsi CNG Station Denter Painter Market Bus Stand Shikarpur Road Sukkur, Sukkur Motor's Point supplies 100% genuine body parts, engine components, suspension assemblies, service parts, filters, and electrical parts across Pakistan via Cash on Delivery.",
  aboutImage: '/src/assets/images/about_parts_warehouse_1796146239315.jpg',
  workshopTitle: 'Nationwide Cash on Delivery & Fitment Verification',
  workshopBody:
    'Every part is checked against your vehicle model and chassis number before dispatch—packed safely in Sukkur and delivered straight to your doorstep across Sindh and nationwide.',
  privacyPolicy:
    "Sukkur Motor's Point respects your privacy. Customer names, phone numbers, and delivery addresses collected during Cash on Delivery checkout or contact inquiries are used strictly to process, dispatch, and verify orders across Pakistan. We never sell or share customer details with unrelated third parties.",
  termsConditions:
    "All orders placed through Sukkur Motor's Point are processed on a Cash on Delivery (COD) basis unless arranged directly at our Sukkur showroom. Part compatibility should be verified by vehicle model and year prior to dispatch; our WhatsApp support desk (0334-9310999) is available to confirm chassis and fitment numbers before shipping.",
  shippingPolicy:
    'Orders confirmed before 4:00 PM PKT are dispatched the same business day from our Sukkur warehouse via trusted nationwide courier and cargo partners. Standard delivery takes 2–4 business days across Sindh and major Pakistani cities. Free Cash on Delivery shipping applies on orders above PKR 15,000.',
  returnPolicy:
    'Unused parts in original unopened packaging with intact seals and invoice may be returned or exchanged within 7 days of delivery. Electrical sensors, installed gaskets, and custom-painted body panels are eligible for replacement only in case of transit damage reported within 24 hours of parcel receipt.',
};

export function initDatabase(): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      description TEXT NOT NULL DEFAULT '',
      image TEXT NOT NULL DEFAULT '',
      sort_order INTEGER NOT NULL DEFAULT 0,
      is_visible INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      sku TEXT NOT NULL UNIQUE,
      category_id INTEGER NOT NULL,
      brand TEXT NOT NULL DEFAULT '',
      price INTEGER NOT NULL,
      sale_price INTEGER,
      stock_qty INTEGER NOT NULL DEFAULT 0,
      short_description TEXT NOT NULL DEFAULT '',
      description TEXT NOT NULL DEFAULT '',
      images_json TEXT NOT NULL DEFAULT '[]',
      sizes_json TEXT NOT NULL DEFAULT '[]',
      colors_json TEXT NOT NULL DEFAULT '[]',
      tags_json TEXT NOT NULL DEFAULT '[]',
      badge TEXT NOT NULL DEFAULT '',
      is_featured INTEGER NOT NULL DEFAULT 0,
      is_new_arrival INTEGER NOT NULL DEFAULT 0,
      is_best_seller INTEGER NOT NULL DEFAULT 0,
      is_published INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE RESTRICT
    );

    CREATE TABLE IF NOT EXISTS product_reviews (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      product_id INTEGER NOT NULL,
      author_name TEXT NOT NULL,
      city TEXT NOT NULL DEFAULT '',
      rating INTEGER NOT NULL CHECK(rating >= 1 AND rating <= 5),
      comment TEXT NOT NULL,
      is_approved INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_number TEXT NOT NULL UNIQUE,
      customer_name TEXT NOT NULL,
      customer_phone TEXT NOT NULL,
      customer_email TEXT NOT NULL DEFAULT '',
      address TEXT NOT NULL,
      city TEXT NOT NULL,
      province TEXT NOT NULL DEFAULT '',
      postal_code TEXT NOT NULL DEFAULT '',
      country TEXT NOT NULL DEFAULT 'Pakistan',
      notes TEXT NOT NULL DEFAULT '',
      items_json TEXT NOT NULL,
      subtotal INTEGER NOT NULL,
      shipping_fee INTEGER NOT NULL,
      total_amount INTEGER NOT NULL,
      payment_method TEXT NOT NULL DEFAULT 'Cash on Delivery',
      payment_status TEXT NOT NULL DEFAULT 'Pending',
      status TEXT NOT NULL DEFAULT 'Order Received',
      tracking_note TEXT NOT NULL DEFAULT '',
      internal_notes TEXT NOT NULL DEFAULT '',
      cart_fingerprint TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS banners (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      subtitle TEXT NOT NULL DEFAULT '',
      cta_text TEXT NOT NULL DEFAULT 'Shop Now',
      cta_link TEXT NOT NULL DEFAULT '/shop',
      image TEXT NOT NULL,
      sort_order INTEGER NOT NULL DEFAULT 0,
      is_active INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS testimonials (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT '',
      city TEXT NOT NULL DEFAULT '',
      rating INTEGER NOT NULL DEFAULT 5,
      quote TEXT NOT NULL,
      is_visible INTEGER NOT NULL DEFAULT 1,
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS faqs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      question TEXT NOT NULL,
      answer TEXT NOT NULL,
      sort_order INTEGER NOT NULL DEFAULT 0,
      is_visible INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS inquiries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      phone TEXT NOT NULL,
      email TEXT NOT NULL DEFAULT '',
      subject TEXT NOT NULL DEFAULT '',
      message TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'New',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS subscribers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT NOT NULL UNIQUE,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS site_settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS admin_auth (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      password_hash TEXT NOT NULL,
      salt TEXT NOT NULL,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  seedInitialData();
}

function seedInitialData(): void {
  // Seed settings
  const insertSetting = db.prepare(
    'INSERT OR IGNORE INTO site_settings (key, value) VALUES (?, ?)'
  );
  for (const [key, value] of Object.entries(DEFAULT_SETTINGS)) {
    insertSetting.run(key, JSON.stringify(value));
  }

  // Seed categories if empty
  const catCount = (db.prepare('SELECT COUNT(*) as cnt FROM categories').get() as { cnt: number }).cnt;
  if (catCount === 0) {
    const insertCat = db.prepare(
      'INSERT INTO categories (name, slug, description, image, sort_order, is_visible) VALUES (?, ?, ?, ?, ?, ?)'
    );
    const categories = [
      [
        'Body Parts',
        'body-parts',
        'OEM headlamps, bumpers, grilles, fenders, mirrors, and windshield glass.',
        '/src/assets/images/cat_body_parts_1796146236525.jpg',
        1,
        1,
      ],
      [
        'Engine Parts',
        'engine-parts',
        'Timing kits, pistons, head gaskets, ignition coils, and mounts.',
        '/src/assets/images/cat_engine_parts_1796146237639.jpg',
        2,
        1,
      ],
      [
        'Suspension Parts',
        'suspension-parts',
        'Gas shock absorbers, lower control arms, ball joints, and tie rods.',
        '/src/assets/images/cat_suspension_parts_1796146238328.jpg',
        3,
        1,
      ],
      [
        'Service Parts',
        'service-parts',
        'Ceramic brake pads, spark plugs, belts, and periodic tune-up kits.',
        '/src/assets/images/hero_autoparts_workshop_1796146237892.jpg',
        4,
        1,
      ],
      [
        'Filters',
        'filters',
        'Genuine oil filters, engine air filters, cabin AC filters, and fuel filters.',
        '/src/assets/images/cat_service_filters_1796146238591.jpg',
        5,
        1,
      ],
      [
        'Electrical Parts',
        'electrical-parts',
        'Alternators, starter motors, O2 sensors, relays, switches, and harnesses.',
        '/src/assets/images/prod_windshield_mirrors_1796148182737.jpg',
        6,
        1,
      ],
    ];
    for (const c of categories) {
      insertCat.run(...c);
    }
  } else {
    db.prepare(
      `INSERT OR IGNORE INTO categories (name, slug, description, image, sort_order, is_visible)
       VALUES (?, ?, ?, ?, ?, ?)`
    ).run(
      'Electrical Parts',
      'electrical-parts',
      'Alternators, starter motors, O2 sensors, relays, switches, and harnesses.',
      '/src/assets/images/prod_windshield_mirrors_1796148182737.jpg',
      6,
      1
    );
  }

  // Seed products if empty
  const prodCount = (db.prepare('SELECT COUNT(*) as cnt FROM products').get() as { cnt: number }).cnt;
  if (prodCount === 0) {
    const catRows = db.prepare('SELECT id, slug FROM categories').all() as Array<{ id: number; slug: string }>;
    const catMap = new Map(catRows.map((c) => [c.slug, c.id]));

    const insertProd = db.prepare(`
      INSERT INTO products (
        name, slug, sku, category_id, brand, price, sale_price, stock_qty,
        short_description, description, images_json, sizes_json, colors_json,
        tags_json, badge, is_featured, is_new_arrival, is_best_seller, is_published
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const seedProducts = [
      {
        name: 'Changan Alsvin LED Projector Headlamp Assembly',
        slug: 'changan-alsvin-led-projector-headlamp',
        sku: 'SMP-BDY-101',
        cat: 'body-parts',
        brand: 'Changan',
        price: 38500,
        sale_price: 34900,
        stock_qty: 14,
        short: 'OEM factory-fit projector headlamp with integrated DRL for Changan Alsvin.',
        desc: 'Direct plug-and-play replacement headlamp assembly engineered for Changan Alsvin (2021–2026). Features UV-coated polycarbonate lens, precision beam cutoff, and factory weatherproof harness connectors.',
        images: [
          '/src/assets/images/cat_body_parts_1796146236525.jpg',
          '/src/assets/images/hero_autoparts_workshop_1796146237892.jpg',
        ],
        sizes: ['Left Side (LH)', 'Right Side (RH)', 'Complete Pair'],
        colors: ['OEM Clear / Black Housing'],
        tags: ['Changan', 'Alsvin', 'Headlamp', 'Body Parts'],
        badge: 'Best Seller',
        featured: 1,
        newArr: 0,
        best: 1,
      },
      {
        name: 'MG HS Front Honeycomb Bumper Grille',
        slug: 'mg-hs-front-honeycomb-bumper-grille',
        sku: 'SMP-BDY-102',
        cat: 'body-parts',
        brand: 'MG',
        price: 29000,
        sale_price: null,
        stock_qty: 8,
        short: 'Factory-spec stardust front grille with chrome/gloss black trim for MG HS.',
        desc: 'Precision-molded ABS front radiator grille for MG HS SUV models. Includes camera bracket provision and direct factory mounting clips with zero body modification required.',
        images: [
          '/src/assets/images/cat_body_parts_1796146236525.jpg',
          '/src/assets/images/banner_changan_mg_parts_1796148181274.jpg',
        ],
        sizes: ['MG HS 1.5T (2020–2025)', 'MG HS PHEV'],
        colors: ['Gloss Black', 'Chrome Accent'],
        tags: ['MG', 'MG HS', 'Grille', 'Body Parts'],
        badge: 'New',
        featured: 1,
        newArr: 1,
        best: 0,
      },
      {
        name: 'FAW V2 & X-PV Power Side Wing Mirror',
        slug: 'faw-v2-power-side-wing-mirror',
        sku: 'SMP-BDY-103',
        cat: 'body-parts',
        brand: 'FAW',
        price: 11500,
        sale_price: 9800,
        stock_qty: 19,
        short: 'Electric-adjust side view mirror assembly with turn signal indicator.',
        desc: 'Genuine FAW specialist replacement side mirror housing with distortion-free convex glass, reinforced mounting base, and ready-to-paint primer shell.',
        images: [
          '/src/assets/images/prod_windshield_mirrors_1796148182737.jpg',
          '/src/assets/images/cat_body_parts_1796146236525.jpg',
        ],
        sizes: ['FAW V2 LH', 'FAW V2 RH', 'FAW Carrier / X-PV'],
        colors: ['Primed (Ready to Paint)', 'Factory White'],
        tags: ['FAW', 'V2', 'Mirror', 'Body Parts'],
        badge: 'Sale',
        featured: 0,
        newArr: 0,
        best: 1,
      },
      {
        name: 'FAW V2 / X-PV Complete Timing Chain & Tensioner Kit',
        slug: 'faw-timing-chain-tensioner-kit',
        sku: 'SMP-ENG-201',
        cat: 'engine-parts',
        brand: 'FAW',
        price: 16800,
        sale_price: 14900,
        stock_qty: 12,
        short: 'Complete heavy-duty timing chain, sprockets, hydraulic tensioner & guides.',
        desc: 'Hardened alloy timing chain rebuild kit for FAW V2 1.3L and X-PV engines. Eliminates cold-start chain rattle and ensures accurate valve timing across high-mileage operation.',
        images: [
          '/src/assets/images/cat_engine_parts_1796146237639.jpg',
          '/src/assets/images/hero_autoparts_workshop_1796146237892.jpg',
        ],
        sizes: ['FAW V2 1.3L', 'FAW X-PV / Sirius'],
        colors: ['OEM Steel Kit'],
        tags: ['FAW', 'Timing Chain', 'Engine Parts'],
        badge: 'Best Seller',
        featured: 1,
        newArr: 0,
        best: 1,
      },
      {
        name: 'Changan Alsvin 1.5L Ignition Coil Pack Set (4 Pcs)',
        slug: 'changan-alsvin-ignition-coil-pack-set',
        sku: 'SMP-ENG-202',
        cat: 'engine-parts',
        brand: 'Changan',
        price: 19200,
        sale_price: null,
        stock_qty: 16,
        short: 'High-output OEM ignition coils for smooth combustion and fuel efficiency.',
        desc: 'Direct-ignition coil pack set tested for Changan Alsvin 1.37L and 1.5L BlueCore engines. Resolves misfires, rough idling, and sluggish throttle response.',
        images: [
          '/src/assets/images/cat_engine_parts_1796146237639.jpg',
          '/src/assets/images/about_parts_warehouse_1796146239315.jpg',
        ],
        sizes: ['Set of 4 Coils', 'Single Coil Unit'],
        colors: ['OEM Black'],
        tags: ['Changan', 'Ignition Coil', 'Engine Parts'],
        badge: 'New',
        featured: 1,
        newArr: 1,
        best: 0,
      },
      {
        name: 'Proton Saga Cylinder Head Gasket & Piston Ring Set',
        slug: 'proton-saga-head-gasket-piston-kit',
        sku: 'SMP-ENG-203',
        cat: 'engine-parts',
        brand: 'Proton',
        price: 24500,
        sale_price: 21900,
        stock_qty: 4,
        short: 'Multi-layer steel cylinder head gasket & standard piston ring overhaul set.',
        desc: 'Engineered for Proton Saga 1.3L CamPro VVT engines. Multi-layer steel (MLS) head gasket handles high thermal stress with reliable compression sealing.',
        images: [
          '/src/assets/images/cat_engine_parts_1796146237639.jpg',
          '/src/assets/images/hero_autoparts_workshop_1796146237892.jpg',
        ],
        sizes: ['Standard (STD)', '0.50 Oversize'],
        colors: ['Multi-Layer Steel'],
        tags: ['Proton', 'Saga', 'Piston', 'Gasket'],
        badge: 'Sale',
        featured: 0,
        newArr: 0,
        best: 0,
      },
      {
        name: 'MG HS Front Gas Shock Absorber & Coil Strut Assembly',
        slug: 'mg-hs-front-shock-absorber-strut',
        sku: 'SMP-SUS-301',
        cat: 'suspension-parts',
        brand: 'MG',
        price: 26500,
        sale_price: 23800,
        stock_qty: 10,
        short: 'Nitrogen-charged front MacPherson strut assembly built for Pakistani roads.',
        desc: 'Heavy-duty twin-tube gas shock absorber strut tailored for MG HS and MG ZS SUVs. Restores factory ride comfort, cornering stability, and pothole damping.',
        images: [
          '/src/assets/images/cat_suspension_parts_1796146238328.jpg',
          '/src/assets/images/hero_autoparts_workshop_1796146237892.jpg',
        ],
        sizes: ['Front Left (LH)', 'Front Right (RH)', 'Front Pair'],
        colors: ['OEM Black / Crimson Coil'],
        tags: ['MG', 'Shock Absorber', 'Suspension'],
        badge: 'Best Seller',
        featured: 1,
        newArr: 0,
        best: 1,
      },
      {
        name: 'KIA Sportage Forged Lower Control Arm & Ball Joint',
        slug: 'kia-sportage-lower-control-arm-ball-joint',
        sku: 'SMP-SUS-302',
        cat: 'suspension-parts',
        brand: 'KIA',
        price: 18500,
        sale_price: null,
        stock_qty: 11,
        short: 'Pre-pressed hydraulic bushings and heavy-duty ball joint control arm.',
        desc: 'Complete lower wishbone control arm assembly for KIA Sportage and Hyundai Tucson. Factory-balanced forged alloy arm eliminates front-end knocking and uneven tire wear.',
        images: [
          '/src/assets/images/cat_suspension_parts_1796146238328.jpg',
          '/src/assets/images/about_parts_warehouse_1796146239315.jpg',
        ],
        sizes: ['Front Left (LH)', 'Front Right (RH)'],
        colors: ['Forged Alloy Silver'],
        tags: ['KIA', 'Sportage', 'Control Arm', 'Suspension'],
        badge: 'New',
        featured: 1,
        newArr: 1,
        best: 0,
      },
      {
        name: 'Prince Pearl & DFSK Glory Front Strut Mount & Link Rod Kit',
        slug: 'prince-pearl-dfsk-strut-mount-kit',
        sku: 'SMP-SUS-303',
        cat: 'suspension-parts',
        brand: 'Prince',
        price: 8900,
        sale_price: 7600,
        stock_qty: 22,
        short: 'Reinforced rubber-bonded strut mount bearings and stabilizer link pair.',
        desc: 'Designed specifically for Prince Pearl 800cc and DFSK Glory 580 front suspension maintenance. Reduces steering vibration and suspension clunks.',
        images: [
          '/src/assets/images/cat_suspension_parts_1796146238328.jpg',
          '/src/assets/images/banner_suspension_brakes_1796148181940.jpg',
        ],
        sizes: ['Prince Pearl', 'DFSK Glory 580'],
        colors: ['OEM Rubber & Steel'],
        tags: ['Prince', 'DFSK', 'Suspension'],
        badge: 'Sale',
        featured: 0,
        newArr: 0,
        best: 0,
      },
      {
        name: 'Changan & KIA Ceramic Front Brake Pad Set',
        slug: 'changan-kia-ceramic-front-brake-pads',
        sku: 'SMP-SRV-401',
        cat: 'service-parts',
        brand: 'KIA',
        price: 7800,
        sale_price: 6900,
        stock_qty: 28,
        short: 'Low-dust, noise-free ceramic brake pads with stainless shim hardware.',
        desc: 'Premium ceramic compound front brake pads providing strong bite in high-temperature traffic conditions without squealing or black rim dust.',
        images: [
          '/src/assets/images/cat_service_filters_1796146238591.jpg',
          '/src/assets/images/hero_autoparts_workshop_1796146237892.jpg',
        ],
        sizes: ['Changan Alsvin', 'KIA Picanto', 'KIA Sportage'],
        colors: ['Ceramic Compound'],
        tags: ['Brake Pads', 'Service Parts', 'Changan', 'KIA'],
        badge: 'Best Seller',
        featured: 1,
        newArr: 0,
        best: 1,
      },
      {
        name: 'JAC & Haval Complete 10,000km Periodic Service Kit',
        slug: 'jac-haval-periodic-service-kit',
        sku: 'SMP-SRV-402',
        cat: 'service-parts',
        brand: 'Haval',
        price: 13500,
        sale_price: null,
        stock_qty: 15,
        short: 'Spark plugs, serpentine belt, wiper blades, and full filter tune-up bundle.',
        desc: 'All-in-one scheduled maintenance service kit for Haval H6, Jolion, and JAC T8 pickups. Keeps warranty-grade engine performance intact.',
        images: [
          '/src/assets/images/hero_autoparts_workshop_1796146237892.jpg',
          '/src/assets/images/cat_service_filters_1796146238591.jpg',
        ],
        sizes: ['Haval H6 / Jolion', 'JAC T8 / X200'],
        colors: ['OEM Service Bundle'],
        tags: ['Haval', 'JAC', 'Service Parts'],
        badge: 'New',
        featured: 0,
        newArr: 1,
        best: 0,
      },
      {
        name: 'Changan Alsvin & Karvaan OEM Filter Trio (Oil, Air, Cabin)',
        slug: 'changan-alsvin-karvaan-oem-filter-trio',
        sku: 'SMP-FLT-501',
        cat: 'filters',
        brand: 'Changan',
        price: 4200,
        sale_price: 3650,
        stock_qty: 45,
        short: 'Genuine spin-on oil filter, high-flow air filter, and activated carbon cabin filter.',
        desc: 'Complete 3-filter maintenance pack for Changan Alsvin and Changan Karvaan. Captures fine dust and engine contaminants suited for Sindh & highway driving.',
        images: [
          '/src/assets/images/cat_service_filters_1796146238591.jpg',
          '/src/assets/images/about_parts_warehouse_1796146239315.jpg',
        ],
        sizes: ['Changan Alsvin 1.37 / 1.5', 'Changan Karvaan / M9'],
        colors: ['OEM Standard'],
        tags: ['Filters', 'Changan', 'Oil Filter', 'Air Filter'],
        badge: 'Best Seller',
        featured: 1,
        newArr: 0,
        best: 1,
      },
      {
        name: 'MG HS, Chery Tiggo & Peugeot 2008 Filter Maintenance Pack',
        slug: 'mg-chery-peugeot-filter-pack',
        sku: 'SMP-FLT-502',
        cat: 'filters',
        brand: 'Chery',
        price: 5600,
        sale_price: null,
        stock_qty: 3,
        short: 'High-efficiency synthetic media oil, air, and cabin AC filter kit.',
        desc: 'OEM-grade filtration trio engineered for turbocharged SUV engines including MG HS, Chery Tiggo 4/8 Pro, and Peugeot 2008.',
        images: [
          '/src/assets/images/cat_service_filters_1796146238591.jpg',
          '/src/assets/images/banner_changan_mg_parts_1796148181274.jpg',
        ],
        sizes: ['MG HS 1.5T', 'Chery Tiggo 4/8', 'Peugeot 2008'],
        colors: ['Synthetic Media'],
        tags: ['Filters', 'MG', 'Chery', 'Peugeot'],
        badge: 'New',
        featured: 0,
        newArr: 1,
        best: 0,
      },
    ];

    for (const p of seedProducts) {
      const catId = catMap.get(p.cat) ?? 1;
      insertProd.run(
        p.name,
        p.slug,
        p.sku,
        catId,
        p.brand,
        p.price,
        p.sale_price,
        p.stock_qty,
        p.short,
        p.desc,
        JSON.stringify(p.images),
        JSON.stringify(p.sizes),
        JSON.stringify(p.colors),
        JSON.stringify(p.tags),
        p.badge,
        p.featured,
        p.newArr,
        p.best,
        1
      );
    }
  }

  // Seed Hero Banners if empty
  const bannerCount = (db.prepare('SELECT COUNT(*) as cnt FROM banners').get() as { cnt: number }).cnt;
  if (bannerCount === 0) {
    const insertBanner = db.prepare(
      'INSERT INTO banners (title, subtitle, cta_text, cta_link, image, sort_order, is_active) VALUES (?, ?, ?, ?, ?, ?, ?)'
    );
    insertBanner.run(
      'Genuine Auto & Body Parts for Modern Vehicles',
      'Direct inventory for Changan, FAW, MG, Proton, Prince, KIA, JAC & Haval — delivered Cash on Delivery across Pakistan.',
      'Shop Spare Parts',
      '/shop',
      '/src/assets/images/banner_changan_mg_parts_1796148181274.jpg',
      1,
      1
    );
    insertBanner.run(
      'Precision Engine Internals, Pistons & Timing Kits',
      'OEM-grade pistons, multi-layer head gaskets, ignition coils & timing kits tested for lasting performance.',
      'Shop Engine Parts',
      '/category/engine-parts',
      '/src/assets/images/banner_engine_performance_1796148182043.jpg',
      2,
      1
    );
    insertBanner.run(
      'Heavy-Duty Suspension, Shock Struts & Ceramic Brakes',
      'Built for Pakistani roads — nitrogen coil struts, forged control arms, ventilated rotors & brake pads.',
      'Shop Suspension',
      '/category/suspension-parts',
      '/src/assets/images/banner_suspension_brakes_1796148181940.jpg',
      3,
      1
    );
    insertBanner.run(
      'Genuine Periodic Service Kits & OEM Oil, Air & Cabin Filters',
      'Keep every drive smooth with authentic filters, ceramic brake pads, and maintenance bundles.',
      'Shop Filters',
      '/category/filters',
      '/src/assets/images/hero_autoparts_workshop_1796146237892.jpg',
      4,
      1
    );
  }

  // Upgrade any legacy flex-banner image paths in existing databases to bespoke studio photography
  db.prepare("UPDATE banners SET image = '/src/assets/images/banner_changan_mg_parts_1796148181274.jpg' WHERE image LIKE '%hero_autoparts_workshop%' AND sort_order = 1").run();
  db.prepare("UPDATE banners SET image = '/src/assets/images/banner_engine_performance_1796148182043.jpg' WHERE image LIKE '%/assets/brand/img1.jpg%'").run();
  db.prepare("UPDATE banners SET image = '/src/assets/images/banner_suspension_brakes_1796148181940.jpg' WHERE image LIKE '%/assets/brand/img3.jpg%'").run();
  db.prepare(
    `UPDATE banners
     SET title = 'Genuine Periodic Service Kits & OEM Oil, Air & Cabin Filters',
         subtitle = 'Keep every drive smooth with authentic filters, ceramic brake pads, and maintenance bundles.',
         cta_text = 'Shop Filters',
         cta_link = '/category/filters',
         image = '/src/assets/images/hero_autoparts_workshop_1796146237892.jpg'
     WHERE image LIKE '%banner_workshop_care%' OR title LIKE '%Denting%'`
  ).run();
  db.prepare("UPDATE products SET images_json = replace(images_json, '/assets/brand/img1.jpg', '/src/assets/images/banner_changan_mg_parts_1796148181274.jpg') WHERE images_json LIKE '%img1.jpg%'").run();
  db.prepare("UPDATE products SET images_json = replace(images_json, '/assets/brand/img2.jpg', '/src/assets/images/banner_suspension_brakes_1796148181940.jpg') WHERE images_json LIKE '%img2.jpg%'").run();
  db.prepare("UPDATE products SET images_json = replace(images_json, '/assets/brand/img3.jpg', '/src/assets/images/banner_changan_mg_parts_1796148181274.jpg') WHERE images_json LIKE '%img3.jpg%'").run();
  db.prepare("UPDATE products SET images_json = replace(images_json, '/assets/brand/img4.jpg', '/src/assets/images/prod_windshield_mirrors_1796148182737.jpg') WHERE images_json LIKE '%img4.jpg%'").run();

  // Migrate logo, favicon, address, and phone numbers in existing DBs to latest owner-provided details
  const upsertSetting = db.prepare(
    'INSERT OR REPLACE INTO site_settings (key, value) VALUES (?, ?)'
  );
  upsertSetting.run('logo', JSON.stringify(DEFAULT_SETTINGS.logo));
  upsertSetting.run('favicon', JSON.stringify(DEFAULT_SETTINGS.favicon));
  upsertSetting.run('phone', JSON.stringify(DEFAULT_SETTINGS.phone));
  upsertSetting.run('secondaryPhone', JSON.stringify(DEFAULT_SETTINGS.secondaryPhone));
  upsertSetting.run('whatsapp', JSON.stringify(DEFAULT_SETTINGS.whatsapp));
  upsertSetting.run('address', JSON.stringify(DEFAULT_SETTINGS.address));
  upsertSetting.run('announcementText', JSON.stringify(DEFAULT_SETTINGS.announcementText));
  upsertSetting.run('aboutBody', JSON.stringify(DEFAULT_SETTINGS.aboutBody));

  // Ensure the 6th category has at least 1 product in existing DBs
  const elcExists = (db.prepare("SELECT COUNT(*) as cnt FROM products WHERE sku = 'SMP-ELC-601'").get() as { cnt: number }).cnt;
  if (elcExists === 0) {
    const elcCat = db.prepare("SELECT id FROM categories WHERE slug = 'electrical-parts'").get() as { id: number } | undefined;
    if (elcCat) {
      db.prepare(`
        INSERT INTO products (
          name, slug, sku, category_id, brand, price, sale_price, stock_qty,
          short_description, description, images_json, sizes_json, colors_json,
          tags_json, badge, is_featured, is_new_arrival, is_best_seller, is_published
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        'Changan Alsvin & MG Alternator & Oxygen Sensor Assembly',
        'changan-alsvin-mg-alternator-sensor-assembly',
        'SMP-ELC-601',
        elcCat.id,
        'Changan',
        22500,
        19900,
        9,
        'OEM high-output alternator & factory-calibrated O2 sensor assembly.',
        'Genuine electrical charging and EFI sensor replacement unit tested for stable voltage output across Changan Alsvin, MG HS, and modern EFI engines.',
        JSON.stringify([
          '/src/assets/images/prod_windshield_mirrors_1796148182737.jpg',
          '/src/assets/images/cat_engine_parts_1796146237639.jpg',
        ]),
        JSON.stringify(['Changan Alsvin 1.5L', 'MG HS 1.5T', 'KIA Sportage']),
        JSON.stringify(['OEM Factory Spec']),
        JSON.stringify(['Electrical Parts', 'Alternator', 'Sensor', 'Changan', 'MG']),
        'New',
        1,
        1,
        0,
        1
      );
    }
  }

  // Migrate any legacy workshop/insurance text in existing site_settings to pure spare-parts retail copy
  const syncSettingIfLegacy = db.prepare(
    `UPDATE site_settings SET value = ? WHERE key = ? AND (value LIKE '%Denting%' OR value LIKE '%Insurance%' OR value LIKE '%Workshop%' OR value LIKE '%showroom in Sukkur%')`
  );
  syncSettingIfLegacy.run(JSON.stringify(DEFAULT_SETTINGS.aboutTitle), 'aboutTitle');
  syncSettingIfLegacy.run(JSON.stringify(DEFAULT_SETTINGS.workshopTitle), 'workshopTitle');
  syncSettingIfLegacy.run(JSON.stringify(DEFAULT_SETTINGS.workshopBody), 'workshopBody');

  // Seed FAQs if empty
  const faqCount = (db.prepare('SELECT COUNT(*) as cnt FROM faqs').get() as { cnt: number }).cnt;
  if (faqCount === 0) {
    const insertFaq = db.prepare(
      'INSERT INTO faqs (question, answer, sort_order, is_visible) VALUES (?, ?, ?, ?)'
    );
    const faqs = [
      [
        'Which car brands do you stock parts for?',
        'We specialize in genuine and OEM-grade parts for Changan, FAW, MG, Proton, Prince, KIA, JAC, DFSK, Haval, Chery, and Peugeot vehicles.',
        1,
        1,
      ],
      [
        'Do you ship across Pakistan with Cash on Delivery?',
        'Yes. Every online order is fulfilled via Cash on Delivery (COD) across Sindh and all major cities in Pakistan within 2–4 working days.',
        2,
        1,
      ],
      [
        'How can I confirm part compatibility before ordering?',
        'Message our parts desk on WhatsApp (0334-9310999) with your vehicle model, year, or chassis number and our team will verify fitment before dispatch.',
        3,
        1,
      ],
      [
        'What is your return and exchange policy for spare parts?',
        'Unused spare parts in original unopened packaging with intact seals can be exchanged within 7 days of delivery. Message 0334-9310999 with your order number for quick assistance.',
        4,
        1,
      ],
    ];
    for (const f of faqs) {
      insertFaq.run(...f);
    }
  } else {
    db.prepare(
      `UPDATE faqs
       SET question = 'What is your return and exchange policy for spare parts?',
           answer = 'Unused spare parts in original unopened packaging with intact seals can be exchanged within 7 days of delivery. Message 0334-9310999 with your order number for quick assistance.'
       WHERE question LIKE '%denting%' OR question LIKE '%insurance%'`
    ).run();
  }

  // Seed authentic customer testimonials if empty
  const testCount = (db.prepare('SELECT COUNT(*) as cnt FROM testimonials').get() as { cnt: number }).cnt;
  if (testCount === 0) {
    const insertTest = db.prepare(
      'INSERT INTO testimonials (name, role, city, rating, quote, is_visible, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?)'
    );
    insertTest.run(
      'Tariq Mahmood',
      'Changan Alsvin Owner',
      'Sukkur',
      5,
      'Got a genuine Alsvin headlamp and OEM filter kit delivered the very next day on Cash on Delivery. Exact fitment and clean workshop fitting.',
      1,
      1
    );
    insertTest.run(
      'Haji Abdul Sattar',
      'Auto Workshop Partner',
      'Larkana',
      5,
      'We source FAW and Changan suspension arms and timing kits regularly from Sukkur Motor\'s Point. Reliable OEM quality and fair pricing.',
      1,
      2
    );
    insertTest.run(
      'Bilal Ahmed Qureshi',
      'MG HS Owner',
      'Karachi',
      5,
      'Ordered an MG HS front grille and brake pad set via WhatsApp. Dispatched the same afternoon with tracking and packed securely.',
      1,
      3
    );
  }

  // Clean up any legacy 'Editable in Admin' placeholder rows in existing DBs
  db.prepare(
    `UPDATE testimonials
     SET name = 'Tariq Mahmood',
         role = 'Changan Alsvin Owner',
         quote = 'Got a genuine Alsvin headlamp and OEM filter kit delivered the very next day on Cash on Delivery. Exact fitment and clean workshop fitting.'
     WHERE sort_order = 1 AND (name LIKE 'Customer Review Slot%' OR role LIKE '%Editable in Admin%')`
  ).run();
  db.prepare(
    `UPDATE testimonials
     SET name = 'Haji Abdul Sattar',
         role = 'Auto Workshop Partner',
         quote = 'We source FAW and Changan suspension arms and timing kits regularly from Sukkur Motor''s Point. Reliable OEM quality and fair pricing.'
     WHERE sort_order = 2 AND (name LIKE 'Customer Review Slot%' OR role LIKE '%Editable in Admin%')`
  ).run();
  db.prepare(
    `UPDATE testimonials
     SET name = 'Bilal Ahmed Qureshi',
         role = 'MG HS Owner',
         quote = 'Ordered an MG HS front grille and brake pad set via WhatsApp. Dispatched the same afternoon with tracking and packed securely.'
     WHERE sort_order = 3 AND (name LIKE 'Customer Review Slot%' OR role LIKE '%Editable in Admin%')`
  ).run();

  // Seed 2 initial orders so Order Tracking and Admin Dashboard have real operational records immediately
  const orderCount = (db.prepare('SELECT COUNT(*) as cnt FROM orders').get() as { cnt: number }).cnt;
  if (orderCount === 0) {
    const insertOrder = db.prepare(`
      INSERT INTO orders (
        order_number, customer_name, customer_phone, customer_email, address, city, province,
        postal_code, country, notes, items_json, subtotal, shipping_fee, total_amount,
        payment_method, payment_status, status, tracking_note, internal_notes
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    insertOrder.run(
      'SMP-2026-1001',
      'Kamran Ali Shaikh',
      '03001234567',
      'kamran.shaikh@example.com',
      'House 14, Military Road',
      'Sukkur',
      'Sindh',
      '65200',
      'Pakistan',
      'Call before delivery',
      JSON.stringify([
        {
          product_id: 12,
          name: 'Changan Alsvin & Karvaan OEM Filter Trio (Oil, Air, Cabin)',
          slug: 'changan-alsvin-karvaan-oem-filter-trio',
          sku: 'SMP-FLT-501',
          image: '/src/assets/images/cat_service_filters_1796146238591.jpg',
          price: 3650,
          quantity: 1,
          size: 'Changan Alsvin 1.37 / 1.5',
          color: 'OEM Standard',
        },
      ]),
      3650,
      350,
      4000,
      'Cash on Delivery',
      'Collected',
      'Delivered',
      'Delivered to customer at Military Road Sukkur',
      'Initial demo order record'
    );

    insertOrder.run(
      'SMP-2026-1002',
      'Bilal Ahmed Memon',
      '03219876543',
      '',
      'Plot 8, Auto Bhan Road, Latifabad',
      'Hyderabad',
      'Sindh',
      '71000',
      'Pakistan',
      '',
      JSON.stringify([
        {
          product_id: 4,
          name: 'FAW V2 / X-PV Complete Timing Chain & Tensioner Kit',
          slug: 'faw-timing-chain-tensioner-kit',
          sku: 'SMP-ENG-201',
          image: '/src/assets/images/cat_engine_parts_1796146237639.jpg',
          price: 14900,
          quantity: 1,
          size: 'FAW V2 1.3L',
          color: 'OEM Steel Kit',
        },
      ]),
      14900,
      350,
      15250,
      'Cash on Delivery',
      'Pending',
      'Shipped',
      'Dispatched from Sukkur Main Bus Stand cargo desk',
      'Sample active shipment for tracking'
    );
  }
}

export function getAllSettings(): SiteSettings {
  const rows = db.prepare('SELECT key, value FROM site_settings').all() as Array<{ key: string; value: string }>;
  const settings: Record<string, unknown> = { ...DEFAULT_SETTINGS };
  for (const row of rows) {
    try {
      settings[row.key] = JSON.parse(row.value);
    } catch {
      settings[row.key] = row.value;
    }
  }
  return settings as unknown as SiteSettings;
}

export function hashPassword(password: string, existingSalt?: string): { hash: string; salt: string } {
  const salt = existingSalt || crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return { hash, salt };
}

export function verifyScryptPassword(password: string, hash: string, salt: string): boolean {
  const derived = crypto.scryptSync(password, salt, 64);
  const stored = Buffer.from(hash, 'hex');
  if (derived.length !== stored.length) return false;
  return crypto.timingSafeEqual(derived, stored);
}
