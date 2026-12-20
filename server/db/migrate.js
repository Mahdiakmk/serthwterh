import bcrypt from 'bcryptjs'
import { pool, query, waitForDb } from '../db.js'

const SCHEMA = `
CREATE TABLE IF NOT EXISTS admins (
  id SERIAL PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  name TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY,
  value_fa TEXT NOT NULL DEFAULT '',
  value_en TEXT NOT NULL DEFAULT '',
  section TEXT NOT NULL DEFAULT 'general',
  sort INT NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS nav_items (
  id SERIAL PRIMARY KEY,
  label_fa TEXT NOT NULL,
  label_en TEXT NOT NULL,
  href TEXT NOT NULL,
  sort INT NOT NULL DEFAULT 0,
  visible BOOLEAN NOT NULL DEFAULT true
);

CREATE TABLE IF NOT EXISTS services (
  id SERIAL PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  title_fa TEXT NOT NULL,
  title_en TEXT NOT NULL,
  summary_fa TEXT NOT NULL DEFAULT '',
  summary_en TEXT NOT NULL DEFAULT '',
  detail_fa TEXT NOT NULL DEFAULT '',
  detail_en TEXT NOT NULL DEFAULT '',
  icon TEXT NOT NULL DEFAULT 'gear',
  sort INT NOT NULL DEFAULT 0,
  published BOOLEAN NOT NULL DEFAULT true
);

CREATE TABLE IF NOT EXISTS highlights (
  id SERIAL PRIMARY KEY,
  kind TEXT NOT NULL DEFAULT 'metric',
  value TEXT NOT NULL DEFAULT '',
  unit_fa TEXT NOT NULL DEFAULT '',
  unit_en TEXT NOT NULL DEFAULT '',
  title_fa TEXT NOT NULL,
  title_en TEXT NOT NULL,
  desc_fa TEXT NOT NULL DEFAULT '',
  desc_en TEXT NOT NULL DEFAULT '',
  sort INT NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS service_requests (
  id SERIAL PRIMARY KEY,
  ref TEXT UNIQUE NOT NULL,
  full_name TEXT NOT NULL,
  company TEXT DEFAULT '',
  phone TEXT NOT NULL,
  email TEXT DEFAULT '',
  service_id INT REFERENCES services(id) ON DELETE SET NULL,
  service_label TEXT DEFAULT '',
  description TEXT DEFAULT '',
  attachment_path TEXT,
  attachment_name TEXT,
  attachment_size INT,
  status TEXT NOT NULL DEFAULT 'new',
  notes TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS consultations (
  id SERIAL PRIMARY KEY,
  ref TEXT UNIQUE NOT NULL,
  full_name TEXT NOT NULL,
  company TEXT DEFAULT '',
  phone TEXT NOT NULL,
  email TEXT DEFAULT '',
  preferred_time TEXT DEFAULT '',
  topic TEXT DEFAULT '',
  message TEXT DEFAULT '',
  status TEXT NOT NULL DEFAULT 'new',
  notes TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS media (
  id SERIAL PRIMARY KEY,
  filename TEXT NOT NULL,
  original_name TEXT NOT NULL,
  mime TEXT NOT NULL DEFAULT '',
  size INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS service_requests_created_idx ON service_requests (created_at DESC);
CREATE INDEX IF NOT EXISTS consultations_created_idx ON consultations (created_at DESC);
`

