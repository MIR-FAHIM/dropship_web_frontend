import { Link } from "react-router-dom";
import { HeartHandshake } from "lucide-react";
import { useGetMyTakeCareQuery } from "../../../redux/features/nursing";
import { useCheckAdvanceRequirementQuery } from "../../../redux/features/order";

const STAGE_LABEL = {
  setup: "সেটআপ",
  review: "রিভিউ",
  initial_working: "ট্রেনিং",
  first_order: "প্রথম অর্ডার",
};
const TASK_LABEL = {
  take_care_form: "Take Care ফর্ম পূরণ করুন",
  create_facebook_page: "একটি ফেসবুক পেজ খুলে লিংক দিন",
  submit_page_links: "ফেসবুক পেজের লিংক দিন",
  submit_ecommerce_link: "ওয়েবসাইটের লিংক দিন",
  install_whatsapp_business: "WhatsApp Business ইনস্টল করুন",
};

/** Dashboard card: the dropshipper's Take Care progress, or an invite while they have < 5 completed orders. */
const TakeCareCard = () => {
  const userId = localStorage.getItem("userId");
  const { data } = useGetMyTakeCareQuery(undefined, { skip: !userId });
  const { data: adv } = useCheckAdvanceRequirementQuery(userId, { skip: !userId });
  const c = data?.data?.case;
  const completed = Number(adv?.data?.completed_orders_count ?? 0);

  if (c && ["professional", "dropped", "paused"].includes(c.stage)) return null;
  if (!c && (completed >= 5 || !data)) return null;

  const nextTask = c?.tasks?.find((t) => !t.done);
  const needsForm = !c || !c.form_submitted;

  // Nothing left for them to fill in: send them to the sales guideline to start selling.
  const toGuideline = !needsForm && !nextTask;

  return (
    <Link
      to={toGuideline ? "/app/sale-guide-line" : "/app/take-care"}
      className="mb-6 flex items-center gap-3 rounded-xl border border-pink-200 bg-gradient-to-r from-pink-50 to-rose-50 p-4 shadow-sm transition hover:shadow"
    >
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-pink-600 text-white">
        <HeartHandshake className="h-6 w-6" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-bold text-pink-900">
          {needsForm ? "প্রথম সেল করতে সাহায্য চান? — Take Care" : `Take Care · আপনি এখন "${STAGE_LABEL[c.stage] || c.stage}" ধাপে`}
        </span>
        <span className="block text-xs text-pink-800">
          {needsForm
            ? "২ মিনিটের ফর্মটি পূরণ করুন, আমাদের টিম আপনাকে হাতে-কলমে সাহায্য করবে।"
            : nextTask
              ? `পরের কাজ: ${TASK_LABEL[nextTask.key] || nextTask.label}`
              : (
                <>
                  বিক্রি শুরু করতে <span className="font-semibold underline underline-offset-2">সেলস গাইডলাইন দেখুন</span>
                </>
              )}
        </span>
      </span>
      <span className="shrink-0 text-sm font-bold text-pink-700">→</span>
    </Link>
  );
};

export default TakeCareCard;
