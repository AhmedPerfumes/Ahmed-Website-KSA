import Footer14 from "@/components/footers/Footer14";
import JsonLd from "@/components/common/JsonLd";
import { buildBreadcrumbSchema, buildFaqSchema, SITE_URL } from "@/utlis/schemaHelpers";
import PremiumProductGrid from "@/components/shoplist/premium/PremiumProductGrid";
import React from "react";
import QuickView from "@/components/modals/QuickView";
import CollapsibleDescription from "@/components/shoplist/CollapsibleDescription";
import { headers } from 'next/headers';
import { notFound } from "next/navigation";

// export const metadata = {
//   title: "Perfumes | Buy Best Perfumes Online | Ahmed Perfume",
//   description: "Buy Best Perfumes Online Ahmed Perfume",
//   icons: {
//     icon: "https://www.ahmedalmaghribi.com/wp-content/uploads/2021/08/Ahmed-Logo-e1631552829722-100x100.png",
//   },
// };

function getRequestOrigin() {
  const defaultOrigin = process.env.NEXT_PUBLIC_DEFAULT_ORIGIN || "https://ksa.ahmedalmaghribi.com";
  try {
    const headersList = headers();
    const host = headersList.get('host') || '';
    if (!host || host.includes('localhost') || host.includes('127.0.0.1')) {
      return defaultOrigin;
    }
    const protocol = headersList.get('x-forwarded-proto') || 'https';
    return `${protocol}://${host}`;
  } catch {
    return defaultOrigin;
  }
}

async function getCategorySubCategory(categoryName) {
  // console.log(`${process.env.NEXT_PUBLIC_API_URL}api/products`, { 
  //   method: 'POST',
  //   headers: {
  //     'Content-Type': 'application/json',
  //   },
  //   body: JSON.stringify({
  //     category: categoryName.split("-").join(" ").toUpperCase(),
  //   })
  // });
  const origin = getRequestOrigin();
  const slug = categoryName.toLowerCase();
  const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}api/products`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'origin': origin,
    },
    body: JSON.stringify({
      category: categoryName.split("-").join(" ").toUpperCase(),
    }),
    next: {
      tags: ["categories", `category-${slug}`],
      revalidate: 604800 // 7 days
    },
  });
  // Unknown category -> real 404. The Laravel API answers HTTP 500 (unhandled
  // exception) when the category doesn't exist, so any non-OK status means "not found".
  if (!response.ok) {
    notFound();
  }
  const json = await response.json();
  const hasProducts = Array.isArray(json?.products) && json.products.length > 0;
  const hasSubs = Array.isArray(json?.productSubCategories) && json.productSubCategories.length > 0;
  if (!json || (!hasProducts && !hasSubs)) {
    notFound();
  }
  return json;
}
async function getProductCategorySEO(categoryName) {
  // console.log(`${process.env.NEXT_PUBLIC_API_URL}api/products`, {
  //   method: 'POST',
  //   headers: {
  //     'Content-Type': 'application/json',
  //   },
  //   body: JSON.stringify({
  //     category: categoryName.split("-").join(" ").toUpperCase(),
  //     subCategory: subCategoryName.split("-").join(" ").toUpperCase(),
  //     product: product.split("-").join(" ").toUpperCase(),
  //   })
  // });
  const origin = getRequestOrigin();
  const response = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL}api/productCategorySEO`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        'origin': origin,
      },
      body: JSON.stringify({
        category: categoryName.split("-").join(" ").toUpperCase(),
        // subCategory: subCategoryName.split("-").join(" ").toUpperCase(),
        // product: product.split("-").join(" ").toUpperCase(),
      }),
      next: {
        tags: ["categorySEO"],
        revalidate: 604800 // 7 days
      },
    }
  );

  if (!response.ok) {
    const errorMessage = await response.text(); // Get the error message from the server
    console.error("SEO API Error:", errorMessage);
    throw new Error(`SEO API Error: ${errorMessage}`);
  }
  return response.json();
}

