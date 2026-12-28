import Svgs from "@/components/common/Svgs";
// style.scss is the only critical CSS — kept synchronous (above-fold styles)
// react-tooltip, swiper, tippy, rc-slider are loaded asynchronously in DeferredCSS
import "../../public/assets/sass/style.scss";
import LoginFormPopup from "@/components/common/LoginFormPopup";
import Script from "next/script";
import ScrollTop from "@/components/common/ScrollTop";
import SmoothScroll from "@/components/common/SmoothScroll";
import Context from "@/context/Context";
import { MenuProvider } from "@/context/MenuContext";
import { UserProvider } from "@/context/UserContext";
import CartDrawer from "@/components/shopCartandCheckout/CartDrawer";
// CartToast replaced: the cart drawer now opens on add-to-cart (see CartDrawer.jsx)
import SiteMap from "@/components/modals/SiteMap";
import NewsLetter from "@/components/modals/NewsLetter";
import MobileHeader from "@/components/headers/MobileHeader";
import Header14 from "@/components/headers/Header14";
import SizeGuide from "@/components/modals/SizeGuide";
import Delivery from "@/components/modals/Delivery";
import CustomerLogin from "@/components/asides/CustomerLogin";
import ProductDescription from "@/components/asides/ProductDescription";
import ProductAdditionalInformation from "@/components/asides/ProductAdditionalInformation";
import ProductReviews from "@/components/asides/ProductReviews";
import MobileFooter1 from "@/components/footers/MobileFooter1";
import localFont from "next/font/local";
import { DM_Sans, Playfair_Display, Inter, Cormorant_Garamond, Bodoni_Moda, Jost } from "next/font/google";
import { NextIntlClientProvider } from "next-intl";
import { getMessages } from "next-intl/server";
import { notFound } from "next/navigation";
import { routing } from "@/i18n/routing";
import { FacebookPixelEvents } from "@/components/Metapixel";
import AhmedTrackerComponent from "@/components/common/AhmedTracker";
import { ToastContainer } from 'react-toastify';
import { Toaster } from 'react-hot-toast';
import { ShopFilterProvider } from "@/context/ShopFilterContext";
import DeferredCSS from "@/components/common/DeferredCSS";
import ExitIntentPopup from "@/components/common/ExitIntentPopup";
import IntlProviderClient from "./IntlProviderClient";
import { getMenuData } from "@/lib/serverData";
const baseUrl = process.env.NEXT_PUBLIC_DEFAULT_ORIGIN || "https://ksa.ahmedalmaghribi.com";
export async function generateMetadata({ params: { locale } }) {
    const isAr = locale === "ar";

    const defaultTitle = isAr
        ? "عطور أحمد المغربي | الموقع الرسمي في السعودية"
        : "Ahmed Al Maghribi Perfumes | Official KSA Store";

    const defaultDesc = isAr
        ? "اكتشف أرقى العطور الفاخرة من أحمد المغربي. عطور عربية أصيلة، بخور، دخون، ومجموعات هدايا فاخرة. شحن سريع في المملكة العربية السعودية."
        : "Discover luxury Arabic perfumes, oud, dakhoon & gift sets from Ahmed Al Maghribi — Saudi Arabia's premier fragrance house. Fast delivery across KSA.";

    return {
        metadataBase: new URL(baseUrl),

        title: {
            default: defaultTitle,
            //   template: isAr ? "%s | عطور أحمد المغربي" : "%s | Ahmed Al Maghribi Perfumes",
        },

        description: defaultDesc,

        keywords: isAr
            ? "عطور, عطر, بخور, دخون, هدايا, أحمد المغربي, عطور فاخرة, عطور عربية, المملكة العربية السعودية"
            : "perfumes Saudi Arabia, buy perfumes online KSA, Arabic perfumes, oud fragrance, dakhoon, gift sets, Ahmed Al Maghribi, luxury perfumes",

        robots: { index: true, follow: true, googleBot: { index: true, follow: true } },

        openGraph: {
            type: "website",
            locale: isAr ? "ar_SA" : "en_US",
            siteName: "Ahmed Al Maghribi Perfumes",
            title: defaultTitle,
            description: defaultDesc,
            images: [
                {
                    url: `${baseUrl}/assets/images/about/ahmed-logo.png`,
                    width: 500,
                    height: 500,
                    type: "image/png",
                    alt: "Ahmed Al Maghribi Perfumes — Luxury Fragrance House",
                },
            ],
        },

        twitter: {
            card: "summary_large_image",
            title: defaultTitle,
            description: defaultDesc,
            images: [`${baseUrl}/assets/images/about/ahmed-logo.png`],
        },

        icons: {
            icon: "/assets/images/ahmed-favicon.png",
            shortcut: "/assets/images/ahmed-favicon.png",
            apple: "/assets/images/ahmed-favicon.png",
        },
    };
}

