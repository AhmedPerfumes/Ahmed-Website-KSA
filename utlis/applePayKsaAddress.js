/**
 * Normalizes Apple Wallet (ApplePaySession) shippingContact data into the
 * KSA Checkout / OrderController address schema.
 */

import { regionForCity } from "@/data/saudiCities";

const toLatinDigits = (v) =>
  String(v || "")
    .replace(/[٠-٩]/g, (c) => c.charCodeAt(0) - 0x0660)
    .replace(/[۰-۹]/g, (c) => c.charCodeAt(0) - 0x06f0);

/**
 * Converts international (+966 / 00966) or Arabic-Indic mobile strings into
 * a canonical 10-digit Saudi mobile number (05XXXXXXXX).
 */
export function normalizeSaudiMobile(raw) {
  let digits = toLatinDigits(raw).replace(/\D/g, "");

  if (digits.startsWith("00966") && digits.length >= 14) {
    digits = digits.slice(5);
  } else if (digits.startsWith("966") && digits.length >= 12) {
    digits = digits.slice(3);
  }

  if (digits.length === 9 && digits.startsWith("5")) {
    digits = "0" + digits;
  }

  return digits;
}

export function isValidSaudiMobile(raw) {
  return /^05\d{8}$/.test(normalizeSaudiMobile(raw));
}

export function isSaudiContact(contact) {
  const code = String(contact?.countryCode || "").trim().toUpperCase();
  return code === "SA" || code === "SAU";
}

/**
 * Validates and maps Apple Pay's full shippingContact (available in onpaymentauthorized)
 * into KSA's billingAddress / shippingAddress object.
 *
 * Returns either:
 *   { ok: true, address: { first_name, last_name, email, mobile, country, area, building, building_name, province, short_national_address } }
 * or:
 *   { ok: false, errorType: "shippingContactInvalid", appleField: string, messageKey: string }
 */
export function normalizeKsaAppleContact(
  shippingContact,
  fallbackBilling = {},
  { requirePostalAddress = true } = {}
) {
  const contact = shippingContact || {};

  // 1. Country & Postal Address (when physical shipping is required)
  let city = "";
  let province = "";
  let building = "";
  let shortNationalAddress = "";

  if (requirePostalAddress) {
    if (!isSaudiContact(contact)) {
      return {
        ok: false,
        errorType: "shippingContactInvalid",
        appleField: "country",
        messageKey: "applePaySaOnly",
      };
    }

    city = String(
      contact.locality || contact.subLocality || contact.administrativeArea || ""
    ).trim();

      if (!city) {
      return {
        ok: false,
        errorType: "shippingContactInvalid",
        appleField: "locality",
        messageKey: "applePayAddressRequired",
      };
    }

    province = String(
      regionForCity(city) ||
        regionForCity(contact.administrativeArea) ||
        contact.administrativeArea ||
        city ||
        "Riyadh"
    ).trim();

    const lines = Array.isArray(contact.addressLines) ? contact.addressLines : [];
    const rawParts = [contact.subLocality, ...lines, contact.postalCode]
      .map((part) => String(part || "").trim())
      .filter(Boolean);

    // Avoid repeating city name if subLocality equals locality
    const dedupedParts = rawParts.filter(
      (part, idx) =>
        idx === rawParts.findIndex((p) => p.toLowerCase() === part.toLowerCase()) &&
        part.toLowerCase() !== city.toLowerCase()
    );

    building = dedupedParts.join(", ") || city;

    // Extract optional 8-char Saudi SPL Short National Address (e.g. RCTB4359) if present
    const combinedText = [contact.subLocality, ...lines, contact.postalCode]
      .filter(Boolean)
      .join(" ");
    const snaMatch = combinedText.match(/\b([A-Za-z]{4}\d{4})\b/);
    if (snaMatch) {
      shortNationalAddress = snaMatch[1].toUpperCase();
    }
  } else {
    city = String(fallbackBilling?.area || "Riyadh").trim();
    province = String(fallbackBilling?.province || "Riyadh").trim();
    building = String(fallbackBilling?.building || "Digital Delivery").trim();
  }

  // 2. Customer Name (split single-field full names cleanly; fallback last_name to "-" for single-word names)
  let rawFirst = String(contact.givenName || fallbackBilling?.first_name || "").trim();
  let rawLast = String(contact.familyName || fallbackBilling?.last_name || "").trim();

  if (!rawFirst && rawLast) {
    rawFirst = rawLast;
    rawLast = "";
  }

  if (!rawFirst) {
    return {
      ok: false,
      errorType: "shippingContactInvalid",
      appleField: "name",
      messageKey: "applePayNameRequired",
    };
  }

  let firstName = rawFirst;
  let lastName = rawLast;
  if (!lastName && firstName.includes(" ")) {
    const parts = firstName.split(/\s+/);
    firstName = parts[0];
    lastName = parts.slice(1).join(" ");
  }
  if (!lastName) {
    lastName = "-";
  }

  // 3. Email Address
  const email = String(contact.emailAddress || fallbackBilling?.email || "").trim();
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return {
      ok: false,
      errorType: "shippingContactInvalid",
      appleField: "emailAddress",
      messageKey: "applePayEmailInvalid",
    };
  }

  // 4. Saudi Mobile Number (05XXXXXXXX)
  const mobile = normalizeSaudiMobile(contact.phoneNumber || fallbackBilling?.mobile || "");
  if (!/^05\d{8}$/.test(mobile)) {
    return {
      ok: false,
      errorType: "shippingContactInvalid",
      appleField: "phoneNumber",
      messageKey: "applePayPhoneInvalid",
    };
  }

  return {
    ok: true,
    address: {
      first_name: firstName,
      last_name: lastName,
      email,
      mobile,
      country: "KSA",
      area: city,
      building,
      building_name: "",
      province,
      short_national_address: shortNationalAddress,
    },
  };
}
