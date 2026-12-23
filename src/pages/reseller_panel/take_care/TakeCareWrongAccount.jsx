import { UserX } from "lucide-react";
import { Link } from "react-router-dom";
import { useDispatch } from "react-redux";
import { logout } from "../../../redux/slices/authSlice";
import { getFromLocalstorage, removeFromLocalstorage } from "../../../utils/localstorage.utils";
import { rememberTakeCare } from "../../../utils/takeCareLink";

const ownPanel = (user) => {
  if (user?.user_type === "vendor") return "/vendor-panel";
  if (user?.user_type === "admin" || user?.role === "admin") return "/admin-panel";
  return "/";
};

/** Someone opened Take Care while logged in with an account that is not a dropshipper's. */
const TakeCareWrongAccount = () => {
  const dispatch = useDispatch();
  const user = getFromLocalstorage("user");
  const name = user?.name || user?.email || "";

  // Full page load, so nothing cached for this account is shown to the next one.
  const switchAccount = () => {
    rememberTakeCare();
    removeFromLocalstorage("vendorUser");
    dispatch(logout());
    window.location.assign("/login");
  };

  return (
    <div className="rounded-2xl border border-amber-200 bg-white p-6 text-center shadow-sm">
      <UserX aria-hidden="true" className="mx-auto h-10 w-10 text-amber-500" />
      <p className="mt-3 text-base font-bold text-gray-900">এই ফর্মটি শুধু ড্রপশিপার অ্যাকাউন্টের জন্য</p>
      <p className="mt-1 text-sm leading-relaxed text-gray-600">
        {name ? <>আপনি এখন <b className="break-all">{name}</b> অ্যাকাউন্টে লগইন আছেন। </> : null}
        ফর্মটি পূরণ করতে আপনার ড্রপশিপার অ্যাকাউন্টে লগইন করুন।
      </p>
      <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:justify-center">
        <button type="button" onClick={switchAccount} className="rounded-lg bg-[#158E72] px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-700">
          ড্রপশিপার অ্যাকাউন্টে লগইন
        </button>
        <Link to={ownPanel(user)} className="rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50">
          আমার প্যানেলে ফিরে যান
        </Link>
      </div>
    </div>
  );
};

export default TakeCareWrongAccount;
