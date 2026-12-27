import { useEffect, useRef, useState } from "react";
import PropTypes from "prop-types";
import { Link } from "react-router-dom";
import { CalendarCheck, Eye, HandHelping, Images, Megaphone, Package, Rocket, ShoppingBag, X } from "lucide-react";
import { toast } from "sonner";
import { useAnswerCampaignProductMutation, useGetMyCampaignProductsQuery } from "../../../redux/features/myCampaign";
import { track } from "../../../utils/activityTracker";
import { getImpersonation } from "../../../utils/impersonation";

const taka = (n) => `৳${Number(n || 0).toLocaleString("bn-BD", { maximumFractionDigits: 0 })}`;
const bn = (n) => Number(n || 0).toLocaleString("bn-BD");
const DONE = {
  run: "ধন্যবাদ! ছবি ও ক্যাপশন নিয়ে অ্যাড শুরু করুন।",
  help: "আমাদের টিমকে জানানো হয়েছে।",
  running: "দারুণ! আপনার অর্ডার আমরা দেখছি।",
  no: "ঠিক আছে, এটি আর দেখানো হবে না।",
};
const button = "inline-flex min-h-11 items-center justify-center gap-1.5 rounded-lg px-4 text-sm font-bold disabled:opacity-60";

function Item({ item, onAnswer, busy }) {
  const ref = useRef(null);
  const [mark] = useAnswerCampaignProductMutation();
  const { id, seen } = item;

  // Tell the team once that it was really on the screen, not when an admin looks at this account.
  useEffect(() => {
    if (seen || getImpersonation() || !ref.current || !("IntersectionObserver" in window)) return undefined;
    const watcher = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      watcher.disconnect();
      mark({ id, answer: "seen" });
    }, { threshold: 0.5 });
    watcher.observe(ref.current);
    return () => watcher.disconnect();
  }, [id, seen, mark]);

  const running = item.status === "running";
  const agreed = item.status === "agreed";
  const to = `/app/productdetails/${item.product_id}`;
  const open = () => track("campaign.open", { subjectId: item.product_id });

  return (
    <li ref={ref} className="rounded-xl border border-gray-200 bg-white p-4">
      <div className="flex gap-4">
        <Link to={to} onClick={open} className="grid h-24 w-24 shrink-0 place-items-center overflow-hidden rounded-lg border border-gray-200 bg-gray-50">
          {item.image ? <img src={item.image} alt="" className="h-full w-full object-cover" /> : <Package className="h-8 w-8 text-gray-400" aria-hidden="true" />}
        </Link>
        <div className="min-w-0 flex-1">
          <Link to={to} onClick={open} className="line-clamp-2 font-bold text-gray-900 hover:text-blue-700">{item.name}</Link>
          <dl className="mt-1.5 flex flex-wrap gap-x-4 gap-y-0.5 text-sm text-gray-700">
            <div className="flex gap-1"><dt>আপনার কেনা দাম</dt><dd className="font-bold text-gray-900">{taka(item.your_price)}</dd></div>
            {item.selling_price && <div className="flex gap-1"><dt>কাস্টমার দেবে সর্বোচ্চ</dt><dd className="font-bold text-gray-900">{taka(item.selling_price)}</dd></div>}
          </dl>
          {item.profit && (
            <p className="mt-1.5 text-sm font-bold text-green-800">
              প্রতি পিসে লাভ {taka(item.profit.outside_dhaka)}
              <span className="font-normal text-gray-600"> (ঢাকায় {taka(item.profit.inside_dhaka)})</span>
            </p>
          )}
          {item.your_views > 1 && <p className="mt-1 text-sm text-gray-700">আপনি এটি {bn(item.your_views)} বার দেখেছেন</p>}
          {!item.in_stock && <p className="mt-1 text-sm font-semibold text-red-700">এখন স্টক নেই, অ্যাড চালানোর আগে জেনে নিন।</p>}
        </div>
      </div>

      {item.answer === "help" && (
        <p className="mt-3 rounded-lg bg-blue-50 px-3 py-2 text-sm text-gray-900">
          আমাদের টিম আপনার সাথে যোগাযোগ করবে। তার আগে <Link to="/app/take-care" className="font-semibold text-blue-700 underline">Take Care ফর্মটি</Link> পূরণ করুন।
        </p>
      )}
      {agreed && <p className="mt-3 text-sm text-gray-700">অ্যাড চালু করার পর নিচের বাটনে জানান।</p>}
      {running && <p className="mt-3 text-sm font-semibold text-green-800">✓ আপনার অ্যাড চলছে</p>}

      <div className="mt-3 flex flex-wrap gap-2">
        {!running && (
          <button type="button" disabled={busy} onClick={() => onAnswer(item, agreed ? "running" : "run")} className={`${button} bg-green-700 text-white hover:bg-green-800`}>
            <Rocket className="h-4 w-4" aria-hidden="true" /> {agreed ? "অ্যাড চালু করেছি" : "আমি অ্যাড চালাব"}
          </button>
        )}
        {(agreed || running) && (
          <Link to={to} onClick={open} className={`${button} border border-gray-300 text-gray-800 hover:bg-gray-50`}>
            <Images className="h-4 w-4" aria-hidden="true" /> ছবি ও ক্যাপশন নিন
          </Link>
        )}
        {item.answer !== "help" && (
          <button type="button" disabled={busy} onClick={() => onAnswer(item, "help")} className={`${button} border border-gray-300 text-gray-800 hover:bg-gray-50`}>
            <HandHelping className="h-4 w-4" aria-hidden="true" /> সাহায্য লাগবে
          </button>
        )}
        <button type="button" disabled={busy} onClick={() => onAnswer(item, "no")} className={`${button} text-gray-600 hover:bg-gray-100`}>
          <X className="h-4 w-4" aria-hidden="true" /> {running ? "অ্যাড বন্ধ করেছি" : "আগ্রহী না"}
        </button>
      </div>
    </li>
  );
}
Item.propTypes = { item: PropTypes.object.isRequired, onAnswer: PropTypes.func.isRequired, busy: PropTypes.bool };