// Import English display font — used for headings (Wulkan Display)
const englishFont = localFont({
    src: [
        { path: "../../public/assets/fonts/wulkan/WulkanDisplayRegular.woff2", weight: "400", style: "normal" },
        { path: "../../public/assets/fonts/wulkan/WulkanDisplayLight.woff2", weight: "300", style: "normal" },
        { path: "../../public/assets/fonts/wulkan/WulkanDisplayMedium.woff2", weight: "500", style: "normal" },
        { path: "../../public/assets/fonts/wulkan/WulkanDisplaySemiBold.woff2", weight: "600", style: "normal" },
        { path: "../../public/assets/fonts/wulkan/WulkanDisplayBold.woff2", weight: "700", style: "normal" },
        { path: "../../public/assets/fonts/wulkan/WulkanDisplayItalic.woff2", weight: "400", style: "italic" },
    ],
    display: "swap",
    adjustFontFallback: true,
    preload: true,
    variable: "--font-wulkan",
});

// Playfair Display — editorial luxury serif for major section headings.
// Same font used on AE site. Renders beautifully at all scales.
const playfairDisplay = Playfair_Display({
    subsets: ["latin"],
    weight: ["400", "500", "600", "700", "800", "900"],
    style: ["normal", "italic"],
    display: "swap",
    preload: true,
    variable: "--font-playfair",
});

// Inter — clean neutral sans-serif for prices, UI labels, descriptions.
// Designed for screen clarity at all sizes including large 2560px displays.
const inter = Inter({
    subsets: ["latin"],
    weight: ["300", "400", "500", "600", "700"],
    display: "swap",
    preload: false, // DM Sans is the primary; Inter is for specific UI elements
    variable: "--font-inter",
});

// DM Sans — body/UI font. Clean humanist sans-serif, designed for screens.
// Renders crisply on Windows at all sizes including large displays.
const dmSans = DM_Sans({
    subsets: ["latin"],
    weight: ["300", "400", "500", "600", "700"],
    style: ["normal", "italic"],
    display: "swap",
    preload: true,
    variable: "--font-dm-sans",
});

// Cormorant Garamond — luxury display serif. Primary --font-display fallback
// (replaces Rasputin until the custom file is available).
const cormorantGaramond = Cormorant_Garamond({
    subsets: ["latin"],
    weight: ["300", "400", "500", "600", "700"],
    style: ["normal", "italic"],
    display: "swap",
    preload: true,
    variable: "--font-cormorant",
});

// Jost — clean geometric sans used by the cart drawer (UI text, prices, buttons).
const jost = Jost({
    subsets: ["latin"],
    weight: ["400", "500", "600", "700"],
    display: "swap",
    preload: false,
    variable: "--font-jost",
});

// Bodoni Moda — editorial serif, second fallback for --font-display.
const bodoniModa = Bodoni_Moda({
    subsets: ["latin"],
    weight: ["400", "500", "600", "700", "800", "900"],
    style: ["normal", "italic"],
    display: "swap",
    preload: false,
    variable: "--font-bodoni",
});