const SETTINGS = [
  ['brand.name', 'پارسه', 'PARSEH', 'brand', 1],
  ['brand.suffix', 'پارت', 'PARTS', 'brand', 2],
  ['brand.tagline', 'سامانه تأمین صنعتی', 'Precision Supply Systems', 'brand', 3],
  ['brand.legal', 'پارسه پارت، شرکت سهامی خاص', 'Parseh Part, Private Joint Stock', 'brand', 4],

  ['hero.eyebrow', 'شبکه تأمین بین‌المللی · از ۱۳۸۶', 'Global supply network · since 2007', 'hero', 1],
  ['hero.headline', 'تأمین هوشمند قطعات خودرو، فراتر از مرزها', 'Smart Automotive Parts Supply Beyond Borders', 'hero', 2],
  ['hero.sub', 'واردات، تأمین و ارائه راهکارهای تخصصی در صنعت قطعات خودرو', 'Import, sourcing and specialist solutions for the automotive parts industry', 'hero', 3],
  ['hero.cta_primary', 'آشنایی با شرکت', 'Discover the company', 'hero', 4],
  ['hero.cta_secondary', 'درخواست همکاری', 'Request partnership', 'hero', 5],
  ['hero.scroll', 'برای ورود به خط تولید اسکرول کنید', 'Scroll to enter the assembly line', 'hero', 6],

  ['about.kicker', 'درباره پارسه', 'About Parseh', 'about', 1],
  ['about.title', 'معماری یک زنجیره تأمین دقیق', 'The architecture of an exact supply chain', 'about', 2],
  ['about.body', 'پارسه از سال ۱۳۸۶ با تمرکز بر تأمین قطعات اصلی و قابل ردیابی برای خطوط تولید و شبکه خدمات پس از فروش فعالیت می‌کند. امروز شبکه‌ای از تأمین‌کنندگان منتخب در آلمان، ژاپن، کره جنوبی، ترکیه و چین را مدیریت می‌کنیم و مسیر هر قطعه را از کارخانه سازنده تا خط مونتاژ، با مستندات کامل و کنترل کیفیت چندمرحله‌ای طی می‌کنیم.', 'Since 2007 Parseh has built its practice around genuine, traceable components for production lines and after-sales networks. Today we operate a curated supplier network across Germany, Japan, South Korea, Türkiye and China, and follow every part from the manufacturer to your assembly line with complete documentation and multi-stage quality control.', 'about', 3],
  ['about.body_2', 'ساختار ما بر سه اصل استوار است: اصالت قطعه، شفافیت قیمت و پایداری زمان‌بندی. تیم مهندسی پارسه مشخصات فنی هر قطعه را با کاتالوگ سازنده تطبیق می‌دهد و پیش از حمل، بازرسی فنی و بسته‌بندی صنعتی انجام می‌شود.', 'Three principles structure our work: part authenticity, price transparency and schedule reliability. Our engineering team cross-checks every specification against the manufacturer catalogue, then performs technical inspection and industrial packing before shipment.', 'about', 4],
  ['about.quote', 'ما قطعه نمی‌فروشیم؛ جریان تولید را تضمین می‌کنیم.', 'We do not sell parts. We guarantee the flow of production.', 'about', 5],

  ['activities.kicker', 'فعالیت‌ها', 'Capabilities', 'activities', 1],
  ['activities.title', 'پنج مسیر، یک زنجیره پیوسته', 'Five tracks, one continuous chain', 'activities', 2],
  ['activities.intro', 'هر فعالیت پارسه یک حلقه از یک ماشین واحد است؛ از شناسایی تأمین‌کننده تا تحویل قطعه به خط تولید.', 'Every Parseh capability is a link in a single machine — from identifying the supplier to delivering the part to the line.', 'activities', 3],

  ['why.kicker', 'چرا پارسه', 'Why Parseh', 'why', 1],
  ['why.title', 'دقت، سند، تحویل', 'Precision, documentation, delivery', 'why', 2],
  ['why.intro', 'شاخص‌هایی که هر سال توسط تیم عملیات پارسه اندازه‌گیری و منتشر می‌شوند.', 'Indicators measured and published every year by the Parseh operations team.', 'why', 3],

  ['request.kicker', 'درخواست خدمات', 'Service request', 'request', 1],
  ['request.title', 'مشخصات فنی خود را ثبت کنید', 'Submit your technical requirement', 'request', 2],
  ['request.intro', 'شماره قطعه، تعداد و بازه زمانی تحویل را بنویسید؛ کارشناس تأمین حداکثر تا یک روز کاری پاسخ می‌دهد.', 'Include the part number, quantity and required delivery window. A sourcing specialist replies within one business day.', 'request', 3],
  ['consult.kicker', 'درخواست مشاوره', 'Consultation', 'request', 4],
  ['consult.title', 'یک جلسه با تیم مشاوره', 'Meet the advisory team', 'request', 5],
  ['consult.intro', 'برای طراحی ساختار تأمین، قیمت‌گذاری یا توسعه بازار قطعات، زمان جلسه را انتخاب کنید.', 'For supply structure design, pricing or market development, choose a time that suits you.', 'request', 6],

  ['contact.kicker', 'تماس', 'Contact', 'contact', 1],
  ['contact.title', 'دفتر مرکزی تهران', 'Tehran head office', 'contact', 2],
  ['contact.address', 'تهران، خیابان ولیعصر، برج نگین، طبقه ۱۴، واحد ۱۴۰۲', 'Unit 1402, Floor 14, Negin Tower, Valiasr St, Tehran, Iran', 'contact', 3],
  ['contact.phone', '+98 21 8877 4410', '+98 21 8877 4410', 'contact', 4],
  ['contact.phone_alt', '+98 912 440 8890', '+98 912 440 8890', 'contact', 5],
  ['contact.email', 'supply@parsehparts.com', 'supply@parsehparts.com', 'contact', 6],
  ['contact.whatsapp', '+989124408890', '+989124408890', 'contact', 7],
  ['contact.telegram', 'parsehparts', 'parsehparts', 'contact', 8],
  ['contact.instagram', 'parsehparts', 'parsehparts', 'contact', 9],
  ['contact.linkedin', 'parsehparts', 'parsehparts', 'contact', 10],
  ['contact.hours', 'شنبه تا چهارشنبه، ۸:۳۰ تا ۱۷:۰۰', 'Saturday to Wednesday, 08:30 – 17:00', 'contact', 11],
  ['contact.map_note', 'مسیرهای تأمین فعال در ۴۲ کشور', 'Active supply lanes across 42 countries', 'contact', 12],

  ['footer.about', 'پارسه، تأمین‌کننده تخصصی قطعات خودرو برای خطوط تولید و شبکه خدمات پس از فروش.', 'Parseh supplies specialist automotive components to production lines and after-sales networks.', 'footer', 1],
  ['footer.copyright', '© ۱۴۰۴ پارسه پارت. تمامی حقوق محفوظ است.', '© 2026 Parseh Part. All rights reserved.', 'footer', 2],
  ['footer.lang_label', 'زبان', 'Language', 'footer', 3],

  ['seo.title', 'پارسه | تأمین هوشمند قطعات خودرو', 'Parseh | Smart automotive parts supply', 'seo', 1],
  ['seo.description', 'واردات، تأمین و راهکارهای تخصصی قطعات خودرو در مقیاس بین‌المللی.', 'Import, sourcing and specialist automotive parts solutions at international scale.', 'seo', 2],
]

