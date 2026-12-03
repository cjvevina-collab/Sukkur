import type {
  Banner,
  Category,
  FaqItem,
  Order,
  Product,
  ProductReview,
  SiteSettings,
  Testimonial,
} from '../types';

export interface BrandLogoItem {
  name: string;
  logo: string;
}

export const BRAND_LOGOS: BrandLogoItem[] = [
  { name: 'Mercedes-Benz', logo: 'https://api.kaar4u.com/storage/makes/rQRianvydE5PjAGJIxDJ8AwaPG7buDqNSQj5tavW.png' },
  { name: 'BMW', logo: 'https://api.kaar4u.com/storage/makes/HUNT6qgDd2Fj68RXpyGadq5XcJnBkZpoKqxGxZ5d.png' },
  { name: 'Audi', logo: 'https://api.kaar4u.com/storage/makes/NN2H7Z5mZrPDvXprNrM1okgBB2cDMqHx7rI0vLcV.png' },
  { name: 'MINI', logo: 'https://api.kaar4u.com/storage/makes/y7is0TPzLGaVDWa42oGGo3BXonllha1G24FgyWrZ.jpg' },
  { name: 'Peugeot', logo: 'https://api.kaar4u.com/storage/makes/KzK4naRPL9ZyK3Y7N9m33MlhkonXiXmMST315fuU.png' },
  { name: 'Toyota', logo: 'https://api.kaar4u.com/storage/makes/4SOKpNrcqLBBN1yBaegDEydG5lKMOHkKgXnjQSfS.png' },
  { name: 'Honda', logo: 'https://api.kaar4u.com/storage/makes/ylWG7ie78ATo0DYEKxGKfSeF67i40PTVt1Kvi9gZ.png' },
  { name: 'Suzuki', logo: 'https://api.kaar4u.com/storage/makes/9L5xL00Sj082gmCyAy9QiEGS6ONDHWuoXa0QQQJb.png' },
  { name: 'KIA', logo: 'https://api.kaar4u.com/storage/makes/9emVLGiAmKHIIYyYE5p51EQd6avneyjsFRE3uuDo.png' },
  { name: 'Hyundai', logo: 'https://api.kaar4u.com/storage/makes/9W2zKSHGRtJk1bIRQ749p3FEYz3Wz6tGZ2gr6ahv.png' },
  { name: 'MG', logo: 'https://api.kaar4u.com/storage/makes/G33DbOiz9k8diYWDGzPQTfjcpL3MDOfMCmGUo29E.png' },
  { name: 'Haval', logo: 'https://api.kaar4u.com/storage/makes/9jGb7iuKCgfDDZK9reA2DQsDeUsaYH2MngVKvGrB.png' },
  { name: 'Changan', logo: 'https://api.kaar4u.com/storage/makes/tMysoewP110WQpKVyE4f9nJTXskZ3yO1n8Ul4v6N.png' },
  { name: 'BYD', logo: 'https://api.kaar4u.com/storage/makes/u86t56jdAl71DlcM5ixYLCmkoHNf6nUR6Vd3wWNe.png' },
  { name: 'Nissan', logo: 'https://api.kaar4u.com/storage/makes/N4d8IBFGYcXUMVu4QxvPBxuFSnsanzvV3XIw0pJn.png' },
  { name: 'Mitsubishi', logo: 'https://api.kaar4u.com/storage/makes/LvHGU1tsWpesmYmYUy3tVYFWa04zLNt7fm5piOQf.png' },
  { name: 'Chery', logo: 'https://api.kaar4u.com/storage/makes/tvwe3Q0pczzPLM8WmGT4h7fKmSgqSioqLnGoyerC.png' },
  { name: 'Daihatsu', logo: 'https://api.kaar4u.com/storage/makes/YjkwqRY3Y4Dy0XAB3a4Om9ZlkpX8pB7kg2xtExCB.png' },
  { name: 'Deepal', logo: 'https://api.kaar4u.com/storage/makes/69K6Q9gaJuzNfC8w9EzZBjDlrQpqaZdAs7feO7jL.png' },
  { name: 'JAC', logo: 'https://api.kaar4u.com/storage/makes/JdzRXPFgdq9YkdrVWZOjRlhSv5sscyJlivYQGW78.png' },
  { name: 'Alektra', logo: 'https://api.kaar4u.com/storage/makes/S0wrCyigOAZ6nLkeHEQ7F6Z8oisz0OatUXKKXQQx.png' },
  { name: 'Avatr', logo: 'https://api.kaar4u.com/storage/makes/1Pomh2099HEBlkes0wQiGJr7LKStD20KYdXXN3rQ.png' },
  { name: 'BAIC', logo: 'https://api.kaar4u.com/storage/makes/qkYb2Yj6bVHUj1SYe42ihphmlXf192HUAkaJ3EiF.png' },
  { name: 'BAW', logo: 'https://api.kaar4u.com/storage/makes/GGPi7phucfsNqDHnoxBUlDh34UkOpZCrReamPG4d.png' },
  { name: 'Dongfeng', logo: 'https://api.kaar4u.com/storage/makes/6FWKvbp75oagOMjGRvaUV8BvzBpVqLZqxMCieU83.png' },
  { name: 'Forthing', logo: 'https://api.kaar4u.com/storage/makes/BZnEppPdPLKLI7spWuxTaNQHeIvz6cLje7rwfVX5.png' },
  { name: 'GUGO', logo: 'https://api.kaar4u.com/storage/makes/4iudSc7XaPdveWGQa8cI0QPGDOJKgdbhczlryPaU.png' },
  { name: 'Honri', logo: 'https://api.kaar4u.com/storage/makes/akbE44VJWZ4oW3WaO4zZK94Cn7s4RueX4ds5i4ZQ.png' },
  { name: 'Inverex', logo: 'https://api.kaar4u.com/storage/makes/5AXw9QTes9JC1el60UcaAR9LFPCtqm9fwjp5q7qq.png' },
  { name: 'Isuzu', logo: 'https://api.kaar4u.com/storage/makes/z3se2k33dPLTjFJqgqu8k86fHzStNRYUJzjHTqum.png' },
  { name: 'Jaecoo', logo: 'https://api.kaar4u.com/storage/makes/FDyZbpYT8JQ8pnS219Z4nitftrdbECPqafqXtmg0.png' },
  { name: 'Jetour', logo: 'https://api.kaar4u.com/storage/makes/AOf6SHGqwLLBYS1Tfvs48nOohyNaZvaksIqMlUN8.png' },
  { name: 'JMEV', logo: 'https://api.kaar4u.com/storage/makes/neU9z4h03cXL4ODdKSQoXxdJI6ELFk2j2VH429Ip.png' },
  { name: 'JW Forland', logo: 'https://api.kaar4u.com/storage/makes/azG6OlwwmRNowqzCvSAsedEKgddd1MxgjyNKoXw5.png' },
  { name: 'Mushtaq', logo: 'https://api.kaar4u.com/storage/makes/rbvp43b6AgFnwoMrIrHHocDT9GL52mbGKFLbhJxU.jpg' },
  { name: 'Nora', logo: 'https://api.kaar4u.com/storage/makes/KynHJXp7f0Bg4JVCR75GpPh6hJpBym53YHZ0Baxi.png' },
  { name: 'Omoda', logo: 'https://api.kaar4u.com/storage/makes/EB1p5Ai2pgZpdca2eo2Z5VgvAKqCjgb6UBigb5uH.png' },
  { name: 'ORA', logo: 'https://api.kaar4u.com/storage/makes/bKj6vdT2p4U3SqcrBpDvyEPGogpApYBNxcJo0Kst.png' },
  { name: 'Prince', logo: 'https://api.kaar4u.com/storage/makes/zBU50UsHj8NKNTKc4Ob0cEq83ylesreLBHSHonrM.png' },
  { name: 'Riddara', logo: 'https://api.kaar4u.com/storage/makes/ZSaWgwsoM2hlIMyhVizmxfZE9h55KQZJq8MISGcn.webp' },
  { name: 'Seres', logo: 'https://api.kaar4u.com/storage/makes/YljyEkPz2HFveblmighnC905ksDnLe5BmMfl1Wtj.png' },
  { name: 'Tank', logo: 'https://api.kaar4u.com/storage/makes/jnxKy9DFxqnjNdYNpj1UCtmia4G0rpwkVZgS89W7.png' },
  { name: 'Xpeng', logo: 'https://api.kaar4u.com/storage/makes/bILdoNC6uwCyaxSwn28paGKdxe1TbmXNeIOJ2t8p.png' },
  { name: 'Zeekr', logo: 'https://api.kaar4u.com/storage/makes/JIVjdBNJ0UqVwQSueGyTUtqmA1bsPX1wz3hymbTV.jpg' },
];

