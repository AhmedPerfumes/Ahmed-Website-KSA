import { detectBlogLanguage } from "@/utlis/blogLanguage";
import { headers } from "next/headers";

// Server-side loader for the menu/config data (productCategoriesTemp).
// Called from the root locale layout so the data is fetched on the server and
// the menu links are part of the HTML sent to crawlers.
export async function getMenuData() {
  try {
    // Same origin header the other server-side API calls send (blog pages)
    const h = headers();
    const host = h.get("host") || "";
    const proto = h.get("x-forwarded-proto") || "https";
    const origin = host ? `${proto}://${host}` : process.env.NEXT_PUBLIC_DEFAULT_ORIGIN;

    const url = `${process.env.NEXT_PUBLIC_API_URL}api/productCategoriesTemp`;
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...(origin ? { origin } : {}) },
      body: JSON.stringify({}),
      next: { revalidate: 300, tags: ["menu"] },
    });
    if (!res.ok) {
      console.error(`getMenuData: ${url} responded ${res.status}`);
      return null;
    }
    const data = await res.json();
    if (!data || !Array.isArray(data.productCategories) || data.productCategories.length === 0) {
      console.error("getMenuData: response has no productCategories");
      return null;
    }
    return data;
  } catch (e) {
    console.error("getMenuData failed:", e);
    return null;
  }
}

// All blog posts written in the given locale (the API cannot filter by language).
export async function getBlogsForLocale(locale) {
  try {
    // The API expects an origin header (browsers add it automatically; the server must send it)
    const h = headers();
    const host = h.get("host") || "";
    const proto = h.get("x-forwarded-proto") || "https";
    const origin = host ? `${proto}://${host}` : process.env.NEXT_PUBLIC_DEFAULT_ORIGIN;

    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}api/blogs`, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...(origin ? { origin } : {}) },
      body: JSON.stringify({ page: 1, limit: 1000 }),
      next: { revalidate: 3600, tags: ["blogs"] },
    });
    if (!res.ok) {
      console.error(`getBlogsForLocale: responded ${res.status}`);
      return [];
    }
    const json = await res.json();
    const list = Array.isArray(json?.data) ? json.data : [];
    if (list.length === 0) console.error("getBlogsForLocale: API returned no posts", JSON.stringify(json).slice(0, 300));
    return list.filter((b) => (detectBlogLanguage(b) || locale) === locale);
  } catch (e) {
    console.error("getBlogsForLocale failed:", e);
    return [];
  }
}

