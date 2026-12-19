import type { Category, Product, Order } from "@/types";

export const categories: Category[] = [
  {
    slug: "mens",
    name: "Men's",
    accent: "#b98b62",
    description: "Considered essentials. Effortless by design.",
    banner: "https://images.unsplash.com/photo-1516257984-b1b4d707412e?w=1600",
  },
  {
    slug: "womens",
    name: "Women's",
    accent: "#bd7d83",
    description: "A new perspective on everyday dressing.",
    banner:
      "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=1600",
  },
  {
    slug: "kids",
    name: "Kids",
    accent: "#8ba9a0",
    description: "Little details. Big personalities.",
    banner:
      "https://images.unsplash.com/photo-1503919005314-30d93d07d823?w=1600",
  },
  {
    slug: "girls",
    name: "Girls'",
    accent: "#c58cae",
    description: "Playful pieces made for every day.",
    banner:
      "https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?w=1600",
  },
  {
    slug: "electronics",
    name: "Electronics",
    accent: "#7c91b5",
    description: "Thoughtful technology for modern living.",
    banner:
      "https://images.unsplash.com/photo-1498049794561-7780e7231661?w=1600",
  },
  {
    slug: "home-kitchen",
    name: "Home & Kitchen",
    accent: "#a68c70",
    description: "Make room for better living.",
    banner:
      "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=1600",
  },
  {
    slug: "beauty",
    name: "Beauty & Personal Care",
    accent: "#b58a9b",
    description: "Rituals that feel like you.",
    banner:
      "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=1600",
  },
  {
    slug: "footwear-accessories",
    name: "Footwear & Accessories",
    accent: "#8e9b83",
    description: "The finishing touches, perfected.",
    banner: "https://images.unsplash.com/photo-1543163521-1bf539c55dd2?w=1600",
  },
];

type SeedItem = {
  name: string;
  category: string;
  price: number;
  image: string;
  colors: string[];
  sizes: string[];
  stock: number;
  badge?: string;
  seller: string;
  description: string;
  specs: Record<string, string>;
  featured?: boolean;
};