const NAV = [
  ['خانه', 'Home', '#home', 1],
  ['درباره ما', 'About', '#about', 2],
  ['فعالیت‌ها', 'Capabilities', '#activities', 3],
  ['چرا پارسه', 'Why Parseh', '#why', 4],
  ['درخواست خدمات', 'Service request', '#request', 5],
  ['تماس', 'Contact', '#contact', 6],
]

const SERVICES = [
  {
    slug: 'automotive-import',
    title_fa: 'واردات قطعات خودرو',
    title_en: 'Automotive Parts Import',
    summary_fa: 'واردات مستقیم قطعات OEM و OES با اسناد کامل گمرکی و اصالت تضمین‌شده.',
    summary_en: 'Direct import of OEM and OES components with full customs documentation and guaranteed authenticity.',
    detail_fa: 'مسیر واردات از ثبت سفارش و تأمین ارز تا ترخیص و تحویل انبار مدیریت می‌شود. برای هر محموله، مدارک فنی، گواهی مبدأ و برگه بازرسی فنی ارائه می‌شود.',
    detail_en: 'The import path is managed end to end — order registration, currency allocation, customs clearance and warehouse delivery. Every consignment ships with technical documents, certificate of origin and inspection report.',
    icon: 'piston',
    sort: 1,
  },
  {
    slug: 'international-sourcing',
    title_fa: 'تأمین بین‌المللی',
    title_en: 'International Sourcing',
    summary_fa: 'شناسایی و اعتبارسنجی تأمین‌کنندگان معتبر در بازارهای هدف.',
    summary_en: 'Identification and validation of verified suppliers in target markets.',
    detail_fa: 'تیم تأمین پارسه با ارزیابی کارخانه، نمونه‌برداری و مذاکره فنی، تأمین‌کننده مناسب را برای هر ردیف کالا انتخاب می‌کند.',
    detail_en: 'Our sourcing team evaluates factories, samples parts and negotiates technically to select the right supplier for every line item.',
    icon: 'globe',
    sort: 2,
  },
  {
    slug: 'supply-chain',
    title_fa: 'مدیریت زنجیره تأمین',
    title_en: 'Supply Chain Management',
    summary_fa: 'برنامه‌ریزی موجودی، حمل و توزیع با دید کامل نسبت به جریان کالا.',
    summary_en: 'Inventory, freight and distribution planning with full visibility over the flow of goods.',
    detail_fa: 'پیش‌بینی تقاضا، مدیریت موجودی ایمنی و هماهنگی حمل چندوجهی، ریسک توقف خط تولید را به حداقل می‌رساند.',
    detail_en: 'Demand forecasting, safety stock management and multimodal freight coordination keep line-stoppage risk to a minimum.',
    icon: 'chain',
    sort: 3,
  },
  {
    slug: 'specialized-procurement',
    title_fa: 'خرید تخصصی',
    title_en: 'Specialized Procurement',
    summary_fa: 'تأمین قطعات کمیاب، منسوخ و خاص با مشخصات دقیق فنی.',
    summary_en: 'Procurement of rare, obsolete and specialty parts against exact technical specifications.',
    detail_fa: 'برای قطعات نادر، شبکه تأمین‌کنندگان تخصصی و آرشیو کاتالوگ پارسه مسیر دسترسی را کوتاه می‌کند.',
    detail_en: 'For rare components, our specialist supplier network and catalogue archive shorten the path to availability.',
    icon: 'bearing',
    sort: 4,
  },
  {
    slug: 'business-consulting',
    title_fa: 'مشاوره کسب‌وکار',
    title_en: 'Business Consulting',
    summary_fa: 'طراحی ساختار تأمین، قیمت‌گذاری و توسعه بازار قطعات.',
    summary_en: 'Supply structure design, pricing and market development for parts businesses.',
    detail_fa: 'از انتخاب بازار صادراتی تا طراحی شبکه توزیع داخلی، تیم مشاوره پارسه در کنار کسب‌وکار شماست.',
    detail_en: 'From export market selection to domestic distribution design, the Parseh advisory team works alongside your business.',
    icon: 'matrix',
    sort: 5,
  },
]

