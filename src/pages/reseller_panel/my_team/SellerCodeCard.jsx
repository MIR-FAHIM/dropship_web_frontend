/* eslint-disable react/prop-types */
import { BadgeCheck, Copy, Share2, UserPlus } from "lucide-react";
import { toast } from "sonner";
import { useGetMySellerTeamQuery } from "../../../redux/features/sellerTeam";
import { track } from "../../../utils/activityTracker";

const copy = async (text, label) => {
  try {
    await navigator.clipboard.writeText(text);
    toast.success(`${label} কপি হয়েছে`);
  } catch {
    toast.error("কপি করা যায়নি");
  }
};

/** The dropshipper's own seller (referral) code with copy and share. Every active dropshipper has one. */
export default function SellerCodeCard({ code, verified }) {
  const link = `${window.location.origin}/register?ref=${code}`;
  const share = async () => {
    track("team.share");
    const text = `ResellerBrain-এ ফ্রি রেজিস্ট্রেশন করে রিসেলিং শুরু করুন। আমার সেলার কোড: ${code}\n${link}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: "ResellerBrain", text });
      } catch (e) {
        if (e?.name !== "AbortError") copy(text, "মেসেজ"); // AbortError = the user closed the share sheet
      }
      return;
    }
    copy(text, "মেসেজ");
  };

  return (
    <section className="rounded-2xl border border-emerald-300 bg-white p-4 shadow-sm sm:p-5">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0">
          <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm font-bold text-slate-900">
            <span className="inline-flex items-center gap-1.5"><UserPlus className="h-4 w-4 text-emerald-700" /> আপনার সেলার (রেফারেল) কোড</span>
            {verified && <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-xs text-emerald-800"><BadgeCheck className="h-3.5 w-3.5" /> ভেরিফাইড সেলার</span>}
          </p>
          <p className="mt-2 inline-block rounded-xl bg-slate-900 px-4 py-2 font-mono text-xl font-black tracking-widest text-white sm:text-2xl">{code}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={share} className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-bold text-white hover:bg-emerald-800">
            <Share2 className="h-4 w-4" /> শেয়ার করুন
          </button>
          <button type="button" onClick={() => { track("team.copy_link", { value: "link" }); copy(link, "লিংক"); }} className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50">
            <Copy className="h-4 w-4" /> লিংক কপি
          </button>
          <button type="button" onClick={() => { track("team.copy_link", { value: "code" }); copy(code, "কোড"); }} className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50">
            <Copy className="h-4 w-4" /> কোড কপি
          </button>
        </div>
      </div>
      <p className="mt-3 text-xs leading-5 text-slate-600">এই লিংক বা কোড দিয়ে কেউ রেজিস্ট্রেশন করলে তিনি আপনার টিমে যুক্ত হবেন। কোড শুধু রেজিস্ট্রেশনের সময়ই দেওয়া যায়।</p>
    </section>
  );
}

/** Same card for the profile page: loads the code itself and shows nothing when there is none. */
export function MySellerCodeCard() {
  const { data } = useGetMySellerTeamQuery();
  const t = data?.data;
  return t?.seller_code ? <SellerCodeCard code={t.seller_code} verified={t.verified} /> : null;
}
