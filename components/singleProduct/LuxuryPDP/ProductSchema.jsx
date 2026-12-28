import he from "he";
/**
 * ProductSchema — JSON-LD Structured Data
 *
 * Injects Product schema for Google rich results.
 * Server-rendered by default (no "use client" directive).
 *
 * Schema includes:
 *   - Product (name, image, description, sku, brand)
 *   - Offer (price, currency, availability, shipping)
 *   - AggregateRating (if reviews exist)
 *
 * API fields:
 *   product_name, product_id, price, discount,
 *   images, product_qty, description, average_rating, review_count
 */

const API_URL = process.env.NEXT_PUBLIC_API_URL || "";

const getEffectivePrice = (product) => {
  const now = new Date();
  const d = product?.discount;
  if (d && new Date(d.start_date) <= now && new Date(d.end_date) >= now) {
    if (d.discount_type === "percent") {
      return (product.price - (product.price * d.value) / 100).toFixed(2);
    }
    if (d.discount_type === "amount" && d.final_price) {
      return parseFloat(d.final_price).toFixed(2);
    }
  }
  return parseFloat(product?.price || 0).toFixed(2);
};

const parseImages = (raw) => {
  if (!raw) return [];
  try {
    const list = typeof raw === "string" ? JSON.parse(raw) : raw;
    return Array.isArray(list) ? list.filter(Boolean) : [];
  } catch {
    return [];
  }
};

const isActiveDiscount = (d) => {
  if (!d) return false;
  const now = new Date();
  const start = new Date(d.start_date);
  const end = new Date(d.end_date);
  return !isNaN(start) && !isNaN(end) && start <= now && end >= now;
};

const ProductSchema = ({ product, canonicalUrl, reviews: reviewsProp = [], locale = "en" }) => {
  // Only output the schema when the product has the data Google requires
  if (!product?.product_id) return null;
  const isAr = locale === "ar";
  // Arabic name when locale is ar (falls back to the English name if missing)
  const rawName = (isAr && String(product.product_name_ar || "").trim()) || product.product_name;
  const productName = he.decode(String(rawName || "")).trim();
  if (!productName) return null;

  const imageUrls = parseImages(product.images).map((img) => `${API_URL}storage/${img}`);

  const effectivePrice = getEffectivePrice(product);
  // An Offer without a valid price is invalid structured data
  if (!(parseFloat(effectivePrice) > 0)) return null;
  const inStock = Number(product.product_qty) > 0;

  // Only reviews with a valid 1-5 rating are used
  const reviews = (Array.isArray(reviewsProp) ? reviewsProp : []).filter((r) => {
    const s = Number(r?.star);
    return s >= 1 && s <= 5;
  });

  const avgRating = reviews.length > 0
    ? (reviews.reduce((a, r) => a + (r.star || 0), 0) / reviews.length).toFixed(1)
    : product?.average_rating || null;

  const schema = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: productName,
    ...(imageUrls.length > 0 ? { image: imageUrls } : {}),
    description:
      (
        ((isAr && String(product.description_ar || "").trim()) || product.description || "")
      ).replace(/<\/?[^>]+(>|$)/g, "").trim() ||
      (isAr
        ? `${productName} — عطر فاخر من أحمد المغربي للعطور.`
        : `${productName} — A luxury fragrance by Ahmed Al Maghribi Perfumes.`),
    sku: String(product.sku || product.product_id),
    brand: {
      "@type": "Brand",
      name: "Ahmed Al Maghribi Perfumes",
    },
    offers: {
      "@type": "Offer",
      url: canonicalUrl || "",
      priceCurrency: "SAR",
      price: effectivePrice,
      // only while a discount is actually active
      priceValidUntil: isActiveDiscount(product?.discount)
        ? new Date(product.discount.end_date).toISOString().split("T")[0]
        : undefined,
      availability: inStock
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
      seller: {
        "@type": "Organization",
        name: "Ahmed Al Maghribi Perfumes",
      },
    },
    ...(avgRating && reviews.length > 0
      ? {
        aggregateRating: {
          "@type": "AggregateRating",
          ratingValue: avgRating,
          reviewCount: String(reviews.length),
          bestRating: "5",
          worstRating: "1",
        },
      }
      : {}),
    ...(reviews.length > 0
      ? {
        review: reviews.slice(0, 5).map((r) => ({
          "@type": "Review",
          reviewRating: {
            "@type": "Rating",
            ratingValue: String(r.star),
            bestRating: "5",
          },
          author: {
            "@type": "Person",
            name: r.customer_name || "Verified Buyer",
          },
          ...(r.comment ? { reviewBody: r.comment } : {}),
          datePublished: r.created_at?.split("T")[0] || undefined,
        })),
      }
      : {}),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
};

export default ProductSchema;