const HIGHLIGHTS = [
  ['metric', '18', 'سال', 'YEARS', 'تجربه عملیاتی', 'Operational experience', 'حضور پیوسته در بازار قطعات خودرو', 'Continuous presence in the automotive parts market', 1],
  ['metric', '42', 'کشور', 'COUNTRIES', 'شبکه تأمین جهانی', 'Global supplier network', 'تأمین‌کنندگان اعتبارسنجی‌شده در چهار قاره', 'Validated suppliers across four continents', 2],
  ['metric', '12,400', 'ردیف', 'SKUS', 'ردیف کالای فعال', 'Active part numbers', 'کاتالوگ زنده با مشخصات فنی مستند', 'A live catalogue with documented specifications', 3],
  ['metric', '99.2', '٪', '%', 'تحویل در موعد', 'On-time delivery', 'میانگین عملکرد سال گذشته', 'Rolling twelve-month performance', 4],
  ['advantage', '', '', '', 'تأمین‌کنندگان معتبر', 'Reliable international suppliers', 'هر تأمین‌کننده پیش از همکاری از نظر فنی و مالی ارزیابی می‌شود.', 'Every supplier is technically and financially assessed before onboarding.', 5],
  ['advantage', '', '', '', 'تضمین کیفیت', 'Quality assurance', 'بازرسی پیش از حمل، نمونه‌برداری و کنترل اصالت قطعه.', 'Pre-shipment inspection, sampling and authenticity control.', 6],
  ['advantage', '', '', '', 'تأمین حرفه‌ای', 'Professional sourcing', 'مهندسان تأمین با کاتالوگ سازنده و مشخصات فنی کار می‌کنند.', 'Sourcing engineers work from manufacturer catalogues and specifications.', 7],
  ['advantage', '', '', '', 'فرآیند کارآمد', 'Efficient supply process', 'یک نقطه تماس برای سفارش، حمل، ترخیص و تحویل.', 'One point of contact for order, freight, clearance and delivery.', 8],
  ['advantage', '', '', '', 'شفافیت کسب‌وکار', 'Business transparency', 'قیمت‌گذاری شفاف و گزارش وضعیت در هر مرحله از سفارش.', 'Transparent pricing and status reporting at every stage.', 9],
]