export const DEMO_SETTINGS: SiteSettings = {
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
  address:
    'Street No 2 Near Magsi CNG Station Denter Painter Market Bus Stand Shikarpur Road Sukkur',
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
    'Cash on Delivery Across Pakistan  •  Genuine Spare Parts for 40+ Car Brands  •  WhatsApp: 0334-9310999  •  Call: 0333-7140838',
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

export const DEMO_CATEGORIES: Category[] = [
  {
    id: 1,
    name: 'Body Parts',
    slug: 'body-parts',
    description: 'OEM headlamps, bumpers, grilles, fenders, mirrors, and windshield glass.',
    image: '/src/assets/images/cat_body_parts_1796146236525.jpg',
    sort_order: 1,
    is_visible: true,
    product_count: 3,
  },
  {
    id: 2,
    name: 'Engine Parts',
    slug: 'engine-parts',
    description: 'Timing kits, pistons, head gaskets, ignition coils, and mounts.',
    image: '/src/assets/images/cat_engine_parts_1796146237639.jpg',
    sort_order: 2,
    is_visible: true,
    product_count: 3,
  },
  {
    id: 3,
    name: 'Suspension Parts',
    slug: 'suspension-parts',
    description: 'Gas shock absorbers, lower control arms, ball joints, and tie rods.',
    image: '/src/assets/images/cat_suspension_parts_1796146238328.jpg',
    sort_order: 3,
    is_visible: true,
    product_count: 3,
  },
  {
    id: 4,
    name: 'Service Parts',
    slug: 'service-parts',
    description: 'Ceramic brake pads, spark plugs, belts, and periodic tune-up kits.',
    image: '/src/assets/images/hero_autoparts_workshop_1796146237892.jpg',
    sort_order: 4,
    is_visible: true,
    product_count: 2,
  },
  {
    id: 5,
    name: 'Filters',
    slug: 'filters',
    description: 'Genuine oil filters, engine air filters, cabin AC filters, and fuel filters.',
    image: '/src/assets/images/cat_service_filters_1796146238591.jpg',
    sort_order: 5,
    is_visible: true,
    product_count: 2,
  },
  {
    id: 6,
    name: 'Electrical Parts',
    slug: 'electrical-parts',
    description: 'Alternators, starter motors, O2 sensors, relays, switches, and harnesses.',
    image: '/src/assets/images/prod_windshield_mirrors_1796148182737.jpg',
    sort_order: 6,
    is_visible: true,
    product_count: 1,
  },
];

export const DEMO_BANNERS: Banner[] = [
  {
    id: 1,
    title: 'Genuine Auto & Body Parts for Modern Vehicles',
    subtitle:
      'Direct inventory for Changan, FAW, MG, Proton, Prince, KIA, JAC & Haval — delivered Cash on Delivery across Pakistan.',
    cta_text: 'Shop Spare Parts',
    cta_link: '/shop',
    image: '/src/assets/images/banner_changan_mg_parts_1796148181274.jpg',
    sort_order: 1,
    is_active: true,
  },
  {
    id: 2,
    title: 'Precision Engine Internals, Pistons & Timing Kits',
    subtitle:
      'OEM-grade pistons, multi-layer head gaskets, ignition coils & timing kits tested for lasting performance.',
    cta_text: 'Shop Engine Parts',
    cta_link: '/category/engine-parts',
    image: '/src/assets/images/banner_engine_performance_1796148182043.jpg',
    sort_order: 2,
    is_active: true,
  },
  {
    id: 3,
    title: 'Heavy-Duty Suspension, Shock Struts & Ceramic Brakes',
    subtitle:
      'Built for Pakistani roads — nitrogen coil struts, forged control arms, ventilated rotors & brake pads.',
    cta_text: 'Shop Suspension',
    cta_link: '/category/suspension-parts',
    image: '/src/assets/images/banner_suspension_brakes_1796148181940.jpg',
    sort_order: 3,
    is_active: true,
  },
  {
    id: 4,
    title: 'Genuine Periodic Service Kits & OEM Oil, Air & Cabin Filters',
    subtitle:
      'Keep every drive smooth with authentic filters, ceramic brake pads, and maintenance bundles.',
    cta_text: 'Shop Filters',
    cta_link: '/category/filters',
    image: '/src/assets/images/hero_autoparts_workshop_1796146237892.jpg',
    sort_order: 4,
    is_active: true,
  },
];

export const DEMO_PRODUCTS: Product[] = [
  {
    id: 1,
    name: 'Changan Alsvin LED Projector Headlamp Assembly',
    slug: 'changan-alsvin-led-projector-headlamp',
    sku: 'SMP-BDY-101',
    category_id: 1,
    category_name: 'Body Parts',
    category_slug: 'body-parts',
    brand: 'Changan',
    price: 38500,
    sale_price: 34900,
    stock_qty: 14,
    stock_status: 'In Stock',
    short_description: 'OEM factory-fit projector headlamp with integrated DRL for Changan Alsvin.',
    description:
      'Direct plug-and-play replacement headlamp assembly engineered for Changan Alsvin (2021–2026). Features UV-coated polycarbonate lens, precision beam cutoff, and factory weatherproof harness connectors.',
    images: [
      '/src/assets/images/cat_body_parts_1796146236525.jpg',
      '/src/assets/images/hero_autoparts_workshop_1796146237892.jpg',
    ],
    sizes: ['Left Side (LH)', 'Right Side (RH)', 'Complete Pair'],
    colors: ['OEM Clear / Black Housing'],
    tags: ['Changan', 'Alsvin', 'Headlamp', 'Body Parts'],
    badge: 'Best Seller',
    is_featured: true,
    is_new_arrival: false,
    is_best_seller: true,
    is_published: true,
    created_at: '2026-11-01T10:00:00Z',
    updated_at: '2026-11-01T10:00:00Z',
  },
  {
    id: 2,
    name: 'MG HS Front Honeycomb Bumper Grille',
    slug: 'mg-hs-front-honeycomb-bumper-grille',
    sku: 'SMP-BDY-102',
    category_id: 1,
    category_name: 'Body Parts',
    category_slug: 'body-parts',
    brand: 'MG',
    price: 29000,
    sale_price: null,
    stock_qty: 8,
    stock_status: 'In Stock',
    short_description: 'Factory-spec stardust front grille with chrome/gloss black trim for MG HS.',
    description:
      'Precision-molded ABS front radiator grille for MG HS SUV models. Includes camera bracket provision and direct factory mounting clips with zero body modification required.',
    images: [
      '/src/assets/images/cat_body_parts_1796146236525.jpg',
      '/src/assets/images/banner_changan_mg_parts_1796148181274.jpg',
    ],
    sizes: ['MG HS 1.5T (2020–2025)', 'MG HS PHEV'],
    colors: ['Gloss Black', 'Chrome Accent'],
    tags: ['MG', 'MG HS', 'Grille', 'Body Parts'],
    badge: 'New',
    is_featured: true,
    is_new_arrival: true,
    is_best_seller: false,
    is_published: true,
    created_at: '2026-11-02T10:00:00Z',
    updated_at: '2026-11-02T10:00:00Z',
  },
  {
    id: 3,
    name: 'FAW V2 & X-PV Power Side Wing Mirror',
    slug: 'faw-v2-power-side-wing-mirror',
    sku: 'SMP-BDY-103',
    category_id: 1,
    category_name: 'Body Parts',
    category_slug: 'body-parts',
    brand: 'FAW',
    price: 11500,
    sale_price: 9800,
    stock_qty: 19,
    stock_status: 'In Stock',
    short_description: 'Electric-adjust side view mirror assembly with turn signal indicator.',
    description:
      'Genuine FAW specialist replacement side mirror housing with distortion-free convex glass, reinforced mounting base, and ready-to-paint primer shell.',
    images: [
      '/src/assets/images/prod_windshield_mirrors_1796148182737.jpg',
      '/src/assets/images/cat_body_parts_1796146236525.jpg',
    ],
    sizes: ['FAW V2 LH', 'FAW V2 RH', 'FAW Carrier / X-PV'],
    colors: ['Primed (Ready to Paint)', 'Factory White'],
    tags: ['FAW', 'V2', 'Mirror', 'Body Parts'],
    badge: 'Sale',
    is_featured: false,
    is_new_arrival: false,
    is_best_seller: true,
    is_published: true,
    created_at: '2026-11-03T10:00:00Z',
    updated_at: '2026-11-03T10:00:00Z',
  },
  {
    id: 4,
    name: 'FAW V2 / X-PV Complete Timing Chain & Tensioner Kit',
    slug: 'faw-timing-chain-tensioner-kit',
    sku: 'SMP-ENG-201',
    category_id: 2,
    category_name: 'Engine Parts',
    category_slug: 'engine-parts',
    brand: 'FAW',
    price: 16800,
    sale_price: 14900,
    stock_qty: 12,
    stock_status: 'In Stock',
    short_description: 'Complete heavy-duty timing chain, sprockets, hydraulic tensioner & guides.',
    description:
      'Hardened alloy timing chain rebuild kit for FAW V2 1.3L and X-PV engines. Eliminates cold-start chain rattle and ensures accurate valve timing across high-mileage operation.',
    images: [
      '/src/assets/images/cat_engine_parts_1796146237639.jpg',
      '/src/assets/images/hero_autoparts_workshop_1796146237892.jpg',
    ],
    sizes: ['FAW V2 1.3L', 'FAW X-PV / Sirius'],
    colors: ['OEM Steel Kit'],
    tags: ['FAW', 'Timing Chain', 'Engine Parts'],
    badge: 'Best Seller',
    is_featured: true,
    is_new_arrival: false,
    is_best_seller: true,
    is_published: true,
    created_at: '2026-11-04T10:00:00Z',
    updated_at: '2026-11-04T10:00:00Z',
  },
  {
    id: 5,
    name: 'Changan Alsvin 1.5L Ignition Coil Pack Set (4 Pcs)',
    slug: 'changan-alsvin-ignition-coil-pack-set',
    sku: 'SMP-ENG-202',
    category_id: 2,
    category_name: 'Engine Parts',
    category_slug: 'engine-parts',
    brand: 'Changan',
    price: 19200,
    sale_price: null,
    stock_qty: 16,
    stock_status: 'In Stock',
    short_description: 'High-output OEM ignition coils for smooth combustion and fuel efficiency.',
    description:
      'Direct-ignition coil pack set tested for Changan Alsvin 1.37L and 1.5L BlueCore engines. Resolves misfires, rough idling, and sluggish throttle response.',
    images: [
      '/src/assets/images/cat_engine_parts_1796146237639.jpg',
      '/src/assets/images/about_parts_warehouse_1796146239315.jpg',
    ],
    sizes: ['Set of 4 Coils', 'Single Coil Unit'],
    colors: ['OEM Black'],
    tags: ['Changan', 'Ignition Coil', 'Engine Parts'],
    badge: 'New',
    is_featured: true,
    is_new_arrival: true,
    is_best_seller: false,
    is_published: true,
    created_at: '2026-11-05T10:00:00Z',
    updated_at: '2026-11-05T10:00:00Z',
  },
  {
    id: 6,
    name: 'Proton Saga Cylinder Head Gasket & Piston Ring Set',
    slug: 'proton-saga-head-gasket-piston-kit',
    sku: 'SMP-ENG-203',
    category_id: 2,
    category_name: 'Engine Parts',
    category_slug: 'engine-parts',
    brand: 'Proton',
    price: 24500,
    sale_price: 21900,
    stock_qty: 4,
    stock_status: 'Low Stock',
    short_description: 'Multi-layer steel cylinder head gasket & standard piston ring overhaul set.',
    description:
      'Engineered for Proton Saga 1.3L CamPro VVT engines. Multi-layer steel (MLS) head gasket handles high thermal stress with reliable compression sealing.',
    images: [
      '/src/assets/images/cat_engine_parts_1796146237639.jpg',
      '/src/assets/images/hero_autoparts_workshop_1796146237892.jpg',
    ],
    sizes: ['Standard (STD)', '0.50 Oversize'],
    colors: ['Multi-Layer Steel'],
    tags: ['Proton', 'Saga', 'Piston', 'Gasket'],
    badge: 'Sale',
    is_featured: false,
    is_new_arrival: false,
    is_best_seller: false,
    is_published: true,
    created_at: '2026-11-06T10:00:00Z',
    updated_at: '2026-11-06T10:00:00Z',
  },
  {
    id: 7,
    name: 'MG HS Front Gas Shock Absorber & Coil Strut Assembly',
    slug: 'mg-hs-front-shock-absorber-strut',
    sku: 'SMP-SUS-301',
    category_id: 3,
    category_name: 'Suspension Parts',
    category_slug: 'suspension-parts',
    brand: 'MG',
    price: 26500,
    sale_price: 23800,
    stock_qty: 10,
    stock_status: 'In Stock',
    short_description: 'Nitrogen-charged front MacPherson strut assembly built for Pakistani roads.',
    description:
      'Heavy-duty twin-tube gas shock absorber strut tailored for MG HS and MG ZS SUVs. Restores factory ride comfort, cornering stability, and pothole damping.',
    images: [
      '/src/assets/images/cat_suspension_parts_1796146238328.jpg',
      '/src/assets/images/hero_autoparts_workshop_1796146237892.jpg',
    ],
    sizes: ['Front Left (LH)', 'Front Right (RH)', 'Front Pair'],
    colors: ['OEM Black / Crimson Coil'],
    tags: ['MG', 'Shock Absorber', 'Suspension'],
    badge: 'Best Seller',
    is_featured: true,
    is_new_arrival: false,
    is_best_seller: true,
    is_published: true,
    created_at: '2026-11-07T10:00:00Z',
    updated_at: '2026-11-07T10:00:00Z',
  },
  {
    id: 8,
    name: 'KIA Sportage Forged Lower Control Arm & Ball Joint',
    slug: 'kia-sportage-lower-control-arm-ball-joint',
    sku: 'SMP-SUS-302',
    category_id: 3,
    category_name: 'Suspension Parts',
    category_slug: 'suspension-parts',
    brand: 'KIA',
    price: 18500,
    sale_price: null,
    stock_qty: 11,
    stock_status: 'In Stock',
    short_description: 'Pre-pressed hydraulic bushings and heavy-duty ball joint control arm.',
    description:
      'Complete lower wishbone control arm assembly for KIA Sportage and Hyundai Tucson. Factory-balanced forged alloy arm eliminates front-end knocking and uneven tire wear.',
    images: [
      '/src/assets/images/cat_suspension_parts_1796146238328.jpg',
      '/src/assets/images/about_parts_warehouse_1796146239315.jpg',
    ],
    sizes: ['Front Left (LH)', 'Front Right (RH)'],
    colors: ['Forged Alloy Silver'],
    tags: ['KIA', 'Sportage', 'Control Arm', 'Suspension'],
    badge: 'New',
    is_featured: true,
    is_new_arrival: true,
    is_best_seller: false,
    is_published: true,
    created_at: '2026-11-08T10:00:00Z',
    updated_at: '2026-11-08T10:00:00Z',
  },
  {
    id: 9,
    name: 'Prince Pearl & DFSK Glory Front Strut Mount & Link Rod Kit',
    slug: 'prince-pearl-dfsk-strut-mount-kit',
    sku: 'SMP-SUS-303',
    category_id: 3,
    category_name: 'Suspension Parts',
    category_slug: 'suspension-parts',
    brand: 'Prince',
    price: 8900,
    sale_price: 7600,
    stock_qty: 22,
    stock_status: 'In Stock',
    short_description: 'Reinforced rubber-bonded strut mount bearings and stabilizer link pair.',
    description:
      'Designed specifically for Prince Pearl 800cc and DFSK Glory 580 front suspension maintenance. Reduces steering vibration and suspension clunks.',
    images: [
      '/src/assets/images/cat_suspension_parts_1796146238328.jpg',
      '/src/assets/images/banner_suspension_brakes_1796148181940.jpg',
    ],
    sizes: ['Prince Pearl', 'DFSK Glory 580'],
    colors: ['OEM Rubber & Steel'],
    tags: ['Prince', 'DFSK', 'Suspension'],
    badge: 'Sale',
    is_featured: false,
    is_new_arrival: false,
    is_best_seller: false,
    is_published: true,
    created_at: '2026-11-09T10:00:00Z',
    updated_at: '2026-11-09T10:00:00Z',
  },
  {
    id: 10,
    name: 'Changan & KIA Ceramic Front Brake Pad Set',
    slug: 'changan-kia-ceramic-front-brake-pads',
    sku: 'SMP-SRV-401',
    category_id: 4,
    category_name: 'Service Parts',
    category_slug: 'service-parts',
    brand: 'KIA',
    price: 7800,
    sale_price: 6900,
    stock_qty: 28,
    stock_status: 'In Stock',
    short_description: 'Low-dust, noise-free ceramic brake pads with stainless shim hardware.',
    description:
      'Premium ceramic compound front brake pads providing strong bite in high-temperature traffic conditions without squealing or black rim dust.',
    images: [
      '/src/assets/images/cat_service_filters_1796146238591.jpg',
      '/src/assets/images/hero_autoparts_workshop_1796146237892.jpg',
    ],
    sizes: ['Changan Alsvin', 'KIA Picanto', 'KIA Sportage'],
    colors: ['Ceramic Compound'],
    tags: ['Brake Pads', 'Service Parts', 'Changan', 'KIA'],
    badge: 'Best Seller',
    is_featured: true,
    is_new_arrival: false,
    is_best_seller: true,
    is_published: true,
    created_at: '2026-11-10T10:00:00Z',
    updated_at: '2026-11-10T10:00:00Z',
  },
  {
    id: 11,
    name: 'JAC & Haval Complete 10,000km Periodic Service Kit',
    slug: 'jac-haval-periodic-service-kit',
    sku: 'SMP-SRV-402',
    category_id: 4,
    category_name: 'Service Parts',
    category_slug: 'service-parts',
    brand: 'Haval',
    price: 13500,
    sale_price: null,
    stock_qty: 15,
    stock_status: 'In Stock',
    short_description: 'Spark plugs, serpentine belt, wiper blades, and full filter tune-up bundle.',
    description:
      'All-in-one scheduled maintenance service kit for Haval H6, Jolion, and JAC T8 pickups. Keeps warranty-grade engine performance intact.',
    images: [
      '/src/assets/images/hero_autoparts_workshop_1796146237892.jpg',
      '/src/assets/images/cat_service_filters_1796146238591.jpg',
    ],
    sizes: ['Haval H6 / Jolion', 'JAC T8 / X200'],
    colors: ['OEM Service Bundle'],
    tags: ['Haval', 'JAC', 'Service Parts'],
    badge: 'New',
    is_featured: false,
    is_new_arrival: true,
    is_best_seller: false,
    is_published: true,
    created_at: '2026-11-11T10:00:00Z',
    updated_at: '2026-11-11T10:00:00Z',
  },
  {
    id: 12,
    name: 'Changan Alsvin & Karvaan OEM Filter Trio (Oil, Air, Cabin)',
    slug: 'changan-alsvin-karvaan-oem-filter-trio',
    sku: 'SMP-FLT-501',
    category_id: 5,
    category_name: 'Filters',
    category_slug: 'filters',
    brand: 'Changan',
    price: 4200,
    sale_price: 3650,
    stock_qty: 45,
    stock_status: 'In Stock',
    short_description: 'Genuine spin-on oil filter, high-flow air filter, and activated carbon cabin filter.',
    description:
      'Complete 3-filter maintenance pack for Changan Alsvin and Changan Karvaan. Captures fine dust and engine contaminants suited for Sindh & highway driving.',
    images: [
      '/src/assets/images/cat_service_filters_1796146238591.jpg',
      '/src/assets/images/about_parts_warehouse_1796146239315.jpg',
    ],
    sizes: ['Changan Alsvin 1.37 / 1.5', 'Changan Karvaan / M9'],
    colors: ['OEM Standard'],
    tags: ['Filters', 'Changan', 'Oil Filter', 'Air Filter'],
    badge: 'Best Seller',
    is_featured: true,
    is_new_arrival: false,
    is_best_seller: true,
    is_published: true,
    created_at: '2026-11-12T10:00:00Z',
    updated_at: '2026-11-12T10:00:00Z',
  },
  {
    id: 13,
    name: 'MG HS, Chery Tiggo & Peugeot 2008 Filter Maintenance Pack',
    slug: 'mg-chery-peugeot-filter-pack',
    sku: 'SMP-FLT-502',
    category_id: 5,
    category_name: 'Filters',
    category_slug: 'filters',
    brand: 'Chery',
    price: 5600,
    sale_price: null,
    stock_qty: 3,
    stock_status: 'Low Stock',
    short_description: 'High-efficiency synthetic media oil, air, and cabin AC filter kit.',
    description:
      'OEM-grade filtration trio engineered for turbocharged SUV engines including MG HS, Chery Tiggo 4/8 Pro, and Peugeot 2008.',
    images: [
      '/src/assets/images/cat_service_filters_1796146238591.jpg',
      '/src/assets/images/banner_changan_mg_parts_1796148181274.jpg',
    ],
    sizes: ['MG HS 1.5T', 'Chery Tiggo 4/8', 'Peugeot 2008'],
    colors: ['Synthetic Media'],
    tags: ['Filters', 'MG', 'Chery', 'Peugeot'],
    badge: 'New',
    is_featured: false,
    is_new_arrival: true,
    is_best_seller: false,
    is_published: true,
    created_at: '2026-11-13T10:00:00Z',
    updated_at: '2026-11-13T10:00:00Z',
  },
  {
    id: 14,
    name: 'Changan Alsvin & MG Alternator & Oxygen Sensor Assembly',
    slug: 'changan-alsvin-mg-alternator-sensor-assembly',
    sku: 'SMP-ELC-601',
    category_id: 6,
    category_name: 'Electrical Parts',
    category_slug: 'electrical-parts',
    brand: 'Changan',
    price: 22500,
    sale_price: 19900,
    stock_qty: 9,
    stock_status: 'In Stock',
    short_description: 'OEM high-output alternator & factory-calibrated O2 sensor assembly.',
    description:
      'Genuine electrical charging and EFI sensor replacement unit tested for stable voltage output across Changan Alsvin, MG HS, and modern EFI engines.',
    images: [
      '/src/assets/images/prod_windshield_mirrors_1796148182737.jpg',
      '/src/assets/images/cat_engine_parts_1796146237639.jpg',
    ],
    sizes: ['Changan Alsvin 1.5L', 'MG HS 1.5T', 'KIA Sportage'],
    colors: ['OEM Factory Spec'],
    tags: ['Electrical Parts', 'Alternator', 'Sensor', 'Changan', 'MG'],
    badge: 'New',
    is_featured: true,
    is_new_arrival: true,
    is_best_seller: false,
    is_published: true,
    created_at: '2026-11-14T10:00:00Z',
    updated_at: '2026-11-14T10:00:00Z',
  },
];

export const DEMO_TESTIMONIALS: Testimonial[] = [
  {
    id: 1,
    name: 'Tariq Mahmood',
    role: 'Changan Alsvin Owner',
    city: 'Sukkur',
    rating: 5,
    quote:
      'Got a genuine Alsvin headlamp and OEM filter kit delivered the very next day on Cash on Delivery. Exact fitment and clean workshop fitting.',
    is_visible: true,
    sort_order: 1,
  },
  {
    id: 2,
    name: 'Haji Abdul Sattar',
    role: 'Auto Workshop Partner',
    city: 'Larkana',
    rating: 5,
    quote:
      "We source FAW and Changan suspension arms and timing kits regularly from Sukkur Motor's Point. Reliable OEM quality and fair pricing.",
    is_visible: true,
    sort_order: 2,
  },
  {
    id: 3,
    name: 'Bilal Ahmed Qureshi',
    role: 'MG HS Owner',
    city: 'Karachi',
    rating: 5,
    quote:
      'Ordered an MG HS front grille and brake pad set via WhatsApp. Dispatched the same afternoon with tracking and packed securely.',
    is_visible: true,
    sort_order: 3,
  },
];

export const DEMO_FAQS: FaqItem[] = [
  {
    id: 1,
    question: 'Which car brands do you stock parts for?',
    answer:
      'We specialize in genuine and OEM-grade parts for Changan, FAW, MG, Proton, Prince, KIA, JAC, DFSK, Haval, Chery, and Peugeot vehicles.',
    sort_order: 1,
    is_visible: true,
  },
  {
    id: 2,
    question: 'Do you ship across Pakistan with Cash on Delivery?',
    answer:
      'Yes. Every online order is fulfilled via Cash on Delivery (COD) across Sindh and all major cities in Pakistan within 2–4 working days.',
    sort_order: 2,
    is_visible: true,
  },
  {
    id: 3,
    question: 'How can I confirm part compatibility before ordering?',
    answer:
      'Message our parts desk on WhatsApp (0334-9310999) with your vehicle model, year, or chassis number and our team will verify fitment before dispatch.',
    sort_order: 3,
    is_visible: true,
  },
  {
    id: 4,
    question: 'What is your return and exchange policy for spare parts?',
    answer:
      'Unused spare parts in original unopened packaging with intact seals can be exchanged within 7 days of delivery. Message 0334-9310999 with your order number for quick assistance.',
    sort_order: 4,
    is_visible: true,
  },
];

export const DEMO_REVIEWS: ProductReview[] = [];

export const DEMO_ORDERS: Order[] = [
  {
    id: 1,
    order_number: 'SMP-2026-1001',
    customer_name: 'Kamran Ali Shaikh',
    customer_phone: '03001234567',
    customer_email: 'kamran.shaikh@example.com',
    address: 'House 14, Military Road',
    city: 'Sukkur',
    province: 'Sindh',
    postal_code: '65200',
    country: 'Pakistan',
    notes: 'Call before delivery',
    items: [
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
    ],
    subtotal: 3650,
    shipping_fee: 350,
    total_amount: 4000,
    payment_method: 'Cash on Delivery',
    payment_status: 'Collected',
    status: 'Delivered',
    tracking_note: 'Delivered to customer at Military Road Sukkur',
    internal_notes: '',
    created_at: '2026-11-20T10:00:00Z',
    updated_at: '2026-11-22T14:00:00Z',
  },
  {
    id: 2,
    order_number: 'SMP-2026-1002',
    customer_name: 'Bilal Ahmed Memon',
    customer_phone: '03219876543',
    customer_email: '',
    address: 'Plot 8, Auto Bhan Road, Latifabad',
    city: 'Hyderabad',
    province: 'Sindh',
    postal_code: '71000',
    country: 'Pakistan',
    notes: '',
    items: [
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
    ],
    subtotal: 14900,
    shipping_fee: 350,
    total_amount: 15250,
    payment_method: 'Cash on Delivery',
    payment_status: 'Pending',
    status: 'Shipped',
    tracking_note: 'Dispatched from Sukkur Main Bus Stand cargo desk',
    internal_notes: '',
    created_at: '2026-11-28T09:00:00Z',
    updated_at: '2026-11-29T12:00:00Z',
  },
];

/**
 * Safely fetches JSON from the backend API.
 * Returns null if the endpoint is unreachable or returns HTML (e.g. static hosting fallback),
 * allowing callers to fall back cleanly to client-side demo data.
 */
export async function fetchApiJson<T>(url: string, options?: RequestInit): Promise<T | null> {
  try {
    const res = await fetch(url, options);
    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      return null;
    }
    const data = await res.json();
    if (!res.ok) {
      return { ...(data as Record<string, unknown>), __httpError: true, __status: res.status } as T;
    }
    return data as T;
  } catch {
    return null;
  }
}