// Import Brando Arabic font — multi-weight, used for the Arabic (ar) locale.
// Brando Arabic covers Arabic glyphs with a refined, premium letterform.
// Brando Sans covers Latin/UI characters within the same locale.
const arabicFont = localFont({
    src: [
        // ── Arabic glyphs (primary) ──────────────────────────────────
        { path: "../../public/assets/fonts/brando-arabic/fonnts.com-Brando_Arabic_Hairline.otf", weight: "100", style: "normal" },
        { path: "../../public/assets/fonts/brando-arabic/fonnts.com-Brando_Arabic_ExtraLight.otf", weight: "200", style: "normal" },
        { path: "../../public/assets/fonts/brando-arabic/fonnts.com-Brando_Arabic_Light.otf", weight: "300", style: "normal" },
        { path: "../../public/assets/fonts/brando-arabic/fonnts.com-Brando_Arabic_SemiBold.otf", weight: "600", style: "normal" },
        { path: "../../public/assets/fonts/brando-arabic/fonnts.com-Brando_Arabic_Bold.otf", weight: "700", style: "normal" },
        // ── Brando Sans (Latin / UI / numbers within Arabic locale) ──
        { path: "../../public/assets/fonts/brando-arabic/fonnts.com-Brando_Sans_ExtraLight.otf", weight: "200", style: "normal" },
        { path: "../../public/assets/fonts/brando-arabic/fonnts.com-Brando_Sans_ExtraLight_Italic.otf", weight: "200", style: "italic" },
        { path: "../../public/assets/fonts/brando-arabic/fonnts.com-Brando_Sans_Light.otf", weight: "300", style: "normal" },
        { path: "../../public/assets/fonts/brando-arabic/fonnts.com-Brando_Sans_Light_Italic.otf", weight: "300", style: "italic" },
        { path: "../../public/assets/fonts/brando-arabic/fonnts.com-Brando_Sans_Italic.otf", weight: "400", style: "italic" },
        { path: "../../public/assets/fonts/brando-arabic/fonnts.com-Brando_Sans_SemiBold.otf", weight: "600", style: "normal" },
        { path: "../../public/assets/fonts/brando-arabic/fonnts.com-Brando_Sans_Bold.otf", weight: "700", style: "normal" },
    ],
    display: "swap",
    adjustFontFallback: false, // OTF — skip auto fallback metrics; we handle in CSS
    preload: false,            // only preloaded for ar locale
    variable: "--font-brando",
});

// sofiaFont (Kanit-Regular.ttf) REMOVED — it was only used for locale="secondary"
// which is not a real locale. Its @font-face declaration was causing the browser
// to download Kanit-Regular.ttf (66.7 KiB) in the critical CSS chain, adding
// 1,178ms to the LCP critical path. Now using englishFont as fallback.

