"use client";
import { linePrice } from "@/utlis/cartPricing";
import { isFreeShippingPromoActive } from "@/utlis/shippingPromo";

import { allProducts } from "@/data/products";
import React, { createContext, useContext, useReducer, useEffect, useState, useRef } from "react";
import { useMenu } from './MenuContext';

const dataContext = createContext();
export const useContextElement = () => useContext(dataContext);

const CART_TZ_OFFSET_HOURS = 3; // KSA (UTC+3)

const getRegionalCartTimestamp = () => {
  const nowUtc = new Date();
  const regionalTime = new Date(nowUtc.getTime() + CART_TZ_OFFSET_HOURS * 60 * 60 * 1000);
  return regionalTime.toISOString().slice(0, 19).replace("T", " ");
};

const getCartItemMatchKey = (item) =>
  `${item?.product_id ?? ""}::${Boolean(item?.is_gift)}::${Boolean(item?.is_gift_card)}::${item?.campaign ?? ""}::${item?.type ?? ""}`;

const buildCartQtySnapshot = (products = []) =>
  (Array.isArray(products) ? products : []).map((item) => ({
    uniqueKey: item?.unique_key ?? null,
    matchKey: getCartItemMatchKey(item),
    quantity: Number(item?.quantity || 0),
    added_at: item?.added_at ?? null,
  }));

const stampCartProducts = (nextProducts = [], prevSnapshot = []) => {
  if (!Array.isArray(nextProducts)) return [];
  const snapshot = Array.isArray(prevSnapshot) ? prevSnapshot : [];
  const usedIndices = new Set();
  const nowTimestamp = getRegionalCartTimestamp();

  return nextProducts.map((item) => {
    if (!item || typeof item !== "object") return item;

    let matchIdx = -1;
    if (item.unique_key != null) {
      matchIdx = snapshot.findIndex(
        (entry, idx) => !usedIndices.has(idx) && entry.uniqueKey === item.unique_key
      );
    }
    if (matchIdx === -1) {
      const targetKey = getCartItemMatchKey(item);
      matchIdx = snapshot.findIndex(
        (entry, idx) => !usedIndices.has(idx) && entry.matchKey === targetKey
      );
    }

    if (matchIdx === -1) {
      return { ...item, added_at: nowTimestamp };
    }

    usedIndices.add(matchIdx);
    const prevEntry = snapshot[matchIdx];
    const nextQty = Number(item?.quantity || 0);

    if (nextQty !== prevEntry.quantity) {
      return { ...item, added_at: nowTimestamp };
    }

    const preservedAddedAt = item.added_at ?? prevEntry.added_at;
    if (!preservedAddedAt || item.added_at === preservedAddedAt) {
      return item;
    }
    return { ...item, added_at: preservedAddedAt };
  });
};