const catalog: SeedItem[] = [
  // Men's
  {
    name: "Everyday Linen Shirt",
    category: "mens",
    price: 2299,
    image:
      "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=900&q=85",
    colors: ["Ivory", "Onyx", "Sage"],
    sizes: ["S", "M", "L", "XL"],
    stock: 28,
    badge: "Bestseller",
    seller: "Drapexis Studio",
    description:
      "Breathable European flax linen cut in a relaxed, tailored silhouette for warm days and easy layering.",
    specs: {
      Material: "100% European Linen",
      Fit: "Relaxed tailored",
      Care: "Cold gentle wash",
      Origin: "Made in India",
    },
    featured: true,
  },
  {
    name: "Relaxed Tailored Overshirt",
    category: "mens",
    price: 3899,
    image:
      "https://images.unsplash.com/photo-1516257984-b1b4d707412e?auto=format&fit=crop&w=900&q=85",
    colors: ["Charcoal", "Olive", "Sand"],
    sizes: ["S", "M", "L", "XL"],
    stock: 19,
    badge: "New in",
    seller: "Northstar Goods",
    description:
      "Midweight organic cotton twill overshirt with matte horn buttons and reinforced utility pockets.",
    specs: {
      Material: "Organic Cotton Twill",
      Fit: "Regular",
      Care: "Machine wash cold",
      Origin: "Made in India",
    },
  },
  {
    name: "Essential Heavyweight Tee",
    category: "mens",
    price: 1199,
    image:
      "https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?auto=format&fit=crop&w=900&q=85",
    colors: ["Onyx", "Bone", "Slate"],
    sizes: ["S", "M", "L", "XL"],
    stock: 42,
    seller: "Drapexis Studio",
    description:
      "240 GSM combed cotton jersey engineered to hold its drape and collar structure wash after wash.",
    specs: {
      Material: "240 GSM Combed Cotton",
      Fit: "Boxy regular",
      Care: "Gentle wash",
      Origin: "Made in India",
    },
  },

  // Women's
  {
    name: "Draped Studio Trench",
    category: "womens",
    price: 4999,
    image:
      "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=900&q=85",
    colors: ["Camel", "Onyx", "Sage"],
    sizes: ["XS", "S", "M", "L"],
    stock: 16,
    badge: "Bestseller",
    seller: "Studio Eleven",
    description:
      "Fluid double-breasted trench with a removable waist tie and storm flap crafted from water-repellent cotton.",
    specs: {
      Material: "Water-repellent Cotton Blend",
      Fit: "Relaxed",
      Care: "Dry clean recommended",
      Origin: "Made in India",
    },
    featured: true,
  },
  {
    name: "Editorial Knit Cardigan",
    category: "womens",
    price: 2799,
    image:
      "https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=900&q=85",
    colors: ["Crimson", "Ivory", "Espresso"],
    sizes: ["XS", "S", "M", "L"],
    stock: 24,
    badge: "New in",
    seller: "Drapexis Studio",
    description:
      "Fine-gauge merino-cotton knit designed for effortless day-to-evening layering.",
    specs: {
      Material: "Merino Wool & Cotton",
      Fit: "Regular",
      Care: "Hand wash cold",
      Origin: "Made in India",
    },
  },
  {
    name: "Structured Poplin Blouse",
    category: "womens",
    price: 2199,
    image:
      "https://images.unsplash.com/photo-1512436991641-6745cdb1723f?auto=format&fit=crop&w=900&q=85",
    colors: ["Ivory", "Sky", "Onyx"],
    sizes: ["XS", "S", "M", "L"],
    stock: 31,
    seller: "Studio Eleven",
    description:
      "Crisp cotton poplin blouse with concealed placket and softly sculpted cuffs.",
    specs: {
      Material: "100% Cotton Poplin",
      Fit: "Tailored",
      Care: "Machine wash cold",
      Origin: "Made in India",
    },
  },

  // Kids
  {
    name: "Everyday Organic Play Set",
    category: "kids",
    price: 1299,
    image:
      "https://images.unsplash.com/photo-1503919005314-30d93d07d823?auto=format&fit=crop&w=900&q=85",
    colors: ["Sage", "Ochre", "Cloud"],
    sizes: ["4-5Y", "6-7Y", "8-9Y", "10-11Y"],
    stock: 35,
    badge: "New in",
    seller: "Little Loom Co.",
    description:
      "Ultra-soft GOTS-certified organic cotton two-piece set built for comfort and active play.",
    specs: {
      Material: "100% Organic Cotton",
      Fit: "Comfort fit",
      Care: "Machine wash warm",
      Origin: "Made in India",
    },
    featured: true,
  },
  {
    name: "Weekend Denim Dungaree",
    category: "kids",
    price: 1699,
    image:
      "https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?auto=format&fit=crop&w=900&q=85",
    colors: ["Indigo", "Stone", "Olive"],
    sizes: ["4-5Y", "6-7Y", "8-9Y", "10-11Y"],
    stock: 22,
    seller: "Little Loom Co.",
    description:
      "Lightweight enzyme-washed denim dungarees with adjustable shoulder straps and reinforced knees.",
    specs: {
      Material: "Soft Stretch Denim",
      Fit: "Relaxed",
      Care: "Machine wash cold",
      Origin: "Made in India",
    },
  },
  {
    name: "Striped Cotton Hoodie",
    category: "kids",
    price: 1499,
    image:
      "https://images.unsplash.com/photo-1503919005314-30d93d07d823?auto=format&fit=crop&w=900&q=85",
    colors: ["Navy", "Sand", "Sage"],
    sizes: ["4-5Y", "6-7Y", "8-9Y", "10-11Y"],
    stock: 18,
    seller: "Drapexis Studio",
    description:
      "Loopback French terry hoodie with ribbed cuffs and a soft jersey-lined hood.",
    specs: {
      Material: "Cotton French Terry",
      Fit: "Regular",
      Care: "Machine wash cold",
      Origin: "Made in India",
    },
  },

  // Girls'
  {
    name: "Meadow Cotton Midi Dress",
    category: "girls",
    price: 1799,
    image:
      "https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?auto=format&fit=crop&w=900&q=85",
    colors: ["Blush", "Ivory", "Lavender"],
    sizes: ["4-5Y", "6-7Y", "8-9Y", "10-11Y"],
    stock: 27,
    badge: "Bestseller",
    seller: "Little Loom Co.",
    description:
      "Airy hand-smocked cotton dress with breathable lining and gentle elasticized sleeves.",
    specs: {
      Material: "100% Breathable Cotton",
      Fit: "A-Line",
      Care: "Gentle wash",
      Origin: "Made in India",
    },
    featured: true,
  },
  {
    name: "Cloud Knit Bolero Set",
    category: "girls",
    price: 1999,
    image:
      "https://images.unsplash.com/photo-1503919005314-30d93d07d823?auto=format&fit=crop&w=900&q=85",
    colors: ["Cream", "Rose", "Sage"],
    sizes: ["4-5Y", "6-7Y", "8-9Y", "10-11Y"],
    stock: 14,
    seller: "Little Loom Co.",
    description:
      "Coordinated soft knit cardigan and pleated skirt designed for celebrations and everyday wear.",
    specs: {
      Material: "Combed Cotton Knit",
      Fit: "Regular",
      Care: "Hand wash cold",
      Origin: "Made in India",
    },
  },
  {
    name: "Pleated Linen Jumpsuit",
    category: "girls",
    price: 1899,
    image:
      "https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?auto=format&fit=crop&w=900&q=85",
    colors: ["Terracotta", "Ivory", "Mint"],
    sizes: ["4-5Y", "6-7Y", "8-9Y", "10-11Y"],
    stock: 20,
    badge: "New in",
    seller: "Drapexis Studio",
    description:
      "Easy-wear linen-cotton blend jumpsuit with side pockets and back keyhole closure.",
    specs: {
      Material: "Linen Cotton Blend",
      Fit: "Relaxed",
      Care: "Machine wash cold",
      Origin: "Made in India",
    },
  },

  // Electronics
  {
    name: "Pulse Wireless Headphones",
    category: "electronics",
    price: 5499,
    image:
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=85",
    colors: ["Onyx", "Sand", "Silver"],
    sizes: ["One Size"],
    stock: 34,
    badge: "Bestseller",
    seller: "Northstar Tech",
    description:
      "Active noise-cancelling over-ear headphones with 40-hour battery life and spatial acoustic tuning.",
    specs: {
      Connectivity: "Bluetooth 5.3 + USB-C",
      Battery: "40 hours ANC on",
      Warranty: "1 Year India Warranty",
      Origin: "Assembled in India",
    },
    featured: true,
  },
  {
    name: "Apex Smart Chrono Watch",
    category: "electronics",
    price: 6999,
    image:
      "https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&w=900&q=85",
    colors: ["Onyx", "Graphite", "Sage"],
    sizes: ["One Size"],
    stock: 21,
    badge: "New in",
    seller: "Northstar Tech",
    description:
      "AMOLED always-on smartwatch with sapphire glass, GPS tracking, and 7-day battery endurance.",
    specs: {
      Display: '1.43" AMOLED 60Hz',
      Battery: "Up to 7 days",
      "Water Resistance": "5 ATM",
      Warranty: "1 Year India Warranty",
    },
  },
  {
    name: "Classic Rangefinder Camera",
    category: "electronics",
    price: 12999,
    image:
      "https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?auto=format&fit=crop&w=900&q=85",
    colors: ["Matte Black", "Silver"],
    sizes: ["One Size"],
    stock: 9,
    seller: "Northstar Tech",
    description:
      "Compact tactile camera featuring manual exposure dials and crisp low-light optics.",
    specs: {
      Sensor: "24MP APS-C",
      Connectivity: "Wi-Fi + USB-C",
      Weight: "385g",
      Warranty: "2 Year India Warranty",
    },
  },

  // Home & Kitchen
  {
    name: "Artisan Ceramic Pour-Over Set",
    category: "home-kitchen",
    price: 2499,
    image:
      "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=900&q=85",
    colors: ["Stone", "Onyx", "Sage"],
    sizes: ["One Size"],
    stock: 26,
    badge: "Bestseller",
    seller: "Kala Home Studio",
    description:
      "Hand-glazed stoneware coffee dripper and carafe engineered for even extraction and heat retention.",
    specs: {
      Material: "Lead-free Stoneware",
      Capacity: "600 ml",
      Care: "Dishwasher safe",
      Origin: "Handcrafted in India",
    },
    featured: true,
  },
  {
    name: "Woven Cotton Throw Blanket",
    category: "home-kitchen",
    price: 1999,
    image:
      "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=900&q=85",
    colors: ["Oatmeal", "Olive", "Charcoal"],
    sizes: ["One Size"],
    stock: 30,
    seller: "Kala Home Studio",
    description:
      "Textured handloom waffle-weave throw that adds understated warmth to sofas and bedrooms.",
    specs: {
      Material: "100% Handloom Cotton",
      Dimensions: "130 x 180 cm",
      Care: "Gentle cold wash",
      Origin: "Made in India",
    },
  },
  {
    name: "Brushed Brass Desk Lamp",
    category: "home-kitchen",
    price: 3699,
    image:
      "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=900&q=85",
    colors: ["Antique Brass", "Matte Black"],
    sizes: ["One Size"],
    stock: 15,
    badge: "New in",
    seller: "Kala Home Studio",
    description:
      "Architectural task lamp with warm 3000K diffused LED lighting and a weighted steel base.",
    specs: {
      Material: "Brushed Brass & Steel",
      Lighting: "Warm 3000K LED",
      Cable: "1.8m Braided Cord",
      Origin: "Made in India",
    },
  },

  // Beauty & Personal Care
  {
    name: "Daily Ritual Skincare Set",
    category: "beauty",
    price: 1499,
    image:
      "https://images.unsplash.com/photo-1556229010-6c3f2c9ca5f8?auto=format&fit=crop&w=900&q=85",
    colors: ["Unscented"],
    sizes: ["One Size"],
    stock: 44,
    badge: "New in",
    seller: "Botanica Lab",
    description:
      "Barrier-supporting niacinamide serum and gentle gel cleanser formulated for daily hydration.",
    specs: {
      Formula: "Fragrance-free, Vegan",
      "Skin Type": "All skin types",
      Volume: "50 ml + 100 ml",
      Origin: "Made in India",
    },
    featured: true,
  },
  {
    name: "Botanical Barrier Repair Cream",
    category: "beauty",
    price: 1299,
    image:
      "https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=900&q=85",
    colors: ["Natural"],
    sizes: ["One Size"],
    stock: 38,
    badge: "Bestseller",
    seller: "Botanica Lab",
    description:
      "Ceramide-rich daily moisturizer with squalane and centella asiatica to calm and restore skin.",
    specs: {
      Formula: "Ceramide + Squalane",
      "Skin Type": "Dry & Sensitive",
      Volume: "75 ml",
      Origin: "Made in India",
    },
  },
  {
    name: "Cedar & Vetiver Eau de Parfum",
    category: "beauty",
    price: 2899,
    image:
      "https://images.unsplash.com/photo-1556229010-6c3f2c9ca5f8?auto=format&fit=crop&w=900&q=85",
    colors: ["50ml", "100ml"],
    sizes: ["One Size"],
    stock: 22,
    seller: "Botanica Lab",
    description:
      "Earthy unisex fragrance opening with bergamot and settling into warm cedarwood and Mysore vetiver.",
    specs: {
      Notes: "Bergamot, Cedar, Vetiver",
      Concentration: "Eau de Parfum",
      Volume: "50 ml",
      Origin: "Made in India",
    },
  },

  // Footwear & Accessories
  {
    name: "Studio Runner Sneakers",
    category: "footwear-accessories",
    price: 2999,
    image:
      "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=85",
    colors: ["Crimson", "Onyx", "Ivory"],
    sizes: ["UK 7", "UK 8", "UK 9", "UK 10"],
    stock: 0,
    badge: "Bestseller",
    seller: "Drapexis Studio",
    description:
      "Lightweight knit-upper runners with responsive foam cushioning built for all-day city movement.",
    specs: {
      Upper: "Breathable Engineered Knit",
      Sole: "Dual-density EVA",
      Closure: "Lace-up",
      Origin: "Made in India",
    },
    featured: true,
  },
  {
    name: "Sculpted Minimalist Timepiece",
    category: "footwear-accessories",
    price: 3299,
    image:
      "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=85",
    colors: ["Ivory", "Onyx", "Sage"],
    sizes: ["One Size"],
    stock: 25,
    seller: "Northstar Goods",
    description:
      "Clean-dial Japanese quartz watch paired with a matte silicone strap and brushed steel bezel.",
    specs: {
      Movement: "Japanese Quartz",
      Case: "38mm Stainless Steel",
      Strap: "Quick-release Silicone",
      Warranty: "1 Year",
    },
  },
  {
    name: "City Edit Leather Crossbody",
    category: "footwear-accessories",
    price: 2799,
    image:
      "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=900&q=85",
    colors: ["Tan", "Onyx", "Olive"],
    sizes: ["One Size"],
    stock: 19,
    badge: "New in",
    seller: "Studio Eleven",
    description:
      "Structured everyday crossbody crafted from vegetable-tanned leather with an internal zip organizer.",
    specs: {
      Material: "Vegetable-tanned Leather",
      Dimensions: "24 x 17 x 7 cm",
      Strap: "Adjustable",
      Origin: "Made in India",
    },
  },
];

