/* eslint-disable react/prop-types */
import { useState, useEffect } from "react";
import { Navbar, IconButton, Button } from "@material-tailwind/react";
import { Bars3Icon } from "@heroicons/react/24/outline";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { setToken } from "../../redux/slices/authSlice";
import { useTranslation } from "react-i18next";
import { FaWallet } from "react-icons/fa";
import { FaShoppingCart, FaWhatsapp, FaFacebookF, FaYoutube } from "react-icons/fa";
import { SiClaude } from "react-icons/si";

// ResellerBrain's own channels, shown as icons in the top bar.
const SOCIAL_LINKS = [
  {
    label: "WhatsApp-এ কথা বলুন",
    href: `https://wa.me/8801941606310?text=${encodeURIComponent("হাই ResellerBrain, আমার একটি প্রশ্ন ছিল।")}`,
    Icon: FaWhatsapp,
    className: "bg-[#25D366] hover:bg-[#1ebe5a]",
  },
  { label: "Facebook পেজ", href: "https://www.facebook.com/resellerbrain", Icon: FaFacebookF, className: "bg-[#1877F2] hover:bg-[#0f66d8]" },
  { label: "YouTube চ্যানেল", href: "https://www.youtube.com/@ResellerBrain", Icon: FaYoutube, className: "bg-[#FF0000] hover:bg-[#d90000]" },
];
import { useGetCartQuery } from "../../redux/features/cart"; 
import { useGetUserBalanceQuery } from "../../redux/features/order"; 
import NotificationBell from "./NotificationBell";
import { flushActivity, track } from "../../utils/activityTracker";

