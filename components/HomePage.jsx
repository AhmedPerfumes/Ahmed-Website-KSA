"use client";

// import HeroBanner from "@/components/homepage/HeroBanner"; // ← restore to revert
import VideoHeroBanner from "@/components/homepage/VideoHeroBanner";
import dynamic from "next/dynamic";
import { useLocale, useTranslations } from "next-intl";

/* ── Below-fold sections: code-split so their JS chunks don't ship in the
   initial bundle. Loaded on demand but mounted immediately so the footer
   never floats above content regardless of whether HeroBanner is on or off. ── */

// const BestSellers = dynamic(() => import("@/components/homepage/BestSellers"), { ssr: false });
// const CollectionShowcase = dynamic(() => import("@/components/homepage/CollectionShowcase"), { ssr: false });
// const OffersBanner = dynamic(() => import("@/components/homepage/OffersBanner"), { ssr: false });
const SpecialOffers = dynamic(() => import("@/components/homepage/SpecialOffers"), { ssr: false });
const BuyXGetY = dynamic(() => import("@/components/homepage/BuyXGetY"), { ssr: false });
const NewArrivals = dynamic(() => import("@/components/homepage/NewArrivals"), { ssr: false });
const OnlineExclusiveBanner = dynamic(() => import("@/components/homepage/OnlineExclusiveBanner"), { ssr: false });
const OnlineExclusive = dynamic(() => import("@/components/homepage/OnlineExclusive"), { ssr: false });
const GiftBanner = dynamic(() => import("@/components/homepage/GiftBanner"), { ssr: false });
const GiftSets = dynamic(() => import("@/components/homepage/GiftSets"), { ssr: false });
const DakhoonBanner = dynamic(
    () => import("@/components/homepage/DakhoonBanner").then((m) => ({ default: m.DakhoonBanner })),
    { ssr: false }
);
const DakhoonSection = dynamic(() => import("@/components/homepage/DakhoonSection"), { ssr: false });
const CareEssentials = dynamic(() => import("@/components/homepage/CareEssentials"), { ssr: false });
const SmallBanner = dynamic(() => import("@/components/homepage/SmallBanner"), { ssr: false });

import BestSellers from "@/components/homepage/BestSellers";

/**
 * HomePage — Ahmed Al Maghribi Perfumes (KSA)
 *
 * HeroBanner can be toggled on/off freely by commenting/uncommenting it.
 * When ON  → hero fills the viewport; sections load below it (no layout shift).
 * When OFF → sections render immediately; footer always stays below content.
 *
 * Code-splitting: all below-fold components use dynamic() so their JS chunks
 * are NOT included in the initial bundle — they download only when mounted.
 * Each section manages its own loading skeleton internally.
 */
const HomePage = ({ initialSliders = [], initialMobileSliders = [] }) => {
    // Oud & Roses Auric hero — separate EN/AR cuts; "full" = 16:9 desktop, "reel" = 9:16 mobile
    const lang = useLocale() === "ar" ? "ar" : "en";
    const t      = useTranslations();
    const auric = "/assets/videos/auric";
    return (
        <div id="main">
            {/* ── Video Hero Banner — desktop + mobile ── */}
            <VideoHeroBanner
                desktopMp4Src={`${auric}/auric-full-${lang}.mp4`}
                desktopPoster={`${auric}/auric-full-${lang}-poster.jpg`}
                mobileMp4Src={`${auric}/auric-reel-${lang}.mp4`}
                mobilePoster={`${auric}/auric-reel-${lang}-poster.jpg`}
                mediaHref="/shop/perfumes/oriental-fragrance/oud-roses-auric"
                mediaLabel="Oud & Roses Auric"
            />
            {/* Previous hero:
                desktopMp4Src="/assets/videos/banner-video.mp4"  desktopPoster="/assets/videos/banner-poster.jpg"
                mobileMp4Src="/assets/videos/banner-video-mobile.mp4"  mobilePoster="/assets/videos/banner-poster-mobile.jpg" */}
            {/* To revert: comment VideoHeroBanner above, uncomment below:
            <HeroBanner initialSliders={initialSliders} initialMobileSliders={initialMobileSliders} /> */}

            <BestSellers />
            {/* <CollectionShowcase /> */}
            {/* <OffersBanner /> */}
            <SpecialOffers />
            <BuyXGetY />
            <NewArrivals />
            <OnlineExclusiveBanner />
            <OnlineExclusive />
            <GiftBanner />
            <GiftSets />
            <DakhoonBanner />
            <DakhoonSection />
            <CareEssentials />
            <SmallBanner />
        </div>
    );
};

export default HomePage;