export async function generateMetadata({ params }) {
  const resolvedParams = await params;
  const category = resolvedParams?.category;
  const locale = resolvedParams?.locale || "en";

  const baseUrl = process.env.NEXT_PUBLIC_DEFAULT_ORIGIN || "https://ksa.ahmedalmaghribi.com";

  const canonicalUrl = `${baseUrl}/${locale}/product-category/${category}`;

  // Real HTTP 404 for unknown categories (outside try/catch; notFound() throws)
  await getCategorySubCategory(category).catch((e) => {
    if (e?.digest === "NEXT_NOT_FOUND") throw e;
  });

  try {
    const data = await getProductCategorySEO(category);
    const meta = typeof data?.meta_value === "string" ? (JSON.parse(data.meta_value)[0] || {}) : (Array.isArray(data?.meta_value) ? (data.meta_value[0] || {}) : (data?.meta_value || {}));

    // Select Arabic SEO fields only if locale is ar and values exist
    const seoTitle =
      locale === "ar" && meta.seo_title_ar
        ? meta.seo_title_ar
        : meta.seo_title;

    const seoDescription =
      locale === "ar" && meta.seo_description_ar
        ? meta.seo_description_ar
        : meta.seo_description;

    const fullTitle = seoTitle ? `${seoTitle}` : "Buy Best Perfumes Online | Ahmed Al Maghribi Perfumes";
    const cleanDesc = seoDescription ? seoDescription.replace(/<\/?[^>]+(>|$)/g, "").trim() : "Buy Best Perfumes Online Ahmed Al Maghribi Perfumes.";

    const apiUrl = process.env.NEXT_PUBLIC_API_URL || "https://ksaadmin.ahmedalmaghribi.com/";
    const normalizedApiUrl = apiUrl.endsWith("/") ? apiUrl : `${apiUrl}/`;
    const ogImage = meta.seo_image
      ? `${normalizedApiUrl}storage/${meta.seo_image}`
      : `${baseUrl}/assets/images/about/ahmed-logo.png`;

    return {
      metadataBase: new URL(baseUrl),
      title: fullTitle,
      description: cleanDesc,
      icons: {
        icon: "/assets/images/ahmed-favicon.png",
        shortcut: "/assets/images/ahmed-favicon.png",
        apple: "/assets/images/ahmed-favicon.png",
      },
      alternates: {
        canonical: canonicalUrl,
        languages: {
          "ar-SA": `${baseUrl}/ar/product-category/${category}`,
          en: `${baseUrl}/en/product-category/${category}`,
          "x-default": `${baseUrl}/ar/product-category/${category}`,
        },
      },
      openGraph: {
        type: "website",
        locale: locale === "ar" ? "ar_SA" : "en_US",
        url: canonicalUrl,
        siteName: "Ahmed Al Maghribi Perfumes",
        title: fullTitle,
        description: cleanDesc,
        images: [
          {
            url: ogImage,
            width: ogImage.includes("ahmed-logo") ? 500 : 1200,
            height: ogImage.includes("ahmed-logo") ? 500 : 630,
            type: ogImage.endsWith(".png") ? "image/png" : "image/jpeg",
            alt: fullTitle,
          },
        ],
      },
      twitter: {
        card: "summary_large_image",
        title: fullTitle,
        description: cleanDesc,
        images: [ogImage],
      },
    };
  } catch (error) {
    console.error("Error generating metadata:", error);
    return {
      title: "Buy Best Perfumes Online | Ahmed Al Maghribi Perfumes",
      description: "Buy Best Perfumes Online Ahmed Al Maghribi Perfumes."
    };
  }
}
const ShopPage8 = async ({ params }) => {
  const { category, locale } = params;

  const arabicLabels = {
    perfumes: "العطور",
    "gift-sets": "مجموعات الهدايا",
    dakhoon: "الدخون",
    gel: "جل الجسم",
    "hair-mist": "عطر الشعر",
    "concentrated-parfum": "العطر المركز",
    "online-exclusive": "حصري على الإنترنت",
  };

  const categoryLabel = category
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");

  const categoryLabelAr = arabicLabels[category] || categoryLabel;

  let data;
  try {
    data = await getCategorySubCategory(category);
  } catch (error) {
    if (error?.digest === "NEXT_NOT_FOUND") throw error;
    console.error(error);
    return (
      <>
        <main className="page-wrapper">
          <h1 style={{ textAlign: "center", padding: "4rem 1rem", fontSize: "1.2rem" }}>
            {categoryLabel}
          </h1>
          <p style={{ textAlign: "center", color: "#888" }}>
            No products found. Please try again later.
          </p>
        </main>
        <Footer14 />
      </>
    );
  }

  try {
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
          <h1 style={{ textAlign: "center", padding: "4rem 1rem", fontSize: "1.2rem" }}>
            {categoryLabel}
          </h1>
          <p style={{ textAlign: "center", color: "#888" }}>
            No products found. Please try again later.
          </p>
        </main>
        <Footer14 />
      </>
    );
  }
};

export default ShopPage8;
