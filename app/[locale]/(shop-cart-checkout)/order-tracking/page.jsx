import Footer14 from "@/components/footers/Footer14";
import OrderTrack from "@/components/shopCartandCheckout/OrderTrack";

import React from "react";
import { buildStaticPageMetadata } from "@/utlis/seoHelper";

// export const metadata = {
//   title: "Buy Best Perfumes Online | Ahmed Al Maghribi Perfumes",
//   description: "Buy Best Perfumes Online Ahmed Al Maghribi Perfumes.",
//   icons: {
//       icon: "/assets/images/ahmed-favicon.png",
//   },
// };

export async function generateMetadata({ params }) {
  const resolvedParams = await params;
  const locale = resolvedParams?.locale || "en";
  const isAr = locale === "ar";

  const defaultTitle = isAr ? "تتبع الطلب | عطور أحمد المغربي" : "Track Order | Ahmed Al Maghribi Perfumes";
  const defaultDesc = isAr
    ? "تتبع حالة طلبك من عطور أحمد المغربي داخل المملكة العربية السعودية."
    : "Track the status of your Ahmed Al Maghribi order in Saudi Arabia.";

  return await buildStaticPageMetadata({
    pageKey: "order-tracking",
    locale,
    path: "order-tracking",
    defaultTitle,
    defaultDesc,
  });
}

export default function () {
  return (
    <>
      <main className="page-wrapper">
        <div className="mb-4 pb-4"></div>
        <OrderTrack />
      </main>
      <Footer14 />
    </>
  );
}
