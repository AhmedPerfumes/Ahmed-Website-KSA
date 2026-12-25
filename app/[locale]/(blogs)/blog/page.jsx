import Blog1 from "@/components/blogs/Blog1";

import Footer14 from "@/components/footers/Footer14";

import React from "react";

import { buildPageMetadata } from "@/utlis/seoHelper";

<<<<<<< HEAD
export async function generateMetadata({ params }) {
  const resolvedParams = await params;
  const locale = resolvedParams?.locale || "en";
  const isAr = locale === "ar";

  const title = isAr
    ? "المدونة ومقالات العطور | عطور أحمد المغربي"
    : "Fragrance Blog & Articles | Ahmed Al Maghribi Perfumes";
  const description = isAr
    ? "اكتشف أسرار العطور العربية، العود، البخور، ونصائح اختيار العطر المثالي من خبراء أحمد المغربي."
    : "Discover fragrance guides, the art of Arabic perfumery, oud insights, and perfume styling tips from Ahmed Al Maghribi.";

  return buildPageMetadata({
    locale,
    path: "blog",
    title,
    description,
  });
}
=======
// export const metadata = {
//   title: "Buy Best Perfumes Online | Ahmed Al Maghribi Perfumes",
//   description: "Buy Best Perfumes Online Ahmed Al Maghribi Perfumes.",
//   icons: {
//       icon: "/assets/images/ahmed-favicon.png",
//   },
// };

export async function generateMetadata({ params }) {
  const { locale } = params;

  const baseUrl = process.env.NEXT_PUBLIC_DEFAULT_ORIGIN || "https://ksa.ahmedalmaghribi.com";

  const canonicalUrl = `${baseUrl}/${locale}/blog`;

  return {
    metadataBase: new URL(baseUrl),

    title: "Blogs | Buy Best Perfumes Online | Ahmed Al Maghribi Perfumes",

    description:
      "Buy Best Perfumes Online Ahmed Al Maghribi Perfumes.",

    icons: {
      icon: "/assets/images/ahmed-favicon.png",
    },

    alternates: {
      canonical: canonicalUrl,

      languages: {
        en: `${baseUrl}/en/blog`,
        ar: `${baseUrl}/ar/blog`,
        "x-default": `${baseUrl}/en/blog`,
      },
    },
  };
}

>>>>>>> saad
export default function BlogPage1() {
  return (
    <>
      <main className="page-wrapper">
        <Blog1 />
      </main>
      <Footer14 />
    </>
  );
}
