"use client";
import { useContextElement } from "@/context/Context";
import Link from "next/link";
import Image from "next/image";
import he from "he";
import { useLocale, useTranslations } from "next-intl";
import { useMenu } from "@/context/MenuContext";
import { useState, useRef, useEffect, useCallback } from "react";
import { renderPrice } from "@/utlis/priceRenderer";
import "./ItemFamilySlider.css";

/** Fires the global cart toast */
function fireCartToast(name, image, qty) {
    if (typeof window === "undefined") return;
    window.dispatchEvent(
        new CustomEvent("cart:added", { detail: { name, image, qty: qty || 1 } })
    );
}

function cleanName(str) {
    const wordsToRemove = ["&", "amp", ";"];
    let s = (str || "").replace(/[^a-zA-Z0-9\s]/g, " ");
    wordsToRemove.forEach((w) => {
        s = s.replace(new RegExp(`\\b${w}\\b`, "gi"), "");
    });
    return s.replace(/\s+/g, " ").trim();
}

function getProductUrl(locale, elm) {
    const cat = cleanName(elm.category_name || "").split(" ").join("-").toLowerCase();
    let sub = "";
    if (elm.subcategory?.subcategory_name) {
        sub = cleanName(elm.subcategory.subcategory_name).split(" ").join("-").toLowerCase();
    } else {
        if (cat === "gift-sets") sub = "gift-sets";
        else if (cat === "hair-mist") sub = "hair-mist";
        else if (cat === "extrait-de-parfum") sub = "extrait-de-parfum";
        else sub = "online-exclusive";
    }
    const prod = cleanName(elm.product_name || "").split(" ").join("-").toLowerCase();
    return `/${locale}/shop/${cat}/${sub}/${prod}`;
}

/**
 * CardCTA — switches between:
 *   • Gold "+ Add" button  (pre-cart)
 *   • Dark pill stepper [🗑/−] [qty] [+]  (in-cart, matching PDP theme)
 */
