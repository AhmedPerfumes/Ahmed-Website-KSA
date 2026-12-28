'use client';
import React, { createContext, useContext } from 'react';
import { isFreeShippingPromoActive } from '@/utlis/shippingPromo';

const MenuContext = createContext();

// Always use the new official Saudi Riyal symbol (U+20C1, approved Feb 2025),
// regardless of what the backend sends.
const SAR = '\u00A0\u20C1';

function applyShippingPromo(charges) {
  return Array.isArray(charges) && isFreeShippingPromoActive() && charges.length > 0
    ? charges.map((charge, idx) =>
      idx === 0 ? { ...charge, original_price: charge.price, price: 0 } : charge
    )
    : charges;
}

// Turns the productCategoriesTemp response into the context values.
function parseMenuData(data) {
  const ok = !!(data && Array.isArray(data.productCategories) && data.productCategories.length > 0);
  return {
    categoriesSubCategories: ok ? data.productCategories : [],
    vatTax: data && data.tax ? data.tax : 0,
    popUp: data && data.pop_up ? data.pop_up : [],
    top_header: data && data.top_header ? data.top_header : [],
    shippingServiceCharges: data && data.shipping_service_charges ? applyShippingPromo(data.shipping_service_charges) : [],
    currency: data && data.currency ? { ...data.currency, symbol: SAR } : { symbol: SAR },
    homeSliders: data && data.home_sliders ? data.home_sliders : [],
    homeMobileSliders: data && data.home_mobile_sliders ? data.home_mobile_sliders : [],
  };
}

// initialData is loaded on the server (getMenuData in lib/serverData.js), so the
// menu is in the server HTML. The browser never calls productCategoriesTemp.
export function MenuProvider({ children, initialData = null }) {
  const value = { ...parseMenuData(initialData), isLoading: false, error: null };
  return <MenuContext.Provider value={value}>{children}</MenuContext.Provider>;
}

export function useMenu() {
  return useContext(MenuContext);
}
