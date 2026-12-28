// Helpers that build schema.org JSON-LD objects (all pure functions, server friendly).

export const SITE_URL = () =>
  process.env.NEXT_PUBLIC_DEFAULT_ORIGIN || "https://ksa.ahmedalmaghribi.com";

export const CATEGORY_LABELS_AR = {
  perfumes: "العطور",
  "gift-sets": "مجموعات الهدايا",
  dakhoon: "الدخون",
  gel: "الجل",
  "hair-mist": "عطر الشعر",
  "concentrated-parfum": "العطر المركز",
  "online-exclusive": "حصري على الإنترنت",
};

export const SUBCATEGORY_LABELS_AR = {
  "oriental-fragrance": "عطور شرقية",
  "occidental-fragrance": "عطور غربية",
  "dehn-al-oud": "دهن العود",
  "concentrated-oil": "زيت مركز",
  bakhoor: "بخور",
  "oud-maattar": "عود معطر",
  "air-freshener": "ملطف جو",
  "body-gel": "جل الجسم",
};

export const slugToLabel = (slug = "") =>
  String(slug)
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");

const stripTags = (html = "") =>
  String(html)
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\s+/g, " ")
    .trim();

/**
 * BreadcrumbList. items = [{ name, url? }]. The last item may omit url.
 * Items without a name are dropped.
 */
export function buildBreadcrumbSchema(items = []) {
  const list = items.filter((i) => i && i.name);
  if (list.length < 2) return null;
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: list.map((it, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: it.name,
      ...(it.url ? { item: it.url } : {}),
    })),
  };
}

/**
 * FAQPage from the page's own description HTML. Google requires FAQ markup to
 * match visible content, so only question/answer pairs that exist in the
 * description are used: a heading (h2-h6) or bold paragraph that ends with
 * "?" / "؟", followed by the content up to the next heading.
 * Also accepts an explicit `faqs` array ([{question, answer}]) when the API sends one.
 */
export function buildFaqSchema(html, faqs) {
  let pairs = [];

  if (Array.isArray(faqs)) {
    pairs = faqs
      .map((f) => ({
        q: stripTags(f?.question || f?.q || f?.title || ""),
        a: stripTags(f?.answer || f?.a || f?.content || ""),
      }))
      .filter((p) => p.q && p.a);
  }

  if (pairs.length === 0 && html) {
    const headingRe = /<(h[2-6])[^>]*>([\s\S]*?)<\/\1>|<(p|div)[^>]*>\s*<(strong|b)>([\s\S]*?)<\/\4>\s*<\/\3>/gi;
    const marks = [];
    let m;
    while ((m = headingRe.exec(html)) !== null) {
      marks.push({
        text: stripTags(m[2] ?? m[5] ?? ""),
        start: m.index,
        end: m.index + m[0].length,
      });
    }
    marks.forEach((mk, i) => {
      if (!/[?؟][\s:.]*$/.test(mk.text)) return;
      const next = marks[i + 1];
      const answer = stripTags(html.slice(mk.end, next ? next.start : undefined));
      if (answer) pairs.push({ q: mk.text, a: answer });
    });
  }

  if (pairs.length === 0) return null;
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: pairs.map((p) => ({
      "@type": "Question",
      name: p.q,
      acceptedAnswer: { "@type": "Answer", text: p.a },
    })),
  };
}

/** BlogPosting for a blog details page. */
export function buildBlogPostingSchema({ blog, url, locale = "en", apiUrl = process.env.NEXT_PUBLIC_API_URL || "" }) {
  if (!blog) return null;
  const headline = stripTags(blog.title || blog.name || "");
  if (!headline) return null;
  const base = SITE_URL();
  const image = blog.image ? `${apiUrl}storage/${blog.image}` : `${base}/assets/images/about/ahmed-logo.png`;
  const published = blog.post_date || blog.created_at;
  const toIso = (d) => {
    const t = d ? new Date(d) : null;
    return t && !isNaN(t) ? t.toISOString() : undefined;
  };
  const description = stripTags(blog.description || blog.content || "").slice(0, 300);

  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    headline: headline.slice(0, 110),
    ...(description ? { description } : {}),
    image: [image],
    datePublished: toIso(published),
    dateModified: toIso(blog.updated_at) || toIso(published),
    inLanguage: locale === "ar" ? "ar-SA" : "en",
    ...(blog.category_name ? { articleSection: blog.category_name } : {}),
    author: { "@type": "Organization", name: "Ahmed Al Maghribi Perfumes", url: base },
    publisher: {
      "@type": "Organization",
      name: "Ahmed Al Maghribi Perfumes",
      logo: { "@type": "ImageObject", url: `${base}/assets/images/logo/Logo%20for%20website%20desktop.png` },
    },
  };
}

/** One schema.org Store per branch (data from the store-locator API). */
export function buildStoreSchemas(stores = [], locale = "en") {
  const base = SITE_URL();
  const brand = "Ahmed Al Maghribi Perfumes";
  const out = [];
  stores.forEach((s) => {
    const code = s?.storeCode || s?.locationName;
    if (!code) return;
    const title = (s.title || "").trim();
    const generic = !title || title.toLowerCase() === brand.toLowerCase() || title.toLowerCase() === String(code).toLowerCase();
    const name = generic ? `${brand} - ${code}` : `${brand} - ${title}`;

    const lat = Number(s.latlng?.latitude);
    const lng = Number(s.latlng?.longitude);
    const addr = s.storefrontAddress || s.address || {};
    const country = (s.countryCode || addr.regionCode || "").toUpperCase();
    const lines = Array.isArray(addr.addressLines) ? addr.addressLines.join(", ") : undefined;
    const address = {
      "@type": "PostalAddress",
      ...(lines ? { streetAddress: lines } : {}),
      ...(addr.locality ? { addressLocality: addr.locality } : {}),
      ...(addr.administrativeArea ? { addressRegion: addr.administrativeArea } : {}),
      ...(addr.postalCode ? { postalCode: addr.postalCode } : {}),
      ...(country ? { addressCountry: country } : {}),
    };

    const rating = Number(s.averageRating);
    const reviews = Number(s.totalReviewCount);

    out.push({
      "@context": "https://schema.org",
      "@type": "Store",
      "@id": `${base}/${locale}/store-locator#${encodeURIComponent(code)}`,
      name,
      url: `${base}/${locale}/store-locator`,
      brand: { "@type": "Brand", name: brand },
      ...(s.googlePublishedTelephone ? { telephone: s.googlePublishedTelephone } : {}),
      ...(Object.keys(address).length > 1 ? { address } : {}),
      ...(isFinite(lat) && isFinite(lng) && (lat || lng)
        ? { geo: { "@type": "GeoCoordinates", latitude: lat, longitude: lng } }
        : {}),
      ...(s.mapsUri ? { hasMap: s.mapsUri } : {}),
      ...(rating > 0 && reviews > 0
        ? {
            aggregateRating: {
              "@type": "AggregateRating",
              ratingValue: rating.toFixed(1),
              reviewCount: String(reviews),
              bestRating: "5",
              worstRating: "1",
            },
          }
        : {}),
    });
  });
  return out;
}