/** Their own last 30 days, so they see that we notice their effort. Zero counts are left out. */
function ActivityReport({ activity }) {
  const lines = [
    { icon: CalendarCheck, value: activity.active_days, unit: "দিন", label: "সক্রিয় ছিলেন" },
    { icon: Eye, value: activity.products_seen, unit: "টি", label: "প্রোডাক্ট দেখেছেন" },
    { icon: Images, value: activity.content_taken, unit: "বার", label: "ছবি, ভিডিও বা লেখা নিয়েছেন" },
    { icon: ShoppingBag, value: activity.orders, unit: "টি", label: "অর্ডার করেছেন" },
  ].filter((l) => l.value > 0);

  return (
    <div className="mt-2">
      <p className="text-sm text-gray-700">
        আপনার ResellerBrain-এর গত {bn(activity.days)} দিনের অ্যাক্টিভিটি আমরা বিশ্লেষণ করেছি। আপনার চেষ্টা আমাদের চোখে পড়েছে।
      </p>
      <dl className="mt-2 grid grid-cols-2 gap-2 xl:grid-cols-4">
        {lines.map(({ icon: Icon, value, unit, label }) => (
          <div key={label} className="flex flex-col-reverse justify-end rounded-lg border border-green-200 bg-white px-3 py-2">
            <dt className="text-xs text-gray-600">{label}</dt>
            <dd className="flex items-center gap-1.5 text-lg font-bold text-gray-900">
              <Icon className="h-4 w-4 text-green-700" aria-hidden="true" /> {bn(value)} {unit}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
ActivityReport.propTypes = { activity: PropTypes.object.isRequired };

/** Dashboard card. Nothing is shown when the team has not chosen a product for this dropshipper. */
export default function CampaignProductsCard() {
  const { data } = useGetMyCampaignProductsQuery(undefined, { skip: !localStorage.getItem("userId"), refetchOnMountOrArgChange: true });
  const [send, { isLoading }] = useAnswerCampaignProductMutation();
  const [all, setAll] = useState(false);
  const items = Array.isArray(data?.data) ? data.data : [];
  if (!items.length) return null;

  const onAnswer = async (item, answer) => {
    try {
      await send({ id: item.id, answer }).unwrap();
      track("campaign.answer", { subjectId: item.product_id, value: answer });
      toast.success(DONE[answer]);
    } catch (e) {
      toast.error(e?.status === 404 ? "এই প্রোডাক্টটি আর তালিকায় নেই। পেজটি আবার খুলুন।" : "সেভ হয়নি। আবার চেষ্টা করুন।");
    }
  };

  return (
    <section aria-labelledby="campaign-products" className="mb-6 rounded-2xl border border-green-200 bg-green-50 p-4">
      <h2 id="campaign-products" className="flex items-center gap-2 text-lg font-bold text-gray-900">
        <Megaphone className="h-5 w-5 text-green-700" aria-hidden="true" /> আপনার জন্য ক্যাম্পেইন প্রোডাক্ট
      </h2>
      {data.activity && <ActivityReport activity={data.activity} />}
      <p className="mt-2 text-sm font-semibold text-gray-900">
        আমাদের টিম {items.length > 1 ? "এই প্রোডাক্টগুলো" : "এই প্রোডাক্ট"} দিয়ে অ্যাড চালানোর জন্য আপনাকে বেছে নিয়েছে।
      </p>
      <ul className="mt-3 space-y-3">
        {(all ? items : items.slice(0, 2)).map((item) => <Item key={item.id} item={item} onAnswer={onAnswer} busy={isLoading} />)}
      </ul>
      {items.length > 2 && (
        <button type="button" onClick={() => setAll((v) => !v)} className="mt-2 min-h-11 text-sm font-bold text-green-800 underline">
          {all ? "কম দেখুন" : `আরও ${bn(items.length - 2)}টি দেখুন`}
        </button>
      )}
    </section>
  );
}