function CardCTA({ elm, elmWithDiscount, img0, name, isArabic }) {
    const { cartProducts, setCartProducts } = useContextElement();

    const cartItem = cartProducts.find(
        (c) => c.product_id == elm?.product_id && !c.is_gift
    );
    const isInCart = !!cartItem;
    const qty = cartItem?.quantity ?? 0;

    const maxQty = elm?.product_qty ?? 99;

    const addToCart = () => {
        if (isInCart) return;
        const item = {
            ...elmWithDiscount,
            category_name: elm.category_name,
            subcategory_name: elm.subcategory?.subcategory_name || "",
            quantity: 1,
        };
        setCartProducts((prev) => [...prev, item]);
        fireCartToast(name, img0, 1);
    };

    const increase = () => {
        if (qty >= maxQty) return;
        setCartProducts((prev) =>
            prev.map((c) =>
                c.product_id == elm?.product_id && !c.is_gift
                    ? { ...c, quantity: c.quantity + 1 }
                    : c
            )
        );
    };

    const decrease = () => {
        if (qty <= 1) {
            // Remove from cart
            setCartProducts((prev) =>
                prev.filter((c) => !(c.product_id == elm?.product_id && !c.is_gift))
            );
        } else {
            setCartProducts((prev) =>
                prev.map((c) =>
                    c.product_id == elm?.product_id && !c.is_gift
                        ? { ...c, quantity: c.quantity - 1 }
                        : c
                )
            );
        }
    };

    if (!isInCart) {
        return (
            <button className="ifs-cta ifs-cta--add" onClick={addToCart} type="button">
                {isArabic ? "+ أضف" : "+ Add"}
            </button>
        );
    }

    return (
<<<<<<< HEAD
        <div className="ifs-cta ifs-cta--stepper" role="group" aria-label={isArabic ? "تعديل الكمية" : "Update quantity"}>
            <button
                className="ifs-cta__btn"
                onClick={decrease}
                aria-label={isArabic ? (qty === 1 ? "إزالة من السلة" : "تقليل الكمية") : (qty === 1 ? "Remove from cart" : "Decrease quantity")}
                type="button"
            >
                {qty === 1 ? (
                    /* Trash icon when qty = 1 (next decrease removes) */
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 011-1h4a1 1 0 011 1v2"/>
=======
        <section className="products-carousel container my-4">
            <h2 className="h3 text-uppercase mb-4 pb-xl-2 mb-xl-4 mt-4">
                {tp.rich("discoverMore", {
                    familyName: he.decode(product?.product_family),
                    // Tell the component how to render the <bold> tag
                    bold: (chunks) => <strong>{chunks}</strong>,
                })}
            </h2>

            <div id="item_family_products" className="position-relative">
                <Swiper
                    {...swiperOptions}
                    className="swiper-container js-swiper-slider"
                    data-settings=""
                >
                    {itemFamilyProds &&
                        itemFamilyProds.map((elm, i) => (
                            <SwiperSlide
                                key={i}
                                className="swiper-slide product-card"
                            >
                                <div className="pc__img-wrapper">
                                    <Link
                                        href={`/${locale}/shop/${removeSpecialCharactersAndAmp(
                                            elm.category_name
                                        )
                                            .split(" ")
                                            .join("-")
                                            .toLowerCase()}/${isSubcategory(
                                            elm.category_name
                                                .split(" ")
                                                .join("-")
                                                .toLowerCase(),
                                            elm.subcategory
                                        )}/${removeSpecialCharactersAndAmp(
                                            elm.product_name
                                        )
                                            .split(" ")
                                            .join("-")
                                            .toLowerCase()}`}
                                    >
                                        {elm?.images &&
                                            Array.isArray(elm.images) && (
                                                <>
                                                    {elm.images[0] && (
                                                        <Image
                                                            loading="lazy"
                                                            src={`${process.env.NEXT_PUBLIC_API_URL}storage/${elm.images[0]}`}
                                                            width="330"
                                                            height="400"
                                                            alt="img"
                                                            className="pc__img"
                                                        />
                                                    )}
                                                    {elm.images[1] && (
                                                        <Image
                                                            loading="lazy"
                                                            src={`${process.env.NEXT_PUBLIC_API_URL}storage/${elm.images[1]}`}
                                                            width="330"
                                                            height="400"
                                                            alt="img"
                                                            className="pc__img pc__img-second"
                                                        />
                                                    )}
                                                </>
                                            )}
                                    </Link>
                                    {elm?.label_name && (
                                        <div
                                            style={{
                                                backgroundColor:
                                                    elm.label_color,
                                            }}
                                            className="product-label text-uppercase text-white top-0 left-0 mt-2 mx-2"
                                        >
                                            {elm?.label_name}
                                        </div>
                                    )}
                                    {elm.product_qty <= 0 ? (
                                        <div
                                            style={{
                                                backgroundColor: "#dc3545",
                                            }}
                                            className="product-label text-uppercase text-white top-0 left-0 mt-2 mx-2"
                                        >
                                            Out Of Stock
                                        </div>
                                    ) : (
                                        elm.discount && (
                                            <div
                                                style={{
                                                    backgroundColor: "#198754",
                                                }}
                                                className="product-label text-uppercase text-white top-0 left-0 mt-2 mx-2"
                                            >
                                                {elm.discount.discount_type === "amount"
                                                    ? "Sale"
                                                    : `Sale ${elm.discount.value}%`}
                                            </div>
                                        )
                                    )}
                                    {isAddedToCartProducts(elm?.product_id)
                                        ? elm.product_qty > 0 && (
                                              <button
                                                  className="pc__atc btn anim_appear-bottom btn position-absolute border-0 text-uppercase fw-medium js-add-cart js-open-aside"
                                                  title="Already Added"
                                              >
                                                  Already Added
                                              </button>
                                          )
                                        : elm.product_qty > 0 && (
                                              <button
                                                  className="pc__atc btn anim_appear-bottom btn position-absolute border-0 text-uppercase fw-medium js-add-cart js-open-aside"
                                                  onClick={() =>
                                                      addProductToCart({
                                                          ...elm,
                                                          category_name:
                                                              elm.category_name,
                                                          subcategory_name:
                                                              elm.subcategory
                                                                  .subcategory_name,
                                                      })
                                                  }
                                                  title="Add to Cart"
                                              >
                                                  Add To Cart
                                              </button>
                                          )}
                                </div>

                                <div className="pc__info position-relative">
                                    <p className="pc__category">
                                        {t(elm.category_name)}
                                    </p>
                                    <h6 className="pc__title">
                                        <Link
                                            href={`/${locale}/shop/${removeSpecialCharactersAndAmp(
                                                elm.category_name
                                            )
                                                .split(" ")
                                                .join("-")
                                                .toLowerCase()}/${isSubcategory(
                                                elm.category_name
                                                    .split(" ")
                                                    .join("-")
                                                    .toLowerCase(),
                                                elm.subcategory
                                            )}/${removeSpecialCharactersAndAmp(
                                                elm.product_name
                                            )
                                                .split(" ")
                                                .join("-")
                                                .toLowerCase()}`}
                                        >
                                            {elm?.product_name &&
                                                t(he.decode(elm?.product_name))}
                                        </Link>
                                    </h6>
                                    <div className="product-card__price d-flex">
                                        {renderPrice(elm, currency)}
                                    </div>
                                </div>
                            </SwiperSlide>
                        ))}
                </Swiper>

                <div className="cursor-pointer products-carousel__prev ssp-family position-absolute top-50 d-flex align-items-center justify-content-center">
                    <svg
                        width="25"
                        height="25"
                        viewBox="0 0 25 25"
                        xmlns="http://www.w3.org/2000/svg"
                    >
                        <use href="#icon_prev_md" />
>>>>>>> saad
                    </svg>
                ) : "−"}
            </button>
            <span className="ifs-cta__num" aria-live="polite">{qty}</span>
            <button
                className="ifs-cta__btn"
                onClick={increase}
                disabled={qty >= maxQty}
                aria-label={isArabic ? "زيادة الكمية" : "Increase quantity"}
                type="button"
            >
                +
            </button>
        </div>
    );
}