export default async function LocaleLayout({ children, params: { locale } }) {
    if (!routing.locales.includes(locale)) {
        notFound();
    }

    // All font CSS variables available on body.
    // --font-playfair : Playfair Display (section headings)
    // --font-wulkan   : Wulkan Display (editorial display)
    // --font-dm-sans  : DM Sans (body / UI)
    // --font-inter    : Inter (prices, labels)
    const newFontVars = `${cormorantGaramond.variable} ${bodoniModa.variable} ${jost.variable}`;
    let fontClasses = `${englishFont.variable} ${playfairDisplay.variable} ${dmSans.variable} ${inter.variable} ${newFontVars}`;
    if (locale === "ar") {
        // Brando Arabic is the primary font; keep Inter for prices/numbers.
        fontClasses = `${arabicFont.variable} ${inter.variable} ${newFontVars}`;
    }

    // Fetch translation messages
    const messages = await getMessages();
    const menuData = await getMenuData();
    const GTM_ID = "GTM-M6DDMJRN";
    const GTM_ID_SECONDARY = "GTM-WK7P4Q5W";

    const apiHost = (process.env.NEXT_PUBLIC_API_URL || "https://adminksa.ahmedalmaghribi.com")
        .replace(/^https?:\/\//, "")
        .replace(/\/$/, "");

    const jsonLd = {
        "@context": "https://schema.org",
        "@graph": [
            {
                "@type": "Organization",
                "@id": `${baseUrl}/#organization`,
                name: "Ahmed Al Maghribi Perfumes",
                url: baseUrl,
                logo: {
                    "@type": "ImageObject",
                    url: `${baseUrl}/assets/images/logo/Logo%20for%20website%20desktop.png`,
                },
                sameAs: [
                    "https://www.instagram.com/ahmedalmaghribiperfumes/",
                    "https://www.facebook.com/ahmedalmaghribiperfumesllc/",
                    "https://www.tiktok.com/@ahmedalmaghribiperfumes",
                    "https://www.youtube.com/channel/UCzUsyi2q3zCR4YTeAA1okkg",
                    "https://x.com/AhmedPerfumesa",
                ],
                contactPoint: {
                    "@type": "ContactPoint",
                    contactType: "customer service",
                    telephone: "+966555073629",
                    areaServed: "SA",
                    availableLanguage: ["Arabic", "English"],
                },
            },
            {
                "@type": "WebSite",
                "@id": `${baseUrl}/#website`,
                url: baseUrl,
                name: "Ahmed Al Maghribi Perfumes",
                publisher: { "@id": `${baseUrl}/#organization` },
                potentialAction: {
                    "@type": "SearchAction",
                    target: { "@type": "EntryPoint", urlTemplate: `${baseUrl}/en/shop?search={search_term_string}` },
                    "query-input": "required name=search_term_string",
                },
            },
        ],
    };

    return (
        <html lang={locale} dir={locale === "ar" ? "rtl" : "ltr"}>
            <head>
                {/* Preconnect to API / image CDN */}
                <link rel="preconnect" href={`https://${apiHost}`} />
                <link rel="dns-prefetch" href={`https://${apiHost}`} />
                {/* Preconnect to analytics */}
                <link rel="preconnect" href="https://www.googletagmanager.com" />
                <link rel="preconnect" href="https://analytics.tiktok.com" />
                <link rel="preconnect" href="https://sc-static.net" />
                {/* Preload hero background (above-the-fold) */}
                <link rel="preload" href="/assets/background-ivory.webp" as="image" />
                {/* JSON-LD Structured Data */}
                <script
                    type="application/ld+json"
                    dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
                />
            </head>

            <body className={fontClasses}>
                {/* GTM — lazyOnload: fires after page is idle, not during TBT window */}
                <Script id="gtm-script" strategy="lazyOnload">
                    {`
                    (function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
                    new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
                    j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
                    'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
                    })(window,document,'script','dataLayer','${GTM_ID}');
                `}
                </Script>
                <Script id="gtm-script-secondary" strategy="lazyOnload">
                    {`
                    (function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
                    new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
                    j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
                    'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
                    })(window,document,'script','dataLayer','${GTM_ID_SECONDARY}');
                `}
                </Script>

                {/* Last-cart-item tracker — for YouMayAlsoLike popup */}
                <Script id="last-cart-item-tracker" strategy="lazyOnload">
                    {`
                    window.addEventListener('cart:added', function(e){
                        try {
                            var d = e.detail || {};
                            if (d.name) {
                                var existing = JSON.parse(localStorage.getItem('ahmed_last_cart_item') || '{}');
                                localStorage.setItem('ahmed_last_cart_item', JSON.stringify({
                                    name: d.name,
                                    category: d.category || existing.category || '',
                                    subcategory: d.subcategory || existing.subcategory || '',
                                    image: d.image || existing.image || ''
                                }));
                            }
                        } catch(err){}
                    });
                `}
                </Script>

                {/* TikTok pixel — lazyOnload */}
                <Script id="tiktok-pixel" strategy="lazyOnload">
                    {`
                    !function (w, d, t) {
                    w.TiktokAnalyticsObject=t;var ttq=w[t]=w[t]||[];ttq.methods=["page","track","identify","instances","debug","on","off","once","ready","alias","group","enableCookie","disableCookie","holdConsent","revokeConsent","grantConsent"],ttq.setAndDefer=function(t,e){t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}};for(var i=0;i<ttq.methods.length;i++)ttq.setAndDefer(ttq,ttq.methods[i]);ttq.instance=function(t){for(var e=ttq._i[t]||[],n=0;n<ttq.methods.length;n++)ttq.setAndDefer(e,ttq.methods[n]);return e},ttq.load=function(e,n){var r="https://analytics.tiktok.com/i18n/pixel/events.js",o=n&&n.partner;ttq._i=ttq._i||{},ttq._i[e]=[],ttq._i[e]._u=r,ttq._t=ttq._t||{},ttq._t[e]=+new Date,ttq._o=ttq._o||{},ttq._o[e]=n||{};n=document.createElement("script");n.type="text/javascript",n.async=!0,n.src=r+"?sdkid="+e+"&lib="+t;e=document.getElementsByTagName("script")[0];e.parentNode.insertBefore(n,e)};
                    ttq.load('D3D90EBC77U0EI1CR1O0');
                    ttq.page();
                    }(window, document, 'ttq');
                `}
                </Script>

                {/* TikTok event bridge — lazyOnload so it doesn't block render */}
                <Script id="tiktok-listener" strategy="lazyOnload">
                    {`
                    (function(){
                    window.dataLayer = window.dataLayer || [];
                    const originalPush = window.dataLayer.push;
                    window.dataLayer.push = function(){
                        const args = Array.from(arguments);
                        originalPush.apply(window.dataLayer, args);
                        const eventObj = args[0];
                        if(eventObj && eventObj.event){
                        const ecommerce = eventObj.ecommerce || {};
                        const items = ecommerce.items || [];
                        const lastItem = items[items.length - 1] || {};
                        switch(eventObj.event){
                            case "view_item":
                            window.ttq?.track("ViewContent", { contents: items.map(i => ({ content_id: i.item_id, content_type: "product", content_name: i.item_name })), value: ecommerce.value, currency: ecommerce.currency }); break;
                            case "add_to_cart":
                            case "cart:added":
                            window.ttq?.track("AddToCart", { contents: items.map(i => ({ content_id: i.item_id, content_type: "product", content_name: i.item_name })), value: ecommerce.value, currency: ecommerce.currency, content_name: lastItem.item_name, content_id: lastItem.item_id }); break;
                            case "begin_checkout":
                            window.ttq?.track("InitiateCheckout", { contents: items.map(i => ({ content_id: i.item_id, content_type: "product", content_name: i.item_name })), value: ecommerce.value, currency: ecommerce.currency }); break;
                            case "add_payment_info":
                            window.ttq?.track("AddPaymentInfo", { contents: items.map(i => ({ content_id: i.item_id, content_type: "product", content_name: i.item_name })), value: ecommerce.value, currency: ecommerce.currency }); break;
                            case "purchase":
                            window.ttq?.track("Purchase", { contents: items.map(i => ({ content_id: i.item_id, content_type: "product", content_name: i.item_name })), value: ecommerce.value, currency: ecommerce.currency }); break;
                            case "place_order":
                            window.ttq?.track("PlaceAnOrder", { contents: items.map(i => ({ content_id: i.item_id, content_type: "product", content_name: i.item_name })), value: ecommerce.value, currency: ecommerce.currency }); break;
                            case "search":
                            window.ttq?.track("Search", { contents: items.map(i => ({ content_id: i.item_id || "search", content_type: "product", content_name: i.item_name || (eventObj.search_term || "search") })), value: ecommerce.value || 0, currency: ecommerce.currency || "SAR", search_string: eventObj.search_term || "" }); break;
                        }
                        }
                    };
                    })();
                `}
                </Script>

                {/* Snapchat Pixel — lazyOnload */}
                <Script id="snapchat-pixel" strategy="lazyOnload">
                    {`
                (function(e,t,n){
                    if(e.snaptr) return;
                    var a=e.snaptr=function(){ a.handleRequest?a.handleRequest.apply(a,arguments):a.queue.push(arguments) };
                    a.queue=[];
                    var s='script',r=t.createElement(s);
                    r.async=!0; r.src=n;
                    var u=t.getElementsByTagName(s)[0];
                    u.parentNode.insertBefore(r,u);
                })(window,document,'https://sc-static.net/scevent.min.js');
                snaptr('init', '849fbb5a-bd08-474b-81fc-dfc5dade871e');
                snaptr('track', 'PAGE_VIEW');
                `}
                </Script>

                {/* Snapchat event bridge — lazyOnload */}
                <Script id="snapchat-listener" strategy="lazyOnload">
                    {`
                (function(){
                    window.dataLayer = window.dataLayer || [];
                    const origPush = window.dataLayer.push;
                    window.dataLayer.push = function(){
                    const args = Array.from(arguments);
                    origPush.apply(window.dataLayer, args);
                    const ev = args[0];
                    if(ev && ev.event){
                        const ec = ev.ecommerce || {};
                        const it = ec.items || [];
                        switch(ev.event){
                        case "view_item":    window.snaptr && snaptr('track','VIEW_CONTENT',  { price: ec.value, currency: ec.currency||"SAR", item_ids: it.map(i=>i.item_id), item_category:"perfume" }); break;
                        case "add_to_cart":
                        case "cart:added":   window.snaptr && snaptr('track','ADD_CART',       { price: ec.value, currency: ec.currency||"SAR", item_ids: it.map(i=>i.item_id), item_category:"perfume", number_items: it.length }); break;
                        case "begin_checkout": window.snaptr && snaptr('track','START_CHECKOUT',{ price: ec.value, currency: ec.currency||"SAR", item_ids: it.map(i=>i.item_id), item_category:"perfume", number_items: it.length }); break;
                        case "purchase":     window.snaptr && snaptr('track','PURCHASE',       { price: ec.value, currency: ec.currency||"SAR", transaction_id: ec.transaction_id, item_ids: it.map(i=>i.item_id), item_category:"perfume", number_items: it.length }); break;
                        }
                    }
                    };
                })();
                `}
                </Script>

                <noscript>
                    <iframe
                        src={`https://www.googletagmanager.com/ns.html?id=${GTM_ID}`}
                        height="0"
                        width="0"
                        style={{ display: "none", visibility: "hidden" }}
                    />
                </noscript>
                <noscript>
                    <iframe
                        src={`https://www.googletagmanager.com/ns.html?id=${GTM_ID_SECONDARY}`}
                        height="0"
                        width="0"
                        style={{ display: "none", visibility: "hidden" }}
                    />
                </noscript>
                <IntlProviderClient locale={locale} messages={messages}>
                    <Svgs />
                    <DeferredCSS />
                        <MenuProvider initialData={menuData}>
                            <Context>
                                <UserProvider>
                                    <FacebookPixelEvents />
                                    <AhmedTrackerComponent />
                                    <MobileHeader />
                                    <Header14 />
                                    <ShopFilterProvider>
                                        {children}
                                        <MobileFooter1 />
                                        {/* Modals and Asides */}
                                        <LoginFormPopup />
                                        <SizeGuide />
                                        <Delivery />
                                        <CartDrawer />

                                        <NewsLetter />
                                        <SiteMap />
                                        <CustomerLogin />
                                        <ProductDescription />
                                        <ProductAdditionalInformation />
                                        <ProductReviews />
                                        <ToastContainer />
                                        <Toaster />
                                    </ShopFilterProvider>
                                </UserProvider>
                            </Context>
                        </MenuProvider>
                        <div className="page-overlay" id="pageOverlay"></div>
                        <SmoothScroll />
                        <ScrollTop />
                </IntlProviderClient>
            </body>
        </html>
    );
}