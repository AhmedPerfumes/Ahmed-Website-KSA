"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";

export default function FeedbackForm({ orderId = null, customerName = "Guest" }) {
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
<<<<<<< HEAD
  const [error, setError] = useState("");
  const t = useTranslations("Feedback");

  const activeRating = hoverRating || rating;

  const handleStarClick = (star) => {
    setRating(star);
    setHoverRating(0);
    if (error) setError("");
  };
=======
>>>>>>> saad

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (rating === 0) {
      setError(t("errRating"));
      return;
    }

    setSubmitting(true);

    try {
<<<<<<< HEAD
      const baseUrl = (process.env.NEXT_PUBLIC_API_URL || "https://adminksa.ahmedalmaghribi.com/public/").replace(/\/+$/, "");
      const response = await fetch(`${baseUrl}/api/submitReview`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Accept": "application/json",
        },
        body: JSON.stringify({
          order_id: orderId || null,
          customer_name: customerName || "Guest",
          star: rating,
          comment: message.trim(),
        }),
      });
=======
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}api/submitReview`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            order_id: orderId,
            customer_name: customerName,
            star: rating,
            comment: message,
          }),
        }
      );
>>>>>>> saad

      if (response.ok) {
        setSubmitted(true);
      } else {
        try {
          const data = await response.json();
          setError(data.message || t("errSubmit"));
        } catch {
          setError(t("errSubmit"));
        }
      }
<<<<<<< HEAD
    } catch (err) {
      console.error("Feedback submit error:", err);
      setError(t("errNetwork"));
=======
    } catch {
      alert("Network error. Please try again.");
>>>>>>> saad
    } finally {
      setSubmitting(false);
    }
  };

  // Success State
  if (submitted) {
    return (
<<<<<<< HEAD
      <div className="container my-4">
        <div
          className="mx-auto text-center p-4 p-md-5 rounded-4 shadow-sm"
          style={{
            maxWidth: "580px",
            background: "linear-gradient(180deg, #FAF8F5 0%, #FFFFFF 100%)",
            border: "1px solid #EAE5DC",
          }}
        >
          <div
            className="d-inline-flex align-items-center justify-content-center mb-3 rounded-circle"
            style={{
              width: "64px",
              height: "64px",
              backgroundColor: "rgba(185, 161, 107, 0.15)",
              color: "#B9A16B",
            }}
          >
            <svg
              width="32"
              height="32"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polyline points="20 6 9 17 4 12" />
            </svg>
          </div>
          <h4 className="fw-bold mb-2" style={{ color: "#222" }}>
            {t("doneTitle")}
          </h4>
          <p className="text-muted mb-3" style={{ fontSize: "14px" }}>
            {t("doneText")}
          </p>
          <div className="d-flex justify-content-center align-items-center gap-1">
            {[1, 2, 3, 4, 5].map((star) => (
              <svg
                key={star}
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill={star <= rating ? "#B9A16B" : "#E2DDD5"}
              >
                <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
              </svg>
            ))}
          </div>
=======
      <div className="container mt-5 text-center">
        <div className="alert alert-success">
          Thank you for rating your website experience!
>>>>>>> saad
        </div>
      </div>
    );
  }

  return (
<<<<<<< HEAD
    <div className="container my-4">
      <div
        className="card border-0 shadow-sm mx-auto overflow-hidden rounded-4"
        style={{
          maxWidth: "580px",
          backgroundColor: "#FFFFFF",
          border: "1px solid #EAE5DC",
          boxShadow: "0 10px 30px rgba(0, 0, 0, 0.04)",
        }}
      >
        {/* Top Gold Accent Line */}
        <div
          style={{
            height: "4px",
            background: "linear-gradient(90deg, #D4AF37 0%, #B9A16B 50%, #E5C07A 100%)",
          }}
        />

        <div className="card-body p-4 p-md-5">
          {/* Header */}
          <div className="text-center mb-4">
            <span
              className="badge text-uppercase px-3 py-1 mb-2"
              style={{
                backgroundColor: "rgba(185, 161, 107, 0.12)",
                color: "#987e46",
                fontSize: "11px",
                letterSpacing: "1px",
                fontWeight: 600,
              }}
            >
              {t("badge")}
            </span>
            <h4 className="fw-bold mb-1" style={{ color: "#222" }}>
              {t("title")}
            </h4>
            <p className="text-muted mb-0" style={{ fontSize: "14px" }}>
              {t("subtitle")}
            </p>
          </div>

          {/* Error Message Alert */}
          {error && (
            <div
              className="alert alert-danger py-2 px-3 text-center mb-3 rounded-3"
              style={{ fontSize: "13px" }}
              role="alert"
            >
              ⚠️ {error}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            {/* Star Rating Section */}
            <div
              className="text-center p-3 mb-4 rounded-3"
              style={{
                backgroundColor: "#FAF8F5",
                border: "1px solid #F0ECE4",
              }}
            >
              <label className="form-label d-block fw-semibold mb-2" style={{ color: "#333", fontSize: "14px" }}>
                {t("rateLabel")} <span style={{ color: "#B9A16B" }}>*</span>
              </label>

              {/* Interactive SVG Star Buttons */}
              <div
                className="d-flex justify-content-center align-items-center gap-1 my-1"
                role="radiogroup"
                aria-label={t("starsAria")}
              >
                {[1, 2, 3, 4, 5].map((star) => {
                  const isFilled = star <= activeRating;
                  return (
                    <button
                      type="button"
                      key={star}
                      onClick={() => handleStarClick(star)}
                      onMouseEnter={() => setHoverRating(star)}
                      onMouseLeave={() => setHoverRating(0)}
                      aria-label={t("starAria", { count: star })}
                      style={{
                        background: "none",
                        border: "none",
                        padding: "6px 8px",
                        cursor: "pointer",
                        outline: "none",
                        transform: isFilled ? "scale(1.15)" : "scale(1)",
                        transition: "transform 0.15s ease",
                        touchAction: "manipulation",
                      }}
                    >
                      <svg
                        width="38"
                        height="38"
                        viewBox="0 0 24 24"
                        fill={isFilled ? "#B9A16B" : "#E2DDD5"}
                        stroke={isFilled ? "#A3874B" : "#D0C9BF"}
                        strokeWidth="1.2"
                        style={{
                          filter: isFilled
                            ? "drop-shadow(0 2px 4px rgba(185, 161, 107, 0.35))"
                            : "none",
                          transition: "fill 0.2s ease, stroke 0.2s ease",
                        }}
                      >
                        <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                      </svg>
                    </button>
                  );
                })}
              </div>

              {/* Dynamic Rating Label */}
              <div
                className="fw-medium mt-1"
                style={{
                  fontSize: "13px",
                  color: activeRating > 0 ? "#987e46" : "#888888",
                  minHeight: "20px",
                  transition: "color 0.2s ease",
                }}
              >
                {activeRating > 0 ? t(`r${activeRating}`) : t("tapToRate")}
              </div>
            </div>

            {/* Comments Textarea */}
            <div className="mb-4">
              <label
                htmlFor="feedbackMessage"
                className="form-label fw-semibold mb-2"
                style={{ color: "#444", fontSize: "13px" }}
              >
                {t("commentLabel")} <span className="text-muted fw-normal">{t("optional")}</span>
              </label>
=======
    <div className="container">
      <div
        className="card shadow-sm mx-auto"
        style={{ maxWidth: "600px" }}
      >
        <div className="card-body text-center">
          {/* Title */}
          <h4 className="section-paragraph mb-2">
            Rate Your Website Experience
          </h4>

          {/* Subtitle */}
          <p className="text-muted mb-4">
            This feedback is about your experience using our website —
            not the product itself.
          </p>

          <form onSubmit={handleSubmit}>
            {/* Star Rating */}
            <div className="mb-4">
              <p className="fw-semibold mb-2">
                How was your experience using our website?
              </p>

              <div className="d-flex justify-content-center">
                {[1, 2, 3, 4, 5].map((star) => (
                  <span
                    key={star}
                    onClick={() => setRating(star)}
                    onMouseEnter={() => setHoverRating(star)}
                    onMouseLeave={() => setHoverRating(0)}
                    style={{
                      fontSize: "2.2rem",
                      color:
                        star <= (hoverRating || rating)
                          ? "#ffc107"
                          : "#e4e5e9",
                      cursor: "pointer",
                      transition: "color 0.2s ease",
                      marginRight: "6px",
                    }}
                  >
                    ★
                  </span>
                ))}
              </div>
            </div>

            {/* Text Area */}
            <div className="mb-4">
              <h5 className="section-paragraph mb-2">
                Tell us about your experience using our website
              </h5>

>>>>>>> saad
              <textarea
                className="form-control"
                id="feedbackMessage"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                rows={4}
<<<<<<< HEAD
                placeholder={t("placeholder")}
                style={{
                  fontSize: "14px",
                  borderColor: "#E2DDD5",
                  borderRadius: "10px",
                  padding: "12px 14px",
                  boxShadow: "none",
                }}
                onFocus={(e) => (e.target.style.borderColor = "#B9A16B")}
                onBlur={(e) => (e.target.style.borderColor = "#E2DDD5")}
=======
                placeholder="Example: Was the website easy to use? Was checkout smooth?"
                required
>>>>>>> saad
              />
            </div>

            {/* Submit Button */}
<<<<<<< HEAD
            <div className="d-flex flex-column align-items-center">
              <button
                type="submit"
                disabled={submitting}
                className="btn text-uppercase fw-semibold rounded-pill px-5 py-3 w-100"
                style={{
                  backgroundColor: "#B9A16B",
                  borderColor: "#B9A16B",
                  color: "#FFFFFF",
                  fontSize: "14px",
                  letterSpacing: "0.8px",
                  boxShadow: "0 6px 18px rgba(185, 161, 107, 0.35)",
                  transition: "all 0.25s ease",
                  cursor: submitting ? "not-allowed" : "pointer",
                  opacity: submitting ? 0.75 : 1,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "8px",
                }}
                onMouseEnter={(e) => {
                  if (!submitting) {
                    e.currentTarget.style.backgroundColor = "#987e46";
                    e.currentTarget.style.boxShadow = "0 8px 22px rgba(185, 161, 107, 0.45)";
                  }
                }}
                onMouseLeave={(e) => {
                  if (!submitting) {
                    e.currentTarget.style.backgroundColor = "#B9A16B";
                    e.currentTarget.style.boxShadow = "0 6px 18px rgba(185, 161, 107, 0.35)";
                  }
                }}
=======
            <div className="d-flex justify-content-center">
              <button
                type="submit"
                className="btn-rounded btn-link_lg text-uppercase fw-medium"
                disabled={submitting || rating === 0 || !message.trim()}
>>>>>>> saad
              >
                {submitting ? (
                  <>
                    <span
                      className="spinner-border spinner-border-sm"
                      role="status"
                      aria-hidden="true"
                    />
                    <span>{t("submitting")}</span>
                  </>
                ) : (
                  <span>{t("submit")}</span>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}