export default function ItemFamilySlider({ product, itemFamilyProds }) {
    const { currency } = useMenu();
    const locale = useLocale();
    const t = useTranslations();
    const sliderRef = useRef(null);

    // Arrow visibility — smart logic
    const [canScrollPrev, setCanScrollPrev] = useState(false);
    const [canScrollNext, setCanScrollNext] = useState(false);
    const [hasOverflow, setHasOverflow] = useState(false);

    const updateArrows = useCallback(() => {
        const el = sliderRef.current;
        if (!el) return;
        const overflow = el.scrollWidth > el.clientWidth + 4;
        setHasOverflow(overflow);
        setCanScrollPrev(el.scrollLeft > 4);
        setCanScrollNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
    }, []);

    useEffect(() => {
        const el = sliderRef.current;
        if (!el) return;
        updateArrows();
        el.addEventListener("scroll", updateArrows, { passive: true });
        const ro = new ResizeObserver(updateArrows);
        ro.observe(el);
        return () => {
            el.removeEventListener("scroll", updateArrows);
            ro.disconnect();
        };
    }, [updateArrows]);

    const scrollSlider = (dir) => {
        const el = sliderRef.current;
        if (!el) return;
        const card = el.querySelector(".ifs-card");
        const step = card ? card.offsetWidth + 12 : 200;
        const mult = locale === "ar" ? -1 : 1;
        el.scrollBy({ left: dir * step * mult, behavior: "smooth" });
    };

    if (!itemFamilyProds || itemFamilyProds.length === 0) return null;
    const inStock = itemFamilyProds.filter((p) => p?.product_qty > 0);
    if (inStock.length === 0) return null;

    const isAr = locale === "ar";
    const familyName = (isAr && product?.product_family_ar ? he.decode(product.product_family_ar) : null) || (product?.product_family ? he.decode(product.product_family) : "");

    const getCatName = (cat) => {
        if (!cat) return "";
        try {
            const tr = t(cat);
            if (tr && tr !== cat) return tr;
            const cap = cat.charAt(0).toUpperCase() + cat.slice(1).toLowerCase();
            const trCap = t(cap);
            if (trCap && trCap !== cap) return trCap;
        } catch (_) {}
        return cat;
    };

    return (
        <div className="ifs-panel">
            <div className="ifs-header">
                <p className="ifs-eyebrow">{isAr ? "قد يعجبك أيضاً" : "You May Also Like"}</p>
                <h3 className="ifs-title">
                    {familyName
                        ? (isAr ? <>المزيد من <em>{familyName}</em></> : <>More from <em>{familyName}</em></>)
                        : (isAr ? "أكمل مجموعتك" : "Complete Your Collection")}
                </h3>
            </div>

            <div className="ifs-slider-wrap">
                {hasOverflow && (
                    <button
                        className={`ifs-arrow ifs-arrow--prev${canScrollPrev ? "" : " ifs-arrow--hidden"}`}
                        onClick={() => scrollSlider(-1)}
                        aria-label={isAr ? "المنتجات السابقة" : "Previous products"}
                        aria-hidden={!canScrollPrev}
                        type="button"
                        tabIndex={canScrollPrev ? 0 : -1}
                    >
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="15 18 9 12 15 6"/></svg>
                    </button>
                )}

                <div className="ifs-slider" ref={sliderRef}>
                    {inStock.map((elm, i) => {
                        const imgs = Array.isArray(elm.images) ? elm.images : [];
                        const img0 = imgs[0]
                            ? `${process.env.NEXT_PUBLIC_API_URL}storage/${imgs[0]}`
                            : null;
                        const img1 = imgs[1]
                            ? `${process.env.NEXT_PUBLIC_API_URL}storage/${imgs[1]}`
                            : null;
                        const url = getProductUrl(locale, elm);
                        const name = he.decode(
                            (isAr && elm?.product_name_ar ? elm.product_name_ar : null) || elm?.product_name || ""
                        );
                        const effectiveDiscount = elm.discount ??
                            (product?.discount?.apply_to === "group" ? product.discount : null);
                        const elmWithDiscount = effectiveDiscount ? { ...elm, discount: effectiveDiscount } : elm;
                        const hasDiscount = !!effectiveDiscount?.value;

                        return (
                            <div className="ifs-card" key={elm.product_id ?? i}>
                                {/* Image */}
                                <div className="ifs-card__img">
                                    <Link href={url} tabIndex={-1} aria-hidden="true">
                                        {img0 && (
                                             <Image src={img0} alt={name} fill
                                                sizes="(max-width:1024px) 40vw,200px"
                                                style={{ objectFit: "cover" }} loading="lazy"
                                            />
                                        )}
                                        {img1 && (
                                            <Image src={img1} alt={name} fill
                                                sizes="(max-width:1024px) 40vw,200px"
                                                style={{ objectFit: "cover" }} loading="lazy"
                                                className="ifs-img-secondary"
                                            />
                                        )}
                                    </Link>
                                    {hasDiscount && (
                                        <span className="ifs-badge">{effectiveDiscount.value}{isAr ? "% خصم" : "% Off"}</span>
                                    )}
                                    {!hasDiscount && elm?.label_name && (
                                        <span className="ifs-badge" style={{ background: elm.label_color || "#1A1A1A" }}>
                                            {(isAr && elm?.label_name_ar) ? elm.label_name_ar : elm.label_name}
                                        </span>
                                    )}
                                </div>

                                {/* Info */}
                                <div className="ifs-card__info">
                                    <p className="ifs-card__cat">{getCatName(elm.category_name)}</p>
                                    <Link href={url} className="ifs-card__name" title={name}>{name}</Link>
                                    <div className="ifs-card__price">{renderPrice(elmWithDiscount, currency)}</div>

                                    {/* Always-visible CTA — switches to qty stepper when in cart */}
                                    <CardCTA
                                        elm={elm}
                                        elmWithDiscount={elmWithDiscount}
                                        img0={img0}
                                        name={name}
                                        isArabic={isAr}
                                    />
                                </div>
                            </div>
                        );
                    })}
                </div>

                {hasOverflow && (
                    <button
                        className={`ifs-arrow ifs-arrow--next${canScrollNext ? "" : " ifs-arrow--hidden"}`}
                        onClick={() => scrollSlider(1)}
                        aria-label={isAr ? "المنتجات التالية" : "Next products"}
                        aria-hidden={!canScrollNext}
                        type="button"
                        tabIndex={canScrollNext ? 0 : -1}
                    >
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="9 18 15 12 9 6"/></svg>
                    </button>
                )}
            </div>
        </div>
    );
}