export const products: Product[] = catalog.map((item, i) => ({
  id: `DR-${1000 + i}`,
  slug: `${item.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${i + 1}`,
  name: item.name,
  category: item.category,
  price: item.price,
  originalPrice: Math.round((item.price * 1.35) / 100) * 100,
  rating: Number((4.3 + (i % 7) * 0.1).toFixed(1)),
  reviews: 48 + i * 14,
  colors: item.colors,
  sizes: item.sizes,
  stock: item.stock,
  image: item.image,
  badge: item.badge,
  seller: item.seller,
  description: item.description,
  specs: item.specs,
  featured: Boolean(item.featured),
}));

export const orders: Order[] = [
  {
    id: "DX-20481",
    date: "18 Dec 2026",
    status: "Processing",
    total: 5498,
    items: 2,
    customer: "Aarav Mehta",
    seller: "Drapexis Studio",
  },
  {
    id: "DX-20480",
    date: "17 Dec 2026",
    status: "Delivered",
    total: 3299,
    items: 1,
    customer: "Mira Shah",
    seller: "Northstar Goods",
  },
  {
    id: "DX-20479",
    date: "16 Dec 2026",
    status: "Shipped",
    total: 7999,
    items: 1,
    customer: "Ishaan Rao",
    seller: "Drapexis Studio",
  },
  {
    id: "DX-20478",
    date: "15 Dec 2026",
    status: "Pending",
    total: 1899,
    items: 1,
    customer: "Anaya Iyer",
    seller: "Studio Eleven",
  },
];