const CustomNavbar = ({ onMenuToggle }) => {
  const userId = localStorage.getItem("userId");
  const { data: balance, error: errorBal, isLoading: isLoadingBal } = useGetUserBalanceQuery(userId, { skip: !userId });
  const [cartCount, setCartCounts] = useState(0); // Initialize the cart count
  const [showBalance, setShowBalance] = useState(false); // State to track visibility of balance
  const dispatch = useDispatch();
  const { i18n } = useTranslation();
  const navigate = useNavigate();


  const { data, refetch } = useGetCartQuery(userId, { skip: !userId });
  // UseEffect to handle setting the cart count when data changes
  useEffect(() => {
    if (data) {
      setCartCounts(data?.data?.total_items || 0);
    }
  }, [data]);

  useEffect(() => {
    const handleCartUpdated = () => {
      if (userId) refetch();
    };

    window.addEventListener("cart-updated", handleCartUpdated);

    return () => {
      window.removeEventListener("cart-updated", handleCartUpdated);
    };
  }, [refetch, userId]);

  useEffect(() => {
  
    console.log('Balance Loaded:', balance);
  }, [balance]);

  const handleLogout = () => {
    track("auth.logout");
    flushActivity(); // send now, while the login token still exists
    dispatch(setToken({ token: null }));
  };

  const handleChangeLanguage = (lng) => {
    i18n.changeLanguage(lng); // Change language dynamically
    localStorage.setItem("language", lng); // Optionally persist language selection
  };

  const goToCart = async () => {
    if (userId) await refetch(); // Refetch cart data to ensure it's up-to-date
    if ((data?.data?.total_items || 0) > 0) {
      navigate("/app/cart"); // Navigate to the cart page if cart has items
    } else {
      alert("Your cart is empty!"); // Optionally notify the user if the cart is empty
    }
  };
  const toggleBalanceVisibility = () => {
    setShowBalance(!showBalance); // Toggle balance visibility
  };

  const languageSwitcher = (
    <div className="flex items-center gap-1">
      <button
        onClick={() => handleChangeLanguage('en')}
        className="bg-blue-500 text-white px-2 py-1 rounded-md text-xs lg:text-sm"
      >
        EN
      </button>
      <button
        onClick={() => handleChangeLanguage('bd')}
        className="bg-green-500 text-white px-2 py-1 rounded-md text-xs lg:text-sm"
      >
        বাং
      </button>
    </div>
  );

  return (
    <>
    <Navbar className="sticky top-0 z-[499] max-w-full rounded-none h-[60px] lg:h-[80px] bg-opacity-100 bg-white px-0 opacity-100">
      <div className="flex items-center justify-between text-blue-gray-900 h-full px-3 lg:px-4 gap-2">
        {/* Mobile hamburger button */}
        <IconButton
          variant="text"
          className="h-8 w-8 text-inherit hover:bg-transparent focus:bg-transparent active:bg-transparent lg:hidden flex-shrink-0"
          ripple={false}
          onClick={onMenuToggle}
        >
          <Bars3Icon className="h-6 w-6" strokeWidth={2} />
        </IconButton>

        {/* Desktop nav items */}
        <div className="hidden lg:flex items-center gap-x-5">
          {/* Account moved to the top of the sidebar (App.jsx SidebarAccount). */}
          <Button onClick={() => handleLogout()}>Logout</Button>

          {/* Balance button */}
          <Button
            onClick={toggleBalanceVisibility}
            className="flex items-center gap-2 p-3 rounded-lg bg-gradient-to-r from-green-400 via-teal-500 to-blue-500 text-white font-semibold shadow-lg hover:scale-105 transform transition-all duration-200"
          >
            <FaWallet className="text-lg" />
            {isLoadingBal ? (
              <span className="text-xl">Loading balance...</span>
            ) : errorBal ? (
              <span className="text-xl text-red-500">Error fetching balance</span>
            ) : (
              <span className="text-xl">Balance</span>
            )}
          </Button>

          {showBalance && !isLoadingBal && !errorBal && (
            <div className="text-xl mt-2">
              <span>Balance: {balance?.data?.balance?.balance ?? 0} ৳</span>
            </div>
          )}
        </div>

        {/* Right side items - always visible */}
        <div className="flex items-center gap-1 min-[360px]:gap-2 sm:gap-3 ml-auto">
          {/* WhatsApp / Facebook / YouTube, then our own Claude AI page */}
          <div className="flex items-center gap-0.5 min-[360px]:gap-1 sm:gap-1.5">
            {SOCIAL_LINKS.map(({ label, href, Icon, className }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                title={label}
                aria-label={label}
                className={`flex h-7 w-7 sm:h-9 sm:w-9 items-center justify-center rounded-full text-white shadow-sm transition hover:scale-105 ${className}`}
              >
                <Icon className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              </a>
            ))}
            <Link
              to="/app/claude-ai"
              title="Claude AI"
              aria-label="Claude AI"
              className="flex h-7 w-7 sm:h-9 sm:w-9 items-center justify-center rounded-full bg-[#D97757] text-white shadow-sm transition hover:scale-105 hover:bg-[#c6613f]"
            >
              <SiClaude className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </Link>
          </div>

          {/* Notification bell */}
          <NotificationBell viewAllPath="/app/notifications" />

          {/* Cart icon */}
          <div className="relative cursor-pointer" onClick={goToCart}>
            <FaShoppingCart className="text-2xl lg:text-4xl text-gray-700" />
            {cartCount > 0 && (
              <span className="absolute -top-1 -right-1 block w-5 h-5 text-xs bg-red-600 text-white rounded-full text-center leading-5">
                {cartCount}
              </span>
            )}
          </div>

         
         

          {/* Language switcher (phones: in the strip below, the bar has no room) */}
          <div className="hidden sm:block">{languageSwitcher}</div>

          {/* Mobile logout button */}
          <Button
            onClick={() => handleLogout()}
            className="lg:hidden shrink-0 text-xs px-2 py-1"
            size="sm"
          >
            Logout
          </Button>
        </div>
      </div>
    </Navbar>

    {/* Smaller screens: the top bar has no room for Balance, so it sits just below it. */}
    <div className="lg:hidden sticky top-[60px] z-[498] flex items-center justify-between gap-3 border-b border-gray-100 bg-white/95 px-3 py-1.5 backdrop-blur">
      <button
        type="button"
        onClick={toggleBalanceVisibility}
        className="flex items-center gap-2 rounded-lg bg-gradient-to-r from-green-400 via-teal-500 to-blue-500 px-3 py-1.5 text-xs font-semibold text-white shadow"
      >
        <FaWallet className="text-sm" />
        {showBalance ? "Hide balance" : "Balance"}
      </button>
      <span className="min-w-0 flex-1 truncate text-right text-sm font-bold text-gray-800">
        {isLoadingBal
          ? "Loading…"
          : errorBal
            ? <span className="text-red-500">Could not load balance</span>
            : showBalance
              ? `৳${Number(balance?.data?.balance?.balance ?? 0).toLocaleString("en-US")}`
              : "৳ ••••"}
      </span>
      <div className="shrink-0 sm:hidden">{languageSwitcher}</div>
    </div>
    </>
  );
};

export default CustomNavbar;