export function queryFallbackProducts(qs: URLSearchParams): { products: Product[]; total: number } {
  let list = DEMO_PRODUCTS.filter((p) => p.is_published);

  const search = (qs.get('search') || '').trim().toLowerCase();
  if (search) {
    list = list.filter(
      (p) =>
        p.name.toLowerCase().includes(search) ||
        p.sku.toLowerCase().includes(search) ||
        p.brand.toLowerCase().includes(search) ||
        (p.category_name || '').toLowerCase().includes(search) ||
        p.tags.some((t) => t.toLowerCase().includes(search))
    );
  }

  const category = (qs.get('category') || '').trim().toLowerCase();
  if (category) {
    list = list.filter((p) => (p.category_slug || '').toLowerCase() === category);
  }

  const brand = (qs.get('brand') || '').trim().toLowerCase();
  if (brand) {
    list = list.filter((p) => p.brand.toLowerCase() === brand);
  }

  const minPrice = Number(qs.get('minPrice'));
  if (!Number.isNaN(minPrice) && qs.get('minPrice')) {
    list = list.filter((p) => (p.sale_price ?? p.price) >= minPrice);
  }

  const maxPrice = Number(qs.get('maxPrice'));
  if (!Number.isNaN(maxPrice) && qs.get('maxPrice')) {
    list = list.filter((p) => (p.sale_price ?? p.price) <= maxPrice);
  }

  if (qs.get('stock') === 'in_stock') {
    list = list.filter((p) => p.stock_qty > 0);
  }

  if (qs.get('featured') === '1') {
    list = list.filter((p) => p.is_featured);
  }
  if (qs.get('bestSeller') === '1') {
    list = list.filter((p) => p.is_best_seller);
  }
  if (qs.get('newArrival') === '1') {
    list = list.filter((p) => p.is_new_arrival);
  }
  if (qs.get('onSale') === '1') {
    list = list.filter((p) => p.sale_price !== null && p.sale_price < p.price);
  }

  const sort = qs.get('sort') || 'newest';
  const sorted = [...list];
  if (sort === 'best_seller') {
    sorted.sort((a, b) => Number(b.is_best_seller) - Number(a.is_best_seller) || b.id - a.id);
  } else if (sort === 'price_asc') {
    sorted.sort((a, b) => (a.sale_price ?? a.price) - (b.sale_price ?? b.price));
  } else if (sort === 'price_desc') {
    sorted.sort((a, b) => (b.sale_price ?? b.price) - (a.sale_price ?? a.price));
  } else if (sort === 'name_asc') {
    sorted.sort((a, b) => a.name.localeCompare(b.name));
  } else {
    sorted.sort((a, b) => b.id - a.id);
  }

  const total = sorted.length;
  const limit = Number(qs.get('limit'));
  const limited = !Number.isNaN(limit) && limit > 0 ? sorted.slice(0, limit) : sorted;

  return { products: limited, total };
}

