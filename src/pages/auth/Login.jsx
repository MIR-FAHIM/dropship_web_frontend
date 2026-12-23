import React, { useEffect, useState } from "react";
import { LogIn, Eye, EyeOff, ArrowRight } from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";
import { useNavigate, Link, useLocation } from "react-router-dom";
import { useLoginMutation } from "../../redux/features/auth";
import { saveToLocalstorage } from "../../utils/localstorage.utils";
import { useDispatch } from "react-redux";
import { setToken } from "../../redux/slices/authSlice";
import { toast } from "sonner";
import AccountActivationModal from "../../components/shared/AccountActivationModal";
import { clearAuthNotice, readAuthNotice } from "../../utils/authNotice";
import { parseLoginIdentifier } from "../../utils/loginIdentifier";
import { clearPendingTakeCare, isTakeCarePath, pendingTakeCare } from "../../utils/takeCareLink";
import TakeCareWelcome from "../../components/takecare/TakeCareWelcome";
import {
  getRememberMe,
  getRememberedEmail,
  getRememberedPolicyAgreed,
  loadSavedLogin,
  rememberLogin,
} from "../../utils/savedLogin.utils";

const SUPPORT_NUMBER = "01941606310";
const LOGIN_SUPPORT_URL = `https://wa.me/88${SUPPORT_NUMBER}?text=${encodeURIComponent("আমি ResellerBrain-এ লগইন করতে পারছি না। দয়া করে সাহায্য করবেন?")}`;

