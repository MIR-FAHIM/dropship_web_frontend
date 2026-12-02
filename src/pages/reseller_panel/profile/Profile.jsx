import { useSearchParams } from "react-router-dom";
import { UserRound, Phone, Landmark, Store, Facebook, CalendarDays, Loader2 } from "lucide-react";
import { useGetMyProfileQuery, useGetUserDetailsQuery } from "../../../redux/features/user";
import VerifiedBadge from "../../../components/shared/VerifiedBadge";
import { getFromLocalstorage } from "../../../utils/localstorage.utils";
import ProfileInfoTab from "./ProfileInfoTab";
import ProfileContactTab from "./ProfileContactTab";
import AddPaymentAccount from "../../billing/payment_account/add_payment_account";
import StoreProfile from "../store_profile/StoreProfile";
import FacebookPages from "../facebook_pages/FacebookPages";

const TABS = [
  { key: "info", label: "Info", bn: "তথ্য", Icon: UserRound },
  { key: "contact", label: "Contact", bn: "যোগাযোগ", Icon: Phone },
  { key: "withdrawal", label: "Withdrawal Bank/MFS", bn: "উত্তোলন অ্যাকাউন্ট", Icon: Landmark },
  { key: "store", label: "My Store", bn: "আমার স্টোর", Icon: Store },
  { key: "facebook", label: "Facebook Pages", bn: "ফেসবুক পেজ", Icon: Facebook },
];

/** Reseller panel → Profile, with tabs (the tab is kept in the URL: /app/profile?tab=contact). */
const ProfilePage = () => {
  const userId = getFromLocalstorage("userId") || 0;
  const [searchParams, setSearchParams] = useSearchParams();
  const active = TABS.some((t) => t.key === searchParams.get("tab")) ? searchParams.get("tab") : "info";

  const { data: detailsData, isLoading: detailsLoading } = useGetUserDetailsQuery(userId, { skip: !userId });
  const { data: meData, isLoading: meLoading, isError: meError } = useGetMyProfileQuery();
  const profile = meData?.data || null;
  const user = profile || detailsData?.data || {};

  const avatar =
    user.avatar_original ||
    user.avatar ||
    `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name || "User")}&background=158E72&color=fff&bold=true`;
  const joined = user.created_at
    ? new Date(user.created_at).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })
    : null;

  const editableTab = (Tab) =>
    meLoading ? (
      <div className="flex justify-center py-10">
        <Loader2 className="h-6 w-6 animate-spin text-[#158E72]" />
      </div>
    ) : meError || !profile ? (
      <p className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
        প্রোফাইল তথ্য লোড করা যায়নি। পেজটি রিফ্রেশ করে আবার চেষ্টা করুন।
      </p>
    ) : (
      <Tab profile={profile} />
    );

  return (
    <div className="mx-auto max-w-5xl space-y-4 px-1 py-3 sm:p-5">
      {/* Header */}
      <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
        <div className="h-20 bg-gradient-to-r from-[#158E72] via-emerald-600 to-teal-500" />
        <div className="-mt-10 flex flex-col gap-3 px-5 pb-5 sm:flex-row sm:items-end sm:gap-4">
          <img src={avatar} alt={user.name || "User"} className="h-20 w-20 rounded-2xl border-4 border-white object-cover shadow" />
          <div className="min-w-0 flex-1">
            {detailsLoading && meLoading ? (
              <p className="text-sm text-gray-400">লোড হচ্ছে…</p>
            ) : (
              <>
                <h1 className="flex flex-wrap items-center gap-2 text-xl font-bold text-gray-900">
                  {user.name || "—"}
                  <VerifiedBadge verified={user.is_verified} />
                </h1>
                <p className="text-sm text-gray-500">
                  {user.business_name ? <span className="font-semibold text-gray-700">{user.business_name}</span> : "শপ বা পেইজ নাম দেওয়া হয়নি"}
                  {user.email ? ` · ${user.email}` : ""}
                </p>
              </>
            )}
          </div>
          <div className="flex flex-wrap gap-2 text-xs">
            {user.user_type && (
              <span className="rounded-full bg-emerald-50 px-2.5 py-1 font-semibold capitalize text-emerald-700">{user.user_type}</span>
            )}
            <span className={`rounded-full px-2.5 py-1 font-semibold ${Number(user.banned) ? "bg-red-50 text-red-700" : "bg-gray-100 text-gray-600"}`}>
              {Number(user.banned) ? "Inactive" : "Active"}
            </span>
            {joined && (
              <span className="inline-flex items-center gap-1 rounded-full bg-gray-100 px-2.5 py-1 font-semibold text-gray-600">
                <CalendarDays className="h-3 w-3" /> {joined}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white p-1.5 shadow-sm">
        <nav className="flex min-w-max gap-1" aria-label="Profile sections">
          {TABS.map(({ key, label, bn, Icon }) => (
            <button
              key={key}
              type="button"
              onClick={() => setSearchParams({ tab: key }, { replace: true })}
              className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-semibold transition ${
                active === key ? "bg-[#158E72] text-white shadow" : "text-gray-600 hover:bg-gray-100"
              }`}
              aria-current={active === key ? "page" : undefined}
            >
              <Icon className="h-4 w-4" />
              <span>{label}</span>
              <span className={`hidden text-xs font-normal sm:inline ${active === key ? "text-emerald-100" : "text-gray-400"}`}>{bn}</span>
            </button>
          ))}
        </nav>
      </div>

      {/* Tab content */}
      <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm sm:p-6">
        {active === "info" && editableTab(ProfileInfoTab)}
        {active === "contact" && editableTab(ProfileContactTab)}
        {active === "withdrawal" && <AddPaymentAccount />}
        {active === "store" && <StoreProfile />}
        {active === "facebook" && <FacebookPages />}
      </div>
    </div>
  );
};

export default ProfilePage;