const cartReducer = (state, action) => {
  switch (action.type) {
    case 'ADD_PRODUCT': {
      const existingProduct = state.products.find((p) => {
        // 🚨 DO NOT merge gift cards
        if (action.payload.is_gift_card) return false;

        return (
          p.product_id === action.payload.product_id &&
          p.campaign === action.payload.campaign &&
          Boolean(p.is_gift) === Boolean(action.payload.is_gift)
        );
      });

      let updatedProducts;

      if (existingProduct) {
        updatedProducts = state.products.map((p) =>
          p.product_id === action.payload.product_id &&
            p.campaign === action.payload.campaign &&
            Boolean(p.is_gift) === Boolean(action.payload.is_gift)
            ? { ...p, quantity: (p.quantity || 0) + (action.payload.quantity || 1) }
            : p
        );

        const stampedProducts = stampCartProducts(updatedProducts, state.qtySnapshot);
        return {
          ...state,
          products: stampedProducts,
          qtySnapshot: buildCartQtySnapshot(stampedProducts),
          isProcessing: false,
        };
      }

      updatedProducts = [
        ...state.products,
        { ...action.payload, quantity: action.payload.quantity || 1 },
      ];

      const stampedProducts = stampCartProducts(updatedProducts, state.qtySnapshot);
      return {
        ...state,
        products: stampedProducts,
        qtySnapshot: buildCartQtySnapshot(stampedProducts),
        isProcessing: false,
      };
    }
    case 'UPDATE_CART': {
      const newProducts = Array.isArray(action.payload) ? action.payload : [];
      const stampedProducts = stampCartProducts(newProducts, state.qtySnapshot);
      return {
        ...state,
        products: stampedProducts,
        qtySnapshot: buildCartQtySnapshot(stampedProducts),
        isProcessing: false,
      };
    }
    case 'REMOVE_GIFT': {
      const filteredProducts = state.products.filter((p) => {
        if (!p.is_gift) return true;
        // If no specific parameters passed, remove all gifts
        if (!action.payload?.productId && !action.payload?.campaign) return false;
        // If parameters passed, remove matching gift
        const matchId = action.payload.productId ? p.product_id === action.payload.productId : true;
        const matchCampaign = action.payload.campaign ? p.campaign === action.payload.campaign : true;
        return !(matchId && matchCampaign);
      });
      return {
        ...state,
        products: filteredProducts,
        qtySnapshot: buildCartQtySnapshot(filteredProducts),
        isProcessing: false,
      };
    }
    case 'REMOVE_PRODUCT': {
      const filteredProducts = state.products.filter((p) =>
        p.unique_key
          ? p.unique_key !== action.payload.uniqueKey
          : (p.product_id !== action.payload.productId || Boolean(p.is_gift))
      );
      return {
        ...state,
        products: filteredProducts,
        qtySnapshot: buildCartQtySnapshot(filteredProducts),
        isProcessing: false,
      };
    }
    case 'HYDRATE_PRODUCTS': {
      const hydratedProducts = Array.isArray(action.payload) ? action.payload : [];
      return {
        ...state,
        products: hydratedProducts,
        qtySnapshot: buildCartQtySnapshot(hydratedProducts),
        isProcessing: false,
      };
    }
    case 'SET_PRODUCTS': {
      const newProducts = Array.isArray(action.payload) ? action.payload : [];
      const stampedProducts = stampCartProducts(newProducts, state.qtySnapshot);
      return {
        ...state,
        products: stampedProducts,
        qtySnapshot: buildCartQtySnapshot(stampedProducts),
        isProcessing: false,
      };
    }
    case 'SET_PROCESSING':
      return { ...state, isProcessing: action.payload };
    default:
      return state;
  }
};