const isActivationRequired = (dataOrMsg) => {
  if (!dataOrMsg) return false;
  if (typeof dataOrMsg === "object") {
    const msg = dataOrMsg?.message || "";
    if (isActivationRequired(msg)) return true;
    if (dataOrMsg?.status === "failed" && isActivationRequired(msg)) return true;
    return false;
  }
  const str = String(dataOrMsg).toLowerCase();
  return (
    str.includes("activate your account") ||
    str.includes("activate account") ||
    str.includes("account activation") ||
    str.includes("need to activate")
  );
};

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const [showPassword, setShowPassword] = useState(false);
  // Remembered from the last login on this browser (the password lives in the browser's password manager).
  const [agreedToPolicy, setAgreedToPolicy] = useState(() => getRememberedPolicyAgreed());
  const [rememberMe, setRememberMe] = useState(() => getRememberMe());
  const [formData, setFormData] = useState({
    email: location.state?.email || getRememberedEmail(),
    password: "",
  });

  // Fill email + password from the browser's saved login, if the user saved one.
  useEffect(() => {
    let cancelled = false;
    loadSavedLogin().then((saved) => {
      if (cancelled || !saved) return;
      setFormData((prev) => ({
        email: prev.email || saved.email,
        password: prev.password || (!prev.email || prev.email === saved.email ? saved.password : ""),
      }));
    });
    return () => {
      cancelled = true;
    };
  }, []);
  const [loginFunc, { isLoading }] = useLoginMutation();
  const [activationModalOpen, setActivationModalOpen] = useState(false);
  const [activationMessage, setActivationMessage] = useState("");
  // Set when the API signed this user out (expired / revoked login): show why, and go back after login.
  const [authNotice] = useState(() => readAuthNotice());
  const [formError, setFormError] = useState("");

  // Page to open after login: the one that asked for the login, or a Take Care link opened earlier
  // on this browser (kept through registration and password reset).
  const backTo =
    (location.state?.from?.pathname ? location.state.from.pathname + (location.state.from.search || "") : null) ||
    authNotice?.from ||
    pendingTakeCare();
  const forTakeCare = isTakeCarePath(backTo);

  useEffect(() => {
    if (authNotice?.message) {
      toast.error(authNotice.message, { id: "auth-session-expired", duration: 6000 });
    }
    clearAuthNotice();
  }, [authNotice]);

  useEffect(() => {
    if (location.state?.email) {
      setFormData((prev) => ({ ...prev, email: location.state.email }));
    }

    if (location.state?.passwordReset) {
      toast.success("Password reset successfully. Please login with your new password.");
      window.history.replaceState({}, document.title);
    }
  }, [location.state]);

  const handleChange = (e) => {
    setFormError("");
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError("");
    const identifier = parseLoginIdentifier(formData.email);
    if (!identifier) {
      setFormError("সঠিক ইমেইল অথবা মোবাইল নম্বর দিন (যেমন: 017XXXXXXXX)।");
      return;
    }
    try {
      const loginPayload = {
        ...identifier,
        // Only matters when several accounts share this phone number.
        ...(identifier.phone ? { account_type: "dropshipper" } : {}),
        password: formData.password,
        remember: rememberMe,
      };
      const res = await loginFunc(loginPayload).unwrap();
      if (res?.status === "failed") {
        if (isActivationRequired(res)) {
          setActivationMessage(res?.message || "You need to activate your account");
          setActivationModalOpen(true);
          return;
        }
        toast.error(res?.message || "লগইন ব্যর্থ হয়েছে!");
        return;
      }

      // Remember email + policy tick, and offer the password to the browser's password manager.
      await rememberLogin({ remember: rememberMe, email: formData.email.trim(), password: formData.password });

      const token = res.data?.token;
      const user = res.data?.user;
      const userId = user?.id;

      dispatch(setToken({ token, user, userId }));
      saveToLocalstorage("token", token);
      saveToLocalstorage("userId", userId);
      if (user) {
        saveToLocalstorage("user", user);
      }

      toast.success(res?.message || "লগইন সফল হয়েছে!");

      const isMarketer = user?.user_type === "marketer" || user?.role === "marketer";
      clearPendingTakeCare();
      const destination =
        (!isMarketer && backTo) ||
        (isMarketer
          ? "/marketer-panel"
          : user?.user_type === "dropshipper"
          ? "/app/dashboard-new"
          : "/");
      navigate(destination, { replace: true });
    } catch (err) {
      const errorData = err?.data || err;
      if (isActivationRequired(errorData) || isActivationRequired(err?.message)) {
        const msg = errorData?.message || err?.message || "You need to activate your account";
        setActivationMessage(msg);
        setActivationModalOpen(true);
        return;
      }
      if (err?.status === 401) {
        setFormError("ইমেইল/মোবাইল নম্বর অথবা পাসওয়ার্ড ভুল হয়েছে। আবার চেষ্টা করুন।");
        return;
      }
      toast.error(errorData?.message || "লগইন ব্যর্থ হয়েছে!");
    }
  };

  return (
    <>
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-teal-50 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className={`text-center ${forTakeCare ? "mb-4" : "mb-8"}`}>
          <h1
            className="text-3xl font-bold text-[#158E72] cursor-pointer"
            onClick={() => navigate("/")}
          >
            ResellerBrain
          </h1>
          <p className="mt-2 text-gray-500 text-sm">আপনার অ্যাকাউন্টে লগইন করুন</p>
        </div>

        {forTakeCare && <TakeCareWelcome className="mb-4" />}

        {/* Card */}
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-8">
          {/* Header */}
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center">
              <LogIn className="w-5 h-5 text-[#158E72]" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-800">লগইন</h2>
              <p className="text-xs text-gray-500">আপনার অ্যাকাউন্টে প্রবেশ করুন</p>
            </div>
          </div>

          {/* Form */}
          {authNotice?.message && (
            <p role="alert" lang="bn" className="mb-5 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-900">
              {authNotice.message}
            </p>
          )}
          <form onSubmit={handleSubmit} className="space-y-5" autoComplete="on">
            {/* Email */}
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1.5">
                ইমেইল অথবা মোবাইল নম্বর
              </label>
              <input
                id="email"
                type="text"
                name="email"
                autoComplete="username"
                autoCapitalize="none"
                spellCheck={false}
                value={formData.email}
                onChange={handleChange}
                required
                placeholder="ইমেইল বা 017XXXXXXXX"
                className="w-full px-4 py-3 rounded-lg border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#158E72] focus:border-transparent transition"
              />
            </div>

            {/* Password */}
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1.5">
                পাসওয়ার্ড
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  name="password"
                  autoComplete="current-password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                  placeholder="আপনার পাসওয়ার্ড দিন"
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#158E72] focus:border-transparent transition pr-12"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? (
                    <EyeOff className="w-5 h-5" />
                  ) : (
                    <Eye className="w-5 h-5" />
                  )}
                </button>
              </div>
            </div>

            {/* Remember Me & Forgot password */}
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="rememberMe" className="flex items-center gap-2 cursor-pointer text-gray-600 hover:text-gray-800 select-none">
                <input
                  type="checkbox"
                  name="rememberMe"
                  id="rememberMe"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 rounded border-gray-300 cursor-pointer accent-[#158E72]"
                />
                <span>আমাকে মনে রাখুন</span>
              </label>
              <button
                type="button"
                onClick={() => navigate("/forgot-password", { state: { email: formData.email.includes("@") ? formData.email.trim() : "" } })}
                className="text-[#158E72] hover:text-emerald-800 font-medium"
              >
                পাসওয়ার্ড ভুলে গেছেন?
              </button>
            </div>

            {/* Privacy Policy & Terms Agreement */}
            <div className="flex items-start gap-2">
              <input
                type="checkbox"
                id="agree-policy"
                checked={agreedToPolicy}
                onChange={(e) => setAgreedToPolicy(e.target.checked)}
                className="mt-0.5 w-4 h-4 rounded border-gray-300 cursor-pointer accent-[#158E72]"
              />
              <label htmlFor="agree-policy" className="text-xs text-gray-600 leading-relaxed cursor-pointer">
                আমি{" "}
                <Link
                  to="/privacy-policy"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#158E72] hover:text-emerald-800 underline font-medium"
                >
                  Privacy Policy
                </Link>
                {" "}এবং{" "}
                <Link
                  to="/terms-and-conditions"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#158E72] hover:text-emerald-800 underline font-medium"
                >
                  Terms &amp; Conditions
                </Link>
                {" "}পড়েছি এবং সম্মত আছি।
              </label>
            </div>

            {formError && (
              <p role="alert" lang="bn" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm font-medium text-red-700">
                {formError}
              </p>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={isLoading || !agreedToPolicy}
              className="w-full bg-[#158E72] text-white py-3 rounded-lg font-semibold text-sm hover:bg-emerald-700 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  লগইন করুন <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <div className="mt-5 flex items-center justify-between gap-3 rounded-lg border border-emerald-100 bg-emerald-50 px-3 py-2.5">
            <p className="text-xs leading-relaxed text-emerald-900">
              লগইন করতে সমস্যা হচ্ছে? সাহায্যের জন্য আমাদের WhatsApp-এ মেসেজ করুন।
            </p>
            <a
              href={LOGIN_SUPPORT_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="লগইন সহায়তার জন্য WhatsApp চ্যাট খুলুন"
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-emerald-200 bg-white transition hover:bg-emerald-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
            >
              <FaWhatsapp aria-hidden="true" className="h-7 w-7 text-[#128C4A]" />
            </a>
          </div>

          {/* Divider */}
          <div className="flex items-center gap-3 my-6">
            <div className="flex-1 h-px bg-gray-200" />
            <span className="text-xs text-gray-400">অথবা</span>
            <div className="flex-1 h-px bg-gray-200" />
          </div>

          {/* Register */}
          <div className="text-center">
            <p className="text-sm text-gray-600 mb-3">
              এখনো অ্যাকাউন্ট নেই?
            </p>
            <button
              onClick={() => navigate("/register")}
              className="w-full border-2 border-[#158E72] text-[#158E72] py-3 rounded-lg font-semibold text-sm hover:bg-emerald-50 transition flex items-center justify-center gap-2"
            >
              এখনই রেজিস্টার করুন <ArrowRight className="w-4 h-4" />
            </button>
            {/* Partner Portal F8: marketers apply here; admin approves */}
            <Link to="/partner/register" className="mt-3 block text-center text-xs font-semibold text-[#158E72] hover:underline">
              মার্কেটিং পার্টনার হতে চান? পার্টনার হিসেবে আবেদন করুন →
            </Link>
          </div>
        </div>

        {/* Footer */}
        <p className="text-center text-xs text-gray-400 mt-6">
          &copy; {new Date().getFullYear()} ResellerBrain। সর্বস্বত্ব সংরক্ষিত।
        </p>
      </div>
    </div>
      <AccountActivationModal
        isOpen={activationModalOpen}
        onClose={() => setActivationModalOpen(false)}
        message={activationMessage || "You need to activate your account"}
        userEmail={formData.email}
        note={forTakeCare ? "অ্যাকাউন্ট সক্রিয় হওয়ার পর এখানে লগইন করলেই Take Care ফর্মটি খুলে যাবে।" : ""}
        supportNumber={SUPPORT_NUMBER}
      />
    </>
  );
};

export default Login;
