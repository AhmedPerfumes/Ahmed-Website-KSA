import Blog1 from "@/components/blogs/Blog1";
import Footer14 from "@/components/footers/Footer14";
import React from "react";
import { buildPageMetadata } from "@/utlis/seoHelper";
import { getBlogsForLocale } from "@/lib/serverData";

const PAGE_SIZE = 12;

function parsePage(searchParams) {
  const n = parseInt(searchParams?.page, 10);
  return Number.isFinite(n) && n > 0 ? n : 1;
}

export async function generateMetadata({ params, searchParams }) {
  const resolvedParams = await params;
  const resolvedSearch = await searchParams;
  const locale = resolvedParams?.locale || "en";
  const isAr = locale === "ar";
  const page = parsePage(resolvedSearch);

  const title = isAr
    ? "المدونة ومقالات العطور | عطور أحمد المغربي"
    : "Fragrance Blog & Articles | Ahmed Al Maghribi Perfumes";
  const description = isAr
    ? "اكتشف أسرار العطور العربية، العود، البخور، ونصائح اختيار العطر المثالي من خبراء أحمد المغربي."
    : "Discover fragrance guides, the art of Arabic perfumery, oud insights, and perfume styling tips from Ahmed Al Maghribi.";

  const meta = buildPageMetadata({ locale, path: "blog", title, description });
  if (page > 1) {
    // each page of the listing is its own canonical URL
    const baseUrl = process.env.NEXT_PUBLIC_DEFAULT_ORIGIN || "https://ksa.ahmedalmaghribi.com";
    const url = `${baseUrl}/${locale}/blog?page=${page}`;
    meta.alternates = { ...meta.alternates, canonical: url };
    meta.openGraph = { ...meta.openGraph, url };
  }
  return meta;
}

export default async function BlogPage1({ params, searchParams }) {
  const resolvedParams = await params;
  const resolvedSearch = await searchParams;
  const locale = resolvedParams?.locale || "en";

  const all = await getBlogsForLocale(locale);
  const totalPages = Math.max(1, Math.ceil(all.length / PAGE_SIZE));
  const page = Math.min(parsePage(resolvedSearch), totalPages);
  const blogs = all.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <>
      <main className="page-wrapper">
        <Blog1 blogs={blogs} locale={locale} page={page} totalPages={totalPages} />
      </main>
      <Footer14 />
    </>
  );
}