export default function Context({ children }) {
  const [state, dispatch] = useReducer(cartReducer, {
    products: [],
    qtySnapshot: [],
    isProcessing: false,
  });

  const [wishList, setWishList] = useState([]);
  const [quickViewItem, setQuickViewItem] = useState(allProducts[0]);
  const isFreeShippingPromo = isFreeShippingPromoActive();
  const [totalPrice, setTotalPrice] = useState(0);
  const [freeShippingFlag, setFreeShippingFlag] = useState(isFreeShippingPromo);
  const [orderDetails, setOrderDetails] = useState({});
  const [couponDataContext, setCouponDataContext] = useState(null);

  const [promotionsContext, setPromotionsContext] = useState([]);

  const { shippingServiceCharges } = useMenu();
  // Single source for the free-shipping threshold (admin value, 300 SAR fallback) — used by cart, drawer and checkout
  const freeShippingThreshold = Number(shippingServiceCharges?.[3]?.price) || 300;

  const isHydratedRef = useRef(false);
  const prevCartRef = useRef([]);

  useEffect(() => {
    try {
      const items = JSON.parse(localStorage.getItem("cartList"));
      const initialProducts = Array.isArray(items) ? items : [];
      dispatch({ type: 'HYDRATE_PRODUCTS', payload: initialProducts });
      prevCartRef.current = initialProducts;
    } catch (error) {
      dispatch({ type: 'HYDRATE_PRODUCTS', payload: [] });
      prevCartRef.current = [];
    } finally {
      isHydratedRef.current = true;
    }
  }, []);

  useEffect(() => {
    localStorage.setItem("cartList", JSON.stringify(state.products));
  }, [state.products]);

  useEffect(() => {
    try {
      const items = JSON.parse(localStorage.getItem("wishlist")) || [];
      if (Array.isArray(items)) {
        setWishList(items);
      }
    } catch (error) {
      setWishList([]);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem("wishlist", JSON.stringify(wishList));
  }, [wishList]);

  useEffect(() => {
    const currentUTC = new Date();
    const currentGST = new Date(currentUTC.getTime() + 4 * 60 * 60 * 1000);
    const current_date_time = currentGST.toISOString().slice(0, 19).replace("T", " ");

    // Per-line calculation accounting for BOGO free units:
    const subtotal = state.products.reduce((acc, product) => {
      // 🚨 NEVER apply discounts/coupons on gift cards
      if (product?.is_gift_card) {
        const qty = Number(product?.quantity || 0);
        const basePrice = Number(product?.price || 0);
        return acc + qty * basePrice;
      }

      // Ensure numbers
      const qty = Number(product?.quantity || 0);
      const bogoFreeQty = Number(product?.bogo_free_qty || 0);
      const paidQty = Math.max(0, qty - bogoFreeQty); // BOGO free units don't get charged

      // Skip free gifts entirely (FOC, etc.)
      if (product?.is_gift) return acc;

      // If all units are free via BOGO, skip
      if (paidQty <= 0) return acc;

      const unit = linePrice(product, couponDataContext, promotionsContext).unit;
      return acc + paidQty * unit;
    }, 0);

    setTotalPrice(subtotal);

    setFreeShippingFlag(isFreeShippingPromoActive() || Number(subtotal.toFixed(2)) >= freeShippingThreshold);
  }, [state.products, couponDataContext, freeShippingThreshold, promotionsContext]);

  const addProductToCart = (product) => {
    if (state.isProcessing) return;

    if (typeof window !== "undefined" && window.AhmedTracker) {
      const pid = (product.product_id || product.id)?.toString();
      if (pid) {
        window.AhmedTracker.track("add_to_cart", {
          product_id: pid,
          product_name: product.title || product.name || product.product_name || "",
          price: parseFloat(product.sale_price || product.price || 0),
          quantity: product.quantity || 1,
        });
      }
    }

    const cartProducts = [...state.products];

    // DYNAMIC MAX QUANTITY LOGIC
    const MAX_LIMIT =
      product.maximum_order_quantity && product.maximum_order_quantity > 0
        ? product.maximum_order_quantity
        : product.product_qty;

    const existingItemIndex = cartProducts.findIndex((p) => {
      // 🚨 Gift cards should NEVER merge
      if (product.is_gift_card) return false;

      return (
        p.product_id === product.product_id &&
        Boolean(p.is_gift) === Boolean(product.is_gift)
      );
    });

    if (existingItemIndex !== -1 && !product.is_gift) {
      const currentQty = cartProducts[existingItemIndex].quantity || 1;

      if (currentQty >= MAX_LIMIT) {
        alert(`You cannot add more than ${MAX_LIMIT} of this product.`);
        return;
      }

      cartProducts[existingItemIndex] = {
        ...cartProducts[existingItemIndex],
        quantity: Math.min(currentQty + 1, MAX_LIMIT),
      };
      dispatch({ type: 'UPDATE_CART', payload: cartProducts });

      // Open cart drawer (unless caller requested silent mode)
      if (!product._silent) {
        document.getElementById("cartDrawerOverlay")?.classList.add("page-overlay_visible");
        document.getElementById("cartDrawer")?.classList.add("aside_visible");
      }
      return;
    }

    product.quantity = product.quantity || 1;

    if (product.quantity > MAX_LIMIT) {
      alert(`You cannot add more than ${MAX_LIMIT} of this product.`);
      return;
    }

    dispatch({ type: 'SET_PROCESSING', payload: true });
    dispatch({
      type: 'ADD_PRODUCT',
      payload: product
    });

    // ---- GA4 add_to_cart (TikTok listener in layout.jsx maps this to ttq AddToCart) ----
    // ---- Meta Pixel AddToCart (explicit — autoConfig is disabled) ----
    try {
      if (!product.is_gift) {
        window.dataLayer = window.dataLayer || [];
        window.dataLayer.push({
          event: "add_to_cart",
          ecommerce: {
            currency: "SAR",
            value: parseFloat((product.price || 0) * (product.quantity || 1)),
            items: [{
              item_id: product.product_id?.toString(),
              item_name: product.product_name,
              price: parseFloat(product.price || 0),
              quantity: product.quantity || 1,
              item_category: product.category_name || "",
            }],
          },
        });

        if (typeof window.fbq === "function") {
          window.fbq("track", "AddToCart", {
            content_ids: [product.product_id?.toString()],
            content_name: product.product_name,
            content_type: "product",
            value: parseFloat((product.price || 0) * (product.quantity || 1)),
            currency: "SAR",
          });
        }
      }
    } catch (e) { /* tracking errors must never break cart */ }

    // Open cart drawer (unless caller requested silent mode)
    if (!product._silent) {
      document.getElementById("cartDrawerOverlay")?.classList.add("page-overlay_visible");
      document.getElementById("cartDrawer")?.classList.add("aside_visible");
    }

    // Save last-added product info for the "You May Also Like" cart popup.
    // Clears the session key so the popup re-fires on next cart visit.
    // DOES NOT clear the 7-day dismiss preference — that is the user's choice.
    if (!product.is_gift && product.product_name) {
      try {
        localStorage.setItem("ahmed_last_cart_item", JSON.stringify({
          name: product.product_name,
          category: product.category_name || "",
          subcategory: product.subcategory_name || product.subcategory?.subcategory_name || "",
        }));
        // Allow the popup to re-fire for this new product on next cart visit.
        // The popup itself will then re-check the 7-day dismiss guard before showing.
        sessionStorage.removeItem("ymal_shown");
      } catch { /* storage errors must never break cart */ }
    }
  };


  const removeGiftFromCart = (productId = null, campaign = null) => {
    if (state.isProcessing) return;
    dispatch({ type: 'SET_PROCESSING', payload: true });
    dispatch({ type: 'REMOVE_GIFT', payload: { productId, campaign } });
  };

  const removeProduct = (productId, uniqueKey = null) => {
    if (state.isProcessing) return;

    if (typeof window !== "undefined" && window.AhmedTracker) {
      const removedItem = state.products.find(
        (p) => p.product_id == productId || p.id == productId
      );
      if (removedItem) {
        const pid = (removedItem.product_id || removedItem.id)?.toString();
        window.AhmedTracker.track("remove_from_cart", {
          product_id: pid,
          product_name: removedItem.title || removedItem.name || removedItem.product_name || "",
          price: parseFloat(removedItem.sale_price || removedItem.price || 0),
          quantity: Number(removedItem.quantity || 1),
        });
      }
    }

    dispatch({ type: 'SET_PROCESSING', payload: true });
    dispatch({ type: 'REMOVE_PRODUCT', payload: { productId, uniqueKey } });
  };

  const setCartProducts = (productsOrFn) => {
    let newProducts = [];

    if (typeof productsOrFn === 'function') {
      newProducts = productsOrFn(state.products);
    } else {
      newProducts = productsOrFn;
    }

    if (!Array.isArray(newProducts)) return;
    dispatch({ type: 'SET_PRODUCTS', payload: newProducts });
  };

  const addProductToQuickView = (product) => {
    setQuickViewItem(product);
  };

  const isAddedToCartProducts = (id) => {
    return state.products.some((elm) => elm.product_id === id);
  };

  const toggleWishlist = (id) => {
    setWishList((prev) => prev.includes(id) ? prev.filter((elm) => elm !== id) : [...prev, id]);
  };

  const isAddedtoWishlist = (id) => {
    return wishList.includes(id);
  };

  const contextElement = {
    cartProducts: state.products,
    setCartProducts,
    totalPrice,
    addProductToCart,
    removeProduct,
    isAddedToCartProducts,
    toggleWishlist,
    isAddedtoWishlist,
    quickViewItem,
    wishList,
    setQuickViewItem,
    addProductToQuickView,
    freeShippingFlag,
    freeShippingThreshold,
    isFreeShippingPromo,
    setOrderDetails,
    orderDetails,
    couponDataContext,
    setCouponDataContext,
    removeGiftFromCart,
    promotionsContext,
    setPromotionsContext
  };

  return (
    <dataContext.Provider value={contextElement}>
      {children}
    </dataContext.Provider>
  );
}