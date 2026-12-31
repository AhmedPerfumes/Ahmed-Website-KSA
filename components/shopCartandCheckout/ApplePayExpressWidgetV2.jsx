"use client";

/**
 * Isolated v2 Apple Wallet 1-Tap Express Checkout Widget (KSA).
 *
 * Runs alongside the existing v1 ApplePayWidget without modifying v1 files or endpoints.
 * Talks exclusively to /api/v2/applePay/{config,validateMerchant,storeOrder,charge}.
 *
 * Pulls name, email, Saudi phone (05XXXXXXXX), and Saudi shipping address directly
 * from the Apple Pay sheet so both Guests (on Step 1) and Logged-in customers can
 * check out in a single tap without filling out manual form fields.
 */

import Script from "next/script";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { safeBtoa } from "@/lib/base64";
import {
  isSaudiContact,
  normalizeKsaAppleContact,
} from "@/utlis/applePayKsaAddress";

const API = process.env.NEXT_PUBLIC_API_URL;
const SDK_SRC = "https://applepay.cdn-apple.com/jsapi/1.latest/apple-pay-sdk.js";
const DEFAULT_NETWORKS = ["mada", "visa", "masterCard"];
const DEFAULT_CAPABILITIES = ["supports3DS", "supportsDebit", "supportsCredit"];

const authHeaders = () => {
  const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
  return {
    "Content-Type": "application/json",
    ...(token && { Authorization: `Bearer ${token}` }),
  };
};

const firstError = (data) => {
  const key = [
    "qtyMessage",
    "discountMessage",
    "couponMessage",
    "duplicateOrderMessage",
    "error",
    "payment_method",
    "message",
  ].find((k) => data?.[k]);
  if (!key) return null;
  return Array.isArray(data[key]) ? data[key][0] : data[key];
};

// Highest Apple Pay JS version the device supports (mada requires >= 5)
const pickVersion = () =>
  [14, 12, 10, 6, 5, 3].find((v) => {
    try {
      return window.ApplePaySession.supportsVersion(v);
    } catch {
      return false;
    }
  });

const makeAppleError = (code, contactField, text) => {
  try {
    if (typeof window !== "undefined" && typeof window.ApplePayError === "function") {
      return new window.ApplePayError(code, contactField, text);
    }
  } catch {
    // Fallback below if ApplePayError constructor is unavailable
  }
  return null;
};

function ApplePayExpressButtonEl({ clickRef, locale }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const onClick = () => clickRef.current?.();
    el.addEventListener("click", onClick);
    return () => el.removeEventListener("click", onClick);
  }, [clickRef]);

  return (
    <apple-pay-button
      ref={ref}
      buttonstyle="black"
      type="buy"
      locale={locale}
    ></apple-pay-button>
  );
}