export function getFallbackProductBySlug(slug: string): {
  product: Product;
  reviews: ProductReview[];
  related: Product[];
} | null {
  const product = DEMO_PRODUCTS.find((p) => p.slug === slug && p.is_published);
  if (!product) return null;
  const related = DEMO_PRODUCTS.filter(
    (p) => p.id !== product.id && p.category_id === product.category_id && p.is_published
  ).slice(0, 4);
  return { product, reviews: [], related };
}

const OFFLINE_ORDERS_KEY = 'smp_offline_orders_v1';

export function getFallbackOrders(): Order[] {
  try {
    const saved = localStorage.getItem(OFFLINE_ORDERS_KEY);
    const localOrders = saved ? (JSON.parse(saved) as Order[]) : [];
    return [...localOrders, ...DEMO_ORDERS];
  } catch {
    return DEMO_ORDERS;
  }
}

export function createFallbackOrder(payload: {
  customer_name: string;
  customer_phone: string;
  customer_email?: string;
  address: string;
  city: string;
  province?: string;
  postal_code?: string;
  country?: string;
  notes?: string;
  items: Array<{ productId: number; quantity: number; size: string; color: string }>;
}): Order {
  const orderItems = payload.items.map((reqItem) => {
    const prod = DEMO_PRODUCTS.find((p) => p.id === reqItem.productId) || DEMO_PRODUCTS[0];
    const unitPrice =
      prod.sale_price !== null && prod.sale_price < prod.price ? prod.sale_price : prod.price;
    return {
      product_id: prod.id,
      name: prod.name,
      slug: prod.slug,
      sku: prod.sku,
      image:
        prod.images[0] ||
        'https://i.postimg.cc/tg0XG34G/Sukkur-Motor-s-Point-Automotive-Emblem.png',
      price: unitPrice,
      quantity: Math.max(1, reqItem.quantity),
      size: reqItem.size || prod.sizes[0] || 'Standard Fit',
      color: reqItem.color || prod.colors[0] || 'OEM Standard',
    };
  });

  const subtotal = orderItems.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const shipping_fee =
    subtotal >= DEMO_SETTINGS.freeShippingThreshold ? 0 : DEMO_SETTINGS.flatShippingFee;
  const total_amount = subtotal + shipping_fee;
  const orderNumber = `SMP-2026-${Math.floor(2000 + Math.random() * 7000)}`;
  const now = new Date().toISOString();

  const order: Order = {
    id: Date.now(),
    order_number: orderNumber,
    customer_name: payload.customer_name,
    customer_phone: payload.customer_phone,
    customer_email: payload.customer_email || '',
    address: payload.address,
    city: payload.city,
    province: payload.province || 'Sindh',
    postal_code: payload.postal_code || '',
    country: payload.country || 'Pakistan',
    notes: payload.notes || '',
    items: orderItems,
    subtotal,
    shipping_fee,
    total_amount,
    payment_method: 'Cash on Delivery',
    payment_status: 'Pending',
    status: 'Order Received',
    tracking_note: 'Order received. Our Sukkur parts desk will confirm via phone/WhatsApp.',
    internal_notes: '',
    created_at: now,
    updated_at: now,
  };

  try {
    const saved = localStorage.getItem(OFFLINE_ORDERS_KEY);
    const prev = saved ? (JSON.parse(saved) as Order[]) : [];
    localStorage.setItem(OFFLINE_ORDERS_KEY, JSON.stringify([order, ...prev].slice(0, 25)));
  } catch {
    // ignore storage errors
  }

  return order;
}
