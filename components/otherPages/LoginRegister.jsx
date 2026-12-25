// LOGIN & REGISTER MODULE
"use client";
import { safeBtoa, safeAtob } from '@/lib/base64';
import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { useUser } from "@/context/UserContext";

export default function LoginRegister() {
    const locale = useLocale();
    const t = useTranslations("Account");
    // Backend messages are English-only â€” on Arabic pages show our own translated message
    const srv = (msg, key) => (locale === "ar" || !msg ? t(key) : msg);
    const router = useRouter();
    const searchParams = useSearchParams();
    // Return to where the customer came from (e.g. checkout). Same-site paths only.
    const getRedirect = () => {
        const r = searchParams.get("redirect");
        return r && r.startsWith("/") && !r.startsWith("//") ? r : null;
    };
    const [activeTab, setActiveTab] = useState("login");

    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(null);

    const [registerStep, setRegisterStep] = useState(1);
    const [otp, setOtp] = useState("");
    const [customerId, setCustomerId] = useState(null);

    const [regName, setRegName] = useState("");
    const [regEmail, setRegEmail] = useState("");
    const [regMobile, setRegMobile] = useState("");
    const [regPassword, setRegPassword] = useState("");

    const [mobile, setMobile] = useState("");
    const [hasMounted, setHasMounted] = useState(false);

    const { setIsLoggedIn } = useUser();

    useEffect(() => {
        setHasMounted(true);
    }, []);

    useEffect(() => {
        if (!hasMounted) return;
        const token = localStorage.getItem("user");
        if (token) {
            router.replace(`/${locale}/account_dashboard`);
        }
    }, [hasMounted, router, locale]);

    useEffect(() => {
        const tabParam = searchParams.get("tab");
        if (tabParam === "register") {
            setActiveTab("register");
        } else {
            setActiveTab("login");
        }
    }, [searchParams]);

    const validateMobile = (event) => {
        const { value } = event.currentTarget;
        setMobile(value);
    };

    async function onRegister(event) {
        event.preventDefault();
        setIsLoading(true);
        if (regMobile === "") {
            setError(t("errMobileRequired"));
            setSuccess(null);
            setIsLoading(false);
            return;
        }
        const regex = /^\d{10}$/;
        if (!regex.test(regMobile)) {
            setError(t("errMobileInvalid"));
            setSuccess(null);
            setIsLoading(false);
            return;
        }

        setError(null);
        setSuccess(null);

        try {
            const formData = new FormData();
            formData.append("name", regName);
            formData.append("email", regEmail);
            formData.append("mobile", regMobile);
            formData.append("password", regPassword);

            const response = await fetch(
                `${process.env.NEXT_PUBLIC_API_URL}api/signup`,
                {
                    method: "POST",
                    body: formData,
                }
            );

            if (!response.ok) {
                throw new Error(t("submitFailed"));
            }

            const data = await response.json();
            if (data.message.split(" ")[0] !== "OTP") {
                setError(srv(data.message, "errRegisterFailed"));
                setSuccess(null);
            } else {
                setSuccess(srv(data.message, "otpSentTo"));
                setError(null);
                setCustomerId(data?.data?.id || null);
                setRegisterStep(2); // move to OTP step

                // --- OTP BYPASS START ---
                // Instead of moving to step 2, we now directly call the verifyOTP endpoint
                // with a hardcoded OTP. This effectively bypasses the user-facing verification step.
                // NOTE: This assumes your backend accepts a default OTP like "123456" for development/testing.
                // setSuccess("Registration successful, logging you in...");

                // const verifyResponse = await fetch(
                //     `${process.env.NEXT_PUBLIC_API_URL}api/verifyOTP`,
                //     {
                //         method: "POST",
                //         headers: { "Content-Type": "application/json" },
                //         body: JSON.stringify({
                //             name: regName.trim(),
                //             email: regEmail.trim(),
                //             mobile: regMobile.trim(),
                //             password: regPassword.trim(),
                //             otp: "123456", // Hardcoded OTP for bypass
                //             flag: "signup",
                //         }),
                //     }
                // );
                
                // const verifyData = await verifyResponse.json();

                // if (!verifyResponse.ok || !verifyData.message?.toLowerCase().includes("customer")) {
                //     throw new Error(verifyData.message || "Auto-verification failed. Your account may have been created. Please try to log in.");
                // }
                
                // // If verification is successful, log the user in
                // setSuccess("Account created and verified successfully. Redirecting...");
                // localStorage.setItem("token", verifyData.access_token);
                // localStorage.setItem("user", safeBtoa(JSON.stringify(verifyData.data)));
                // setTimeout(
                //     () =>
                //         (window.location.href = `/${locale}/account_dashboard`),
                //     1000
                // );
                // --- OTP BYPASS END ---
            }
        } catch (error) {
            setError(error.message);
            console.error(error);
        } finally {
            setIsLoading(false);
        }
    }

    async function onVerifyOtp(event) {
        event.preventDefault();
        setIsLoading(true);
        setError(null);
        setSuccess(null);

        try {
            const response = await fetch(
                `${process.env.NEXT_PUBLIC_API_URL}api/verifyOTP`,
                {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        name: regName.trim(),
                        email: regEmail.trim(),
                        mobile: regMobile.trim(),
                        password: regPassword.trim(),
                        otp: otp.trim(),
                        flag: "signup",
                    }),
                }
            );

            const data = await response.json();
            if (!data.message?.toLowerCase().includes("customer")) {
                setError(srv(data.message, "errInvalidOtp"));
                setSuccess(null);
            } else {
                setSuccess(t("accountVerified"));
                localStorage.setItem("token", data.access_token);
                localStorage.setItem("user", safeBtoa(JSON.stringify(data.data)));
                // setTimeout(
                //     () =>
                //         (window.location.href = `/${locale}/account_dashboard`),
                //     1000
                // );
                router.push(getRedirect() || `/${locale}/account_dashboard`);
            }
        } catch (error) {
            setError(error.message);
        } finally {
            setIsLoading(false);
        }
    }

    async function onLogin(event) {
        event.preventDefault();
        setIsLoading(true);
        if (mobile === "") {
            setError(t("errMobileRequired"));
            setSuccess(null);
            setIsLoading(false);
            return;
        }
        const regex = /^\d{10}$/;
        if (!regex.test(mobile)) {
            setError(t("errMobileInvalid"));
            setSuccess(null);
            setIsLoading(false);
            return;
        }

        setError(null);
        setSuccess(null);

        try {
            const formData = new FormData(event.currentTarget);
            const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}api/signin`,
                { method: "POST", body: formData, }
            );

            if (!response.ok) {
                throw new Error(t("submitFailed"));
            }

            const data = await response.json();
            if (data.message.split(" ")[0] !== "Login") {
                setError(srv(data.message, "errLoginFailed"));
                setSuccess(null);
            } else {
                setSuccess(srv(data.message, "loginSuccess"));
                setError(null);
                localStorage.setItem("token", data.access_token);
<<<<<<< HEAD
                localStorage.setItem("user", safeBtoa(JSON.stringify(data.data)));

                const defaultAddr = data?.data?.addresses?.find((addr) => addr.is_default);

                if (defaultAddr) {
                    localStorage.setItem("address", safeBtoa(JSON.stringify({ id: defaultAddr.id, name: defaultAddr.name, email: defaultAddr.email, phone: defaultAddr.phone, state: defaultAddr.state, city: defaultAddr.city, address: defaultAddr.address, customer_id: defaultAddr.customer_id, short_national_address: defaultAddr.short_national_address, is_default: 1, })));
                }
=======
                localStorage.setItem("user", btoa(JSON.stringify(data.data)));
                localStorage.removeItem("address");
>>>>>>> saad
                setIsLoggedIn(true);
                // setTimeout(() => (window.location.href = "/"), 1000);
                router.push(getRedirect() || `/${locale}`);
            }
        } catch (error) {
            setError(error.message);
            console.error(error);
        } finally {
            setIsLoading(false);
        }
    }

    return (
        <section className="login-register container">
            <h2 className="d-none">{t("pageLogin")}</h2>

            <ul className="nav nav-tabs mb-5" role="tablist">
                <li className="nav-items" role="presentation">
                    <button type="button" className={`border-0 bg-transparent nav-links nav-link_underscore ${activeTab === "login" ? "active" : ""}`} onClick={() => setActiveTab("login")}>
                        {t("login")}
                    </button>
                </li>
                <li className="nav-items" role="presentation">
                    <button type="button" className={`border-0 bg-transparent nav-links nav-link_underscore ${activeTab === "register" ? "active" : ""}`} onClick={() => setActiveTab("register")}>
                        {t("register")}
                    </button>
                </li>
            </ul>

            <div className="tab-content pt-2">
                {/* Login Tab */}
                <div className={`tab-pane fade ${activeTab === "login" ? "show active" : ""}`}>
                    {error ? ( <div style={{ color: "red" }}>{error}</div> ) : ( <div style={{ color: "green" }}> {success}</div> )}
                    <div className="pb-3"></div>

                    <form onSubmit={onLogin} className="needs-validation">
                        <div className="form-floating mb-3">
                            <input  name="mobile" type="number" min="0" className="form-control form-control_gray " placeholder={t("mobileLabel")} onChange={validateMobile} required />
                            <label>{t("mobileLabel")}</label>
                        </div>

                        <div className="form-floating mb-3">
                            <input name="password" type="password" className="form-control form-control_gray" placeholder="********" required />
                            <label>{t("passwordLabel")}</label>
                        </div>

                        <button className="btn btn-primary w-100 text-uppercase" type="submit" disabled={isLoading}>
                            {isLoading ? t("loadingBtn") : t("login")}
                        </button>
                        <div className="d-flex align-items-center mb-3 pb-2">
                            <div className="form-check mb-0">
                                <input name="remember" className="form-check-input form-check-input_fill" type="checkbox" defaultValue="" />
                                <label className="form-check-label text-secondary"> {t("rememberMe")} </label>
                            </div>
                            <Link href={`/${locale}/reset_password`} className="btn-text ms-auto" > {t("lostPassword")} </Link>
                        </div>

                        <div className="customer-option mt-4 text-center">
                            <span className="text-secondary"> {t("noAccount")} </span>{" "}
                            <button type="button" className={`border-0 bg-transparent btn-text js-show-register ${activeTab === "register" ? "active" : ""}`} onClick={() => setActiveTab("register")} 
                            >
                                {t("createAccount")}
                            </button>
                        </div>
                    </form>
                </div>

                {/* Register Tab */}
                <div className={`tab-pane fade ${activeTab === "register" ? "show active" : ""}`}>
                    {error ? ( <div style={{ color: "red" }}>{error}</div> ) : ( <div style={{ color: "green" }}>{success}</div> )}
                    <div className="pb-3"></div>

                    {registerStep === 1 && (
                        <form onSubmit={onRegister} className="needs-validation" >
                            <div className="form-floating mb-3">
                                <input name="name" type="text" className="form-control form-control_gray" placeholder={t("fullName")} value={regName} onChange={(e) => setRegName(e.target.value)} required />
                                <label>{t("fullName")}</label>
                            </div>

                            <div className="form-floating mb-3">
                                <input name="email" type="email" className="form-control form-control_gray" placeholder={t("emailLabel")} value={regEmail} onChange={(e) => setRegEmail(e.target.value)} required />
                                <label>{t("emailLabel")}</label>
                            </div>

                            <div className="form-floating mb-3">
                                <input name="mobile" type="number" className="form-control form-control_gray" placeholder={t("mobileLabel")} value={regMobile} onChange={(e) => setRegMobile(e.target.value) } required />
                                <label>{t("mobileLabel")}</label>
                            </div>

                            <div className="form-floating mb-3">
                                <input
                                    name="password"
                                    type="password"
                                    className="form-control form-control_gray"
                                    placeholder="********"
                                    value={regPassword}
                                    onChange={(e) =>
                                        setRegPassword(e.target.value)
                                    }
                                    required
                                />
                                <label>{t("passwordLabel")}</label>
                            </div>

                            <p className="mb-3">
                                {t("privacyText")}
                            </p>

                            <button
                                className="btn btn-primary w-100 text-uppercase"
                                type="submit"
                                disabled={isLoading}
                            >
                                {isLoading ? t("sendingOtp") : t("register")}
                            </button>
                        </form>
                    )}

                    {registerStep === 2 && (
                        <form onSubmit={onVerifyOtp}>
                            <div className="form-floating mb-3">
                                <input
                                    name="otp"
                                    type="text"
                                    className="form-control form-control_gray"
                                    placeholder={t("otpLabel")}
                                    value={otp}
                                    onChange={(e) => setOtp(e.target.value)}
                                    required
                                />
                                <label>{t("otpLabel")}</label>
                            </div>

                            <div className="d-flex gap-2">
                                <button
                                    type="button"
                                    className="btn btn-secondary text-white w-50"
                                    onClick={() => setRegisterStep(1)}
                                    disabled={isLoading}
                                >
                                    {t("changeMobile")}
                                </button>
                                <button
                                    type="submit"
                                    className="btn btn-primary w-50"
                                    disabled={isLoading || !otp.trim()}
                                >
                                    {isLoading ? t("verifying") : t("verifyOtp")}
                                </button>
                            </div>
                        </form>
                    )}
                </div>
            </div>
        </section>
    );
}