export default function ApplePayExpressWidgetV2({
  locale,
  amount,
  subtotal = 0,
  shippingFee = 0,
  serviceFee = 0,
  cartProducts = [],
  shippingLoaded = false,
  disabled = false,
  isLoggedIn = false,
  fallbackBilling = {},
  buildOrderPayload,
  onProcessingChange,
}) {
  const tc = useTranslations("CheckoutPage");
  const router = useRouter();

  const [config, setConfig] = useState(null);
  const [canPay, setCanPay] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [message, setMessage] = useState(null);

  const busyRef = useRef(false);
  const clickRef = useRef(null);

  const checkDevice = () => {
    try {
      setCanPay(
        Boolean(
          typeof window !== "undefined" &&
            window.ApplePaySession &&
            pickVersion() &&
            window.ApplePaySession.canMakePayments()
        )
      );
    } catch {
      setCanPay(false);
    }
  };

  /* ---------- 1. Fetch isolated v2 server eligibility ---------- */
  useEffect(() => {
    setConfig(null);
    const ctrl = new AbortController();
    fetch(`${API}api/v2/applePay/config`, {
      headers: authHeaders(),
      signal: ctrl.signal,
      cache: "no-store",
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.eligible === true && data.express_enabled !== false && data.merchant_id) {
          setConfig(data);
        }
      })
      .catch(() => {
        /* fail closed: Express bar stays hidden */
      });
    return () => ctrl.abort();
  }, [isLoggedIn]);

  // Safari defines window.ApplePaySession natively before apple-pay-sdk.js finishes
  useEffect(() => {
    if (config) checkDevice();
  }, [config]);

  const setBusy = (v) => {
    busyRef.current = v;
    setProcessing(v);
    onProcessingChange?.(v);
  };

  const fail = (text) => {
    setBusy(false);
    setMessage({ type: "error", text: text || tc("applePayFailed") });
  };

  const goToResult = (orderCode) => {
    router.push(`/${locale}/shop-order-payment-complete?q=${safeBtoa(orderCode)}`);
  };

  /* ---------- 2. 1-Tap Express Apple Pay Session ---------- */
  clickRef.current = () => {
    if (busyRef.current || disabled || !config) return;
    setMessage(null);

    if (!cartProducts?.length || !shippingLoaded) {
      setMessage({ type: "error", text: tc("applePayFailed") });
      return;
    }

    const version = pickVersion();
    const totalNum = Number(amount);
    const total = totalNum.toFixed(2);
    if (!version || !(totalNum > 0)) {
      setMessage({ type: "error", text: tc("applePayFailed") });
      return;
    }

    let networks = config.supported_networks?.length
      ? config.supported_networks
      : DEFAULT_NETWORKS;
    if (version < 5) networks = networks.filter((n) => n !== "mada");

    const isDigitalOnly =
      cartProducts.length > 0 && cartProducts.every((item) => Boolean(item?.is_gift_card));

    const requiredShippingContactFields = isDigitalOnly
      ? ["name", "phone", "email"]
      : ["name", "phone", "email", "postalAddress"];

    const candidateLineItems = [
      {
        label: tc("subtotal"),
        amount: Number(subtotal || 0).toFixed(2),
        type: "final",
      },
      {
        label: tc("shipping"),
        amount: Number(shippingFee || 0).toFixed(2),
        type: "final",
      },
      ...(Number(serviceFee) > 0
        ? [
            {
              label: locale === "ar" ? "رسوم الخدمة" : "Service fee",
              amount: Number(serviceFee).toFixed(2),
              type: "final",
            },
          ]
        : []),
    ];

    const lineSum = candidateLineItems.reduce((acc, li) => acc + Number(li.amount), 0);
    const lineItems = Math.abs(lineSum - totalNum) <= 0.02 ? candidateLineItems : [];
    const totalDescriptor = {
      label: config.display_name || "Ahmed Al Maghribi",
      amount: total,
      type: "final",
    };

    let session;
    try {
      // Must execute synchronously inside the user tap gesture
      session = new window.ApplePaySession(version, {
        countryCode: config.country_code || "SA",
        currencyCode: config.currency_code || "SAR",
        supportedNetworks: networks,
        merchantCapabilities: config.merchant_capabilities?.length
          ? config.merchant_capabilities
          : DEFAULT_CAPABILITIES,
        requiredShippingContactFields,
        ...(lineItems.length ? { lineItems } : {}),
        total: totalDescriptor,
      });
    } catch {
      setMessage({ type: "error", text: tc("applePayFailed") });
      return;
    }

    setBusy(true);
    let orderCode = null;
    let chargeToken = null;
    let lastAddressHash = null;

    session.onvalidatemerchant = async (event) => {
      try {
        const res = await fetch(`${API}api/v2/applePay/validateMerchant`, {
          method: "POST",
          headers: authHeaders(),
          body: JSON.stringify({ validation_url: event.validationURL }),
        });
        const data = res.ok ? await res.json() : null;
        if (!data?.merchant_session) throw new Error("validation");
        session.completeMerchantValidation(data.merchant_session);
      } catch {
        try {
          session.abort();
        } catch {}
        fail(tc("applePayUnavailable"));
      }
    };

    session.onshippingcontactselected = (event) => {
      const S = window.ApplePaySession;
      if (!isDigitalOnly && !isSaudiContact(event.shippingContact)) {
        const saErr = makeAppleError(
          "shippingContactInvalid",
          "country",
          tc("applePaySaOnly")
        );
        if (saErr) {
          session.completeShippingContactSelection({
            newTotal: totalDescriptor,
            newLineItems: lineItems,
            errors: [saErr],
          });
        } else {
          session.completeShippingContactSelection(
            S.STATUS_INVALID_SHIPPING_POSTAL_ADDRESS,
            lineItems,
            totalDescriptor
          );
        }
        return;
      }

      try {
        session.completeShippingContactSelection({
          newTotal: totalDescriptor,
          newLineItems: lineItems,
        });
      } catch {
        session.completeShippingContactSelection(S.STATUS_SUCCESS, lineItems, totalDescriptor);
      }
    };

    session.onpaymentauthorized = async (event) => {
      const S = window.ApplePaySession;

      // 1. Validate & normalize Saudi contact details from Apple Wallet
      const normalized = normalizeKsaAppleContact(
        event.payment?.shippingContact,
        fallbackBilling,
        { requirePostalAddress: !isDigitalOnly }
      );

      if (!normalized.ok) {
        const errText = tc(normalized.messageKey);
        const sheetErr = makeAppleError(
          normalized.errorType,
          normalized.appleField,
          errText
        );
        if (sheetErr) {
          // Safari keeps the sheet open and highlights the field so the user can edit & retry
          session.completePayment({ status: S.STATUS_FAILURE, errors: [sheetErr] });
          return;
        }
        session.completePayment(S.STATUS_FAILURE);
        fail(errText);
        return;
      }

      const currentAddressHash = JSON.stringify(normalized.address);
      if (lastAddressHash && lastAddressHash !== currentAddressHash) {
        // User edited their contact/address between retries — create a fresh order
        orderCode = null;
        chargeToken = null;
      }

      // 2. Create unpaid (TRASH) order via isolated v2 endpoint
      if (!orderCode) {
        const basePayload = buildOrderPayload("applepay");
        const expressPayload = {
          ...basePayload,
          payment_method: "applepay",
          is_express: true,
          billingAddress: normalized.address,
          shippingAddress: normalized.address,
        };

        try {
          const res = await fetch(`${API}api/v2/applePay/storeOrder`, {
            method: "POST",
            headers: authHeaders(),
            body: JSON.stringify(expressPayload),
          });
          if (res.status === 401) {
            session.completePayment(S.STATUS_FAILURE);
            fail(tc("sessionExpiredLogin"));
            return;
          }
          if (res.status === 403) {
            session.completePayment(S.STATUS_FAILURE);
            fail(tc("applePayUnavailable"));
            return;
          }
          const data = await res.json().catch(() => null);
          if (!res.ok || data?.message !== "ApplePay order created" || !data.order_id) {
            session.completePayment(S.STATUS_FAILURE);
            fail(firstError(data));
            return;
          }
          orderCode = data.order_id;
          chargeToken = data.charge_token || null;
          lastAddressHash = currentAddressHash;
        } catch {
          session.completePayment(S.STATUS_FAILURE);
          fail();
          return;
        }
      }

      // 3. Charge through isolated v2 endpoint → PayTabs KSA
      let result = null;
      try {
        const res = await fetch(`${API}api/v2/applePay/charge`, {
          method: "POST",
          headers: authHeaders(),
          body: JSON.stringify({
            order_code: orderCode,
            display_total: total,
            apple_pay_token: event.payment.token,
            ...(chargeToken && { charge_token: chargeToken }),
          }),
        });
        result = await res.json().catch(() => null);
        if (!res.ok && !result?.status) {
          result = {
            status: res.status >= 500 ? "pending" : "failed",
            message: firstError(result),
          };
        }
      } catch {
        result = { status: "pending" };
      }

      if (result?.status === "success") {
        session.completePayment(S.STATUS_SUCCESS);
        setMessage({ type: "info", text: tc("applePaySuccess") });
        goToResult(orderCode);
      } else if (result?.status === "pending") {
        session.completePayment(S.STATUS_SUCCESS);
        setMessage({ type: "info", text: tc("applePayVerifying") });
        goToResult(orderCode);
      } else {
        session.completePayment(S.STATUS_FAILURE);
        fail(result?.message || tc("applePayDeclined"));
      }
    };

    session.oncancel = () => {
      setBusy(false);
      setMessage({ type: "info", text: tc("applePayCancelled") });
    };

    try {
      session.begin();
    } catch {
      fail();
    }
  };

  if (!config) return null;

  const visible = Boolean(config && canPay);

  return (
    <>
      <Script
        id="apple-pay-sdk-v2"
        src={SDK_SRC}
        strategy="afterInteractive"
        crossOrigin="anonymous"
        onReady={checkDevice}
      />

      {visible && (
        <div className="cc-express-v2">
          <div className="cc-express-v2__card">
            <div className="cc-express-v2__header">
              <span className="cc-express-v2__title">{tc("applePayTitle")}</span>
              <span className="cc-express-v2__sub">{tc("applePaySub")}</span>
            </div>

            <div
              className={`cc-applepay cc-applepay--express ${
                processing ? "cc-applepay--busy" : ""
              } ${disabled && !processing ? "cc-applepay--disabled" : ""}`}
              aria-busy={processing}
            >
              <ApplePayExpressButtonEl
                clickRef={clickRef}
                locale={locale === "ar" ? "ar-SA" : "en-US"}
              />
              {processing && (
                <div className="cc-applepay__overlay">
                  <span>{tc("processing")}</span>
                </div>
              )}
            </div>

            {message && (
              <div
                className={`cc-applepay__msg cc-applepay__msg--${message.type}`}
                role={message.type === "error" ? "alert" : "status"}
              >
                {message.text}
              </div>
            )}

            <p className="cc-express-v2__terms">
              {tc.rich("termsLine", {
                terms: (chunks) => (
                  <Link href={`/${locale}/terms`} target="_blank">
                    {chunks}
                  </Link>
                ),
                privacy: (chunks) => (
                  <Link href={`/${locale}/privacy`} target="_blank">
                    {chunks}
                  </Link>
                ),
              })}
            </p>
          </div>

          <div className="cc-express-v2__divider" role="separator">
            <span>{tc("expressOrContinue")}</span>
          </div>
        </div>
      )}
    </>
  );
}
