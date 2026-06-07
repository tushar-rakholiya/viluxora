import { z } from "zod";
import { normalizeAdminImageUrl } from "@/lib/admin-image-url";

/** Digits and common separators; stored as trimmed string (digits normalized on server). */
export const registerSchema = z.object({
  name: z.string().min(1).max(120),
  email: z.string().email(),
  phone: z
    .string()
    .min(10, "Enter a valid mobile number")
    .max(20)
    .regex(/^[\d+\s().-]+$/, "Use digits (and optional + for country code)"),
  password: z.string().min(8).max(128),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export const forgotPasswordSchema = z.object({
  email: z.string().email(),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(32).max(256),
  password: z.string().min(8).max(128),
});

export const verifyResetOtpSchema = z.object({
  email: z.string().email(),
  otp: z.string().regex(/^\d{6}$/, "Enter the 6-digit code from your email"),
});

const imageUrl = z
  .string()
  .refine(
    (s) => s.startsWith("/") || s.startsWith("http://") || s.startsWith("https://"),
    "Image must be a URL or path"
  );

export const productCreateSchema = z.object({
  /** Client should send a trimmed name; use "New product" when the admin leaves it blank. */
  name: z.string().min(1).max(200),
  slug: z.string().min(1).max(200).optional(),
  price: z.preprocess((val) => {
    const n = typeof val === "number" ? val : Number(val);
    if (!Number.isFinite(n) || n <= 0) return 99;
    return n;
  }, z.number().positive()),
  images: z
    .array(imageUrl)
    .optional()
    .default([]),
  description: z.string().max(20000).optional().default(""),
  category: z.string().max(200).optional().default("Press-On Nails"),
  // Optional in admin UI; server defaults to a high value (inventory not shown in storefront).
  stock: z.number().int().min(0).optional().default(999_999),
  featured: z.boolean().optional().default(false),
  // Homepage “Best sellers” strip — set in Admin → Best sellers (home)
  bestSeller: z.boolean().optional().default(false),
  colorSlugs: z.array(z.string()).optional().default([]),
  occasionSlugs: z.array(z.string().max(80)).max(24).optional().default([]),
  keywordSlugs: z.array(z.string().max(80)).max(32).optional().default([]),
  typeSlugs: z.array(z.string().max(80)).max(24).optional().default([]),
  nailDesign: z.string().max(100).optional().default(""),
  badge: z.string().max(40).optional().default(""),
  b1g1: z.boolean().optional().default(false),
  enabledShapes: z.array(z.string()).optional().default([]),
  enabledSizes: z.array(z.string()).optional().default([]),
  excludedShapeSlugs: z.array(z.string()).optional().default([]),
  excludedSizeSlugs: z.array(z.string()).optional().default([]),
  extraShapes: z.array(z.string()).optional().default([]),
  extraSizes: z.array(z.string()).optional().default([]),
  relatedProductIds: z.array(z.string()).optional().default([]),
  careContent: z.string().max(20000).optional().default(""),
  faqContent: z.string().max(20000).optional().default(""),
  shippingContent: z.string().max(20000).optional().default(""),
  featureLabels: z.array(z.string()).max(12).optional().default([]),
  prepaidCouponCode: z.string().max(40).optional().default("PREPAID100"),
  prepaidOfferText: z.string().max(2000).optional().default("Save an extra ₹100 on prepaid orders."),
  saleEndsAt: z.string().datetime().optional(),
  longLastingContent: z.string().max(20000).optional().default(""),
  reusableAccordionContent: z.string().max(20000).optional().default(""),
  highlightCod: z.boolean().optional().default(true),
  highlightReusableChip: z.boolean().optional().default(true),
  highlightPrepaidLine: z.boolean().optional().default(true),
  highlightEasyReplace: z.boolean().optional().default(true),
  highlightFreeDelivery: z.boolean().optional().default(true),
  highlightSalonQuality: z.boolean().optional().default(true),
});

export const productUpdateSchema = productCreateSchema.partial().extend({
  saleEndsAt: z.union([z.string().datetime(), z.null()]).optional(),
});

export const occasionCreateSchema = z.object({
  name: z.string().min(1).max(80),
  slug: z.string().min(1).max(80).optional(),
  sortOrder: z.number().int().optional().default(0),
});

export const occasionUpdateSchema = occasionCreateSchema.partial();

export const taxonomyCreateSchema = occasionCreateSchema;
export const taxonomyUpdateSchema = occasionUpdateSchema;

export const colorOptionSchema = z.object({
  name: z.string().min(1).max(80),
  slug: z.string().min(1).max(80).optional(),
  hex: z.string().regex(/^#[0-9A-Fa-f]{6}$/, "Use #RRGGBB"),
  sortOrder: z.number().int().optional().default(0),
  active: z.boolean().optional().default(true),
});

const collectionImageUrl = z
  .string()
  .refine(
    (s) => s.startsWith("/") || s.startsWith("http://") || s.startsWith("https://"),
    "Each image must be a URL or path"
  );

export const collectionSchema = z.object({
  title: z.string().min(1).max(120),
  slug: z.string().min(1).max(120).optional(),
  /** Preferred: many URLs (line order = gallery). Falls back to legacy `image` / `hoverImage` if empty. */
  images: z.array(collectionImageUrl).optional().default([]),
  image: z.string().optional().default(""),
  hoverImage: z.string().optional().default(""),
  description: z.string().max(5000).optional().default(""),
  shopCategory: z.string().min(1).max(120),
  sortOrder: z.number().int().optional().default(0),
  /** Admin-selected product ids to include in this collection */
  productIds: z.array(z.string().min(1)).optional().default([]),
});

export const cartItemSchema = z.object({
  productId: z.string().min(1),
  quantity: z.number().int().positive(),
  nailShape: z.string().min(1).max(80).optional(),
  nailSize: z.string().min(1).max(80).optional(),
});

export const checkoutInitSchema = z.object({
  items: z.array(cartItemSchema).min(1),
  /** `prepaid` = Razorpay (UPI/card) — ₹100 off. `cod` = no prepaid discount. */
  paymentMethod: z.enum(["prepaid", "cod"]).optional().default("prepaid"),
  shippingAddress: z
    .object({
      fullName: z.string().min(1),
      phone: z.string().min(8),
      addressLine1: z.string().min(1),
      addressLine2: z.string().optional(),
      city: z.string().min(1),
      state: z.string().min(1),
      pincode: z.string().min(4),
      country: z.string().optional().default("India"),
    })
    .passthrough(),
  email: z.string().email().optional(),
});

export const razorpayVerifySchema = z.object({
  razorpay_order_id: z.string().min(1),
  razorpay_payment_id: z.string().min(1),
  razorpay_signature: z.string().min(1),
  orderId: z.string().min(1),
});

export const orderStatusUpdateSchema = z.object({
  orderStatus: z.enum(["Pending", "Paid", "Shipped", "Delivered"]).optional(),
  paymentStatus: z.enum(["Pending", "Paid", "Failed"]).optional(),
  /** Courier AWB — required when setting orderStatus to Shipped (unless already on order). */
  awb: z.string().min(4).max(64).optional(),
});

export const productReviewSchema = z.object({
  rating: z.number().int().min(1).max(5),
  comment: z.string().min(1).max(5000),
  email: z.string().email(),
  displayName: z.string().max(200).optional().default(""),
  anonymous: z.boolean().optional().default(false),
  image: z.preprocess(
    (v) => (v === null || v === "" ? undefined : v),
    z.string().max(2_000_000).optional(),
  ),
  featureRequested: z.boolean().optional().default(false),
});

export const contactMessageCreateSchema = z.object({
  name: z.string().min(1).max(120).trim(),
  email: z.string().email().max(254).trim(),
  website: z.string().max(500).trim().optional().default(""),
  message: z.string().min(1).max(10000).trim(),
});

export const homeTestimonialCreateSchema = z.object({
  quote: z.string().min(1).max(8000),
  author: z.string().min(1).max(200),
  image: imageUrl,
  stars: z.number().int().min(1).max(5).optional().default(5),
  sortOrder: z.number().int().optional().default(0),
});

export const homeTestimonialUpdateSchema = homeTestimonialCreateSchema.partial();

/** Trim pasted URLs; strip quotes; add https:// when host-only paste. */
const pastedImageSrc = z.preprocess((val) => {
  if (typeof val !== "string") return val;
  let s = val.trim().replace(/^["'«»]+|["'«»]+$/g, "").trim();
  try {
    s = decodeURI(s);
  } catch {
    /* keep raw */
  }
  return normalizeAdminImageUrl(s);
}, imageUrl);

export const customNailDesignSchema = z.object({
  name: z.string().min(1).max(120),
  email: z.string().email(),
  phone: z
    .string()
    .min(10, "Enter a valid WhatsApp number")
    .max(20)
    .regex(/^[\d+\s().-]+$/, "Use digits (and optional + for country code)"),
  notes: z.string().max(5000).optional().default(""),
  designImage: z.string().min(1, "Upload your nail design image").max(2_500_000),
});

export const homeSocialTilesUpsertSchema = z.object({
  tiles: z
    .array(
      z.object({
        slot: z.number().int().min(1).max(4),
        image: pastedImageSrc,
        alt: z.string().max(300).optional().default(""),
      })
    )
    .min(1)
    .max(4),
});

export const faqCreateSchema = z.object({
  question: z.string().min(1).max(8000),
  answer: z.string().min(1).max(20000),
  sortOrder: z.number().int().optional().default(0),
});

export const faqUpdateSchema = faqCreateSchema.partial();

export const offerPlacementSchema = z.enum(["TOP", "SECONDARY"]);

export const offerCreateSchema = z.object({
  placement: offerPlacementSchema.optional().default("TOP"),
  text: z.string().min(1).max(8000),
  href: z
    .string()
    .max(2000)
    .optional()
    .refine((s) => s === undefined || s === "" || s.startsWith("/") || s.startsWith("http://") || s.startsWith("https://"), {
      message: "Use a full URL or a path starting with /",
    }),
  enabled: z.boolean().optional().default(true),
  sortOrder: z.number().int().optional().default(0),
});

export const offerUpdateSchema = offerCreateSchema.partial();

export const legalPageUpsertSchema = z.object({
  slug: z.enum(["privacy-policy", "shipping-policy", "terms-and-service"]),
  title: z.string().min(1).max(200),
  content: z.string().min(1).max(200_000),
});
