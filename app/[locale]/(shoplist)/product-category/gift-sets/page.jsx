import Footer14 from "@/components/footers/Footer14";
import JsonLd from "@/components/common/JsonLd";
import { buildBreadcrumbSchema, buildFaqSchema, SITE_URL } from "@/utlis/schemaHelpers";
import PremiumProductGrid from "@/components/shoplist/premium/PremiumProductGrid";
import React from "react";
import QuickView from "@/components/modals/QuickView";
import CollapsibleDescription from "@/components/shoplist/CollapsibleDescription";
import { headers } from 'next/headers';
import { buildPageMetadata } from "@/utlis/seoHelper";

export async function generateMetadata({ params }) {
  const resolvedParams = await params;
  const locale = resolvedParams?.locale || "en";
  const isAr = locale === "ar";

  const title = isAr
    ? "أطقم هدايا عطور وبخور فاخرة في السعودية | أحمد المغربي"
    : "Perfume Gift Sets KSA | Fragrance Gifts for Every Occasion";
  const description = isAr
    ? "اكتشف مجموعات عطور الهدايا الفاخرة في السعودية بتوليفات راقية من العود والمسك والنفحات الشرقية والزهرية، مثالية للهدايا والمناسبات الخاصة."
    : "Discover luxury perfume gift sets in KSA featuring premium oud, musk, floral, and oriental fragrances. Perfect for gifting, celebrations, and special occasions.";

  return buildPageMetadata({
    locale,
    path: "product-category/gift-sets",
    title,
    description,
  });
}

function getRequestOrigin() {
  const headersList = headers();
  const host = headersList.get('host') || process.env.NEXT_PUBLIC_DEFAULT_ORIGIN;
  const protocol = headersList.get('x-forwarded-proto') || 'https';
  return `${protocol}://${host}`;
}

async function getCategorySubCategory(categoryName) {
  const origin = getRequestOrigin();
  const slug = categoryName.toLowerCase();
  const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}api/products`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'origin': origin },
    body: JSON.stringify({ category: categoryName.split("-").join(" ").toUpperCase() }),
    next: { tags: ["categories", `category-${slug}`], revalidate: 604800 },
  });
  if (!response.ok) throw new Error('Network response was not ok');
  return response.json();
}

const GiftSetsPage = async ({ params }) => {
  const { locale } = params;
  const category = 'gift-sets';

  const categoryLabel = "Gift Sets";
  const categoryLabelAr = "مجموعات الهدايا";

  try {
    const data = await getCategorySubCategory(category);
    const activeDescription = locale === 'ar' ? data.description_ar : data.description;

    return data && (
      <>
        <JsonLd
          data={[
            buildBreadcrumbSchema([
              { name: locale === "ar" ? "الرئيسية" : "Home", url: `${SITE_URL()}/${locale}` },
              { name: locale === "ar" ? "المتجر" : "Shop", url: `${SITE_URL()}/${locale}/shop` },
              { name: locale === "ar" ? categoryLabelAr : categoryLabel },
            ]),
            buildFaqSchema(activeDescription, data.faqs),
          ]}
        />
        <QuickView />
        <main>
          <PremiumProductGrid
            subCategories={data.productSubCategories || null}
            products={data.products || null}
            categoryLabel={categoryLabel}
            categoryLabelAr={categoryLabelAr}
            breadcrumbItems={[
              { label: "Shop", labelAr: "المتجر", href: `/${locale}/shop` },
              { label: categoryLabel, labelAr: categoryLabelAr },
            ]}
          />
          <CollapsibleDescription description={activeDescription} locale={locale} />
        </main>
        <Footer14 />
      </>
    );
  } catch (error) {
    console.error(error);
    return (
      <>
        <main className="page-wrapper">
          <h1 style={{ textAlign: "center", padding: "4rem 1rem", fontSize: "1.2rem" }}>Gift Sets</h1>
          <p style={{ textAlign: "center", color: "#888" }}>No products found. Please try again later.</p>
        </main>
        <Footer14 />
      </>
    );
  }
};

export default GiftSetsPage;