async function migrate() {
  await waitForDb()
  await query(SCHEMA)

  const adminCount = await query('select count(*)::int as n from admins')
  if (adminCount.rows[0].n === 0) {
    const email = process.env.SEED_ADMIN_EMAIL || 'admin@parseh.example'
    const password = process.env.SEED_ADMIN_PASSWORD || 'Foundry2026!'
    const hash = await bcrypt.hash(password, 10)
    await query(
      'insert into admins (email, password_hash, name) values ($1, $2, $3) on conflict (email) do nothing',
      [email, hash, 'Parseh Admin'],
    )
    console.log(`seeded admin ${email}`)
  }

  for (const [key, fa, en, section, sort] of SETTINGS) {
    await query(
      `insert into settings (key, value_fa, value_en, section, sort)
       values ($1,$2,$3,$4,$5) on conflict (key) do nothing`,
      [key, fa, en, section, sort],
    )
  }

  const navCount = await query('select count(*)::int as n from nav_items')
  if (navCount.rows[0].n === 0) {
    for (const [fa, en, href, sort] of NAV) {
      await query(
        'insert into nav_items (label_fa, label_en, href, sort) values ($1,$2,$3,$4)',
        [fa, en, href, sort],
      )
    }
  }

  const serviceCount = await query('select count(*)::int as n from services')
  if (serviceCount.rows[0].n === 0) {
    for (const s of SERVICES) {
      await query(
        `insert into services (slug, title_fa, title_en, summary_fa, summary_en, detail_fa, detail_en, icon, sort)
         values ($1,$2,$3,$4,$5,$6,$7,$8,$9) on conflict (slug) do nothing`,
        [s.slug, s.title_fa, s.title_en, s.summary_fa, s.summary_en, s.detail_fa, s.detail_en, s.icon, s.sort],
      )
    }
  }

  const highlightCount = await query('select count(*)::int as n from highlights')
  if (highlightCount.rows[0].n === 0) {
    for (const h of HIGHLIGHTS) {
      await query(
        `insert into highlights (kind, value, unit_fa, unit_en, title_fa, title_en, desc_fa, desc_en, sort)
         values ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
        h,
      )
    }
  }

  console.log('migration complete')
}

migrate()
  .then(() => pool.end())
  .catch(async (error) => {
    console.error('migration failed', error)
    await pool.end()
    process.exit(1)
  })
