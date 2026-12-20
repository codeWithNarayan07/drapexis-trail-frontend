export type ResellerRefData = {
  ref: string;
  price?: number;
  slug?: string;
  capturedAt: string;
};

const REF_KEY = "drapexis-reseller-ref";

/** Save reseller ?ref=...&price=... when customer opens a shared link */
export function captureResellerRefFromUrl(): ResellerRefData | null {
  if (typeof window === "undefined") return null;
  const params = new URLSearchParams(window.location.search);
  const ref = params.get("ref");
  if (!ref) return getActiveResellerRef();

  const priceParam = params.get("price");
  const data: ResellerRefData = {
    ref: ref.trim(),
    price: priceParam ? Number(priceParam) : undefined,
    slug: window.location.pathname.split("/").pop() || undefined,
    capturedAt: new Date().toLocaleString("en-IN"),
  };
  localStorage.setItem(REF_KEY, JSON.stringify(data));
  return data;
}

export function getActiveResellerRef(): ResellerRefData | null {
  if (typeof window === "undefined") return null;
  try {
    return JSON.parse(localStorage.getItem(REF_KEY) || "null");
  } catch {
    return null;
  }
}

export function clearResellerRef() {
  if (typeof window !== "undefined") localStorage.removeItem(REF_KEY);
}

/**
 * Push a newly placed customer order to:
 * 1. Seller Portal (drapexis-seller-orders)
 * 2. Admin Control Panel (drapexis-admin-orders)
 * 3. Reseller Portal (drapexis-reseller-orders) if reseller attribution exists
 */
export function broadcastNewOrder(params: {
  orderId: string;
  total: number;
  customerName?: string;
  customerEmail?: string;
  customerPhone?: string;
  shippingAddress?: string;
  itemsSummary: string;
  quantity?: number;
  sellerName?: string;
}) {
  if (typeof window === "undefined") return;
  const date = new Date().toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
  const refData = getActiveResellerRef();
  const qty = params.quantity || 1;
  const customerName = params.customerName || "Aarav Sharma";
  const customerPhone = params.customerPhone || "+91 98765 43210";
  const shippingAddress =
    params.shippingAddress ||
    "42 Indiranagar 100ft Rd, Bengaluru, Karnataka 560038";
  const sellerName = params.sellerName || "Demo Business";

  // 1. Seller Orders
  try {
    const sellerOrders = JSON.parse(
      localStorage.getItem("drapexis-seller-orders") || "[]",
    );
    sellerOrders.unshift({
      id: params.orderId,
      date,
      customerName,
      customerPhone,
      shippingAddress,
      items: [
        {
          productName: params.itemsSummary,
          size: "Standard",
          colour: "Default",
          quantity: qty,
          unitPrice: Math.round(params.total / qty),
        },
      ],
      total: params.total,
      status: "PENDING",
    });
    localStorage.setItem(
      "drapexis-seller-orders",
      JSON.stringify(sellerOrders),
    );
  } catch {}

  // 2. Admin Orders (with Reseller Attribution if present)
  try {
    const adminOrders = JSON.parse(
      localStorage.getItem("drapexis-admin-orders") || "[]",
    );
    adminOrders.unshift({
      id: params.orderId,
      date,
      customerName,
      customerEmail: params.customerEmail || "customer@drapexis.com",
      customerPhone,
      shippingAddress,
      sellerName,
      resellerRef: refData ? `${refData.ref} (Link Attribution)` : undefined,
      itemsSummary: params.itemsSummary,
      total: params.total,
      status: "PLACED",
    });
    localStorage.setItem("drapexis-admin-orders", JSON.stringify(adminOrders));
  } catch {}

  // 3. Reseller Orders (if opened via reseller link)
  if (refData) {
    try {
      const resellerOrders = JSON.parse(
        localStorage.getItem("drapexis-reseller-orders") || "[]",
      );
      const resellerPrice = refData.price || Math.round(params.total / qty);
      const originalPrice = Math.max(100, Math.round(resellerPrice * 0.78));
      const estimatedMargin = Math.max(
        0,
        (resellerPrice - originalPrice) * qty,
      );

      resellerOrders.unshift({
        id: params.orderId,
        date,
        productName: params.itemsSummary,
        quantity: qty,
        originalPrice,
        resellerPrice,
        estimatedMargin,
        status: "PENDING",
        customerCity: "Bengaluru, KA",
      });
      localStorage.setItem(
        "drapexis-reseller-orders",
        JSON.stringify(resellerOrders),
      );
    } catch {}
  }
}

/**
 * Sync order status updates across Customer (/orders), Seller, Reseller, and Admin
 */
export const ORDER_STATUS_FLOW = [
  "PENDING",
  "CONFIRMED",
  "PROCESSING",
  "PACKED",
  "SHIPPED",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
] as const;

export const ALL_ORDER_STATUSES = [...ORDER_STATUS_FLOW, "CANCELLED"] as const;

export function normalizeOrderStatus(rawStatus: string): string {
  const s = rawStatus.trim().toUpperCase().replace(/\s+/g, "_");
  if (s === "PLACED") return "PENDING";
  if (s === "COMPLETED") return "DELIVERED";
  if (s === "READY_FOR_DISPATCH") return "SHIPPED";
  return s;
}

/**
 * Sync all 8 order statuses across Customer (/orders), Seller, Reseller, and Admin
 */
export function syncOrderStatusEverywhere(orderId: string, rawStatus: string) {
  if (typeof window === "undefined") return;
  const normalized = normalizeOrderStatus(rawStatus);

  // 1. Update Customer /orders overrides
  try {
    const overrides = JSON.parse(
      localStorage.getItem("drapexis-order-overrides") || "{}",
    );
    overrides[orderId] = { ...(overrides[orderId] || {}), status: normalized };
    localStorage.setItem("drapexis-order-overrides", JSON.stringify(overrides));
  } catch {}

  // 2. Update Admin orders
  try {
    const adminOrders = JSON.parse(
      localStorage.getItem("drapexis-admin-orders") || "[]",
    );
    const nextAdmin = adminOrders.map((o: { id: string; status: string }) =>
      o.id === orderId ? { ...o, status: normalized } : o,
    );
    localStorage.setItem("drapexis-admin-orders", JSON.stringify(nextAdmin));
  } catch {}

  // 3. Update Seller orders
  try {
    const sellerOrders = JSON.parse(
      localStorage.getItem("drapexis-seller-orders") || "[]",
    );
    const nextSeller = sellerOrders.map((o: { id: string; status: string }) =>
      o.id === orderId ? { ...o, status: normalized } : o,
    );
    localStorage.setItem("drapexis-seller-orders", JSON.stringify(nextSeller));
  } catch {}

  // 4. Update Reseller orders
  try {
    const resellerOrders = JSON.parse(
      localStorage.getItem("drapexis-reseller-orders") || "[]",
    );
    const resellerStatus =
      normalized === "DELIVERED" ? "COMPLETED" : normalized;
    const nextReseller = resellerOrders.map(
      (o: { id: string; status: string }) =>
        o.id === orderId ? { ...o, status: resellerStatus } : o,
    );
    localStorage.setItem(
      "drapexis-reseller-orders",
      JSON.stringify(nextReseller),
    );
  } catch {}
}
