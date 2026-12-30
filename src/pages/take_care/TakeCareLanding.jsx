import { useEffect } from "react";
import PropTypes from "prop-types";
import { Link } from "react-router-dom";
import { ArrowRight, Check, ChevronDown, HeartHandshake, Info } from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";
import FooterHome from "../home_page/FooterHome";
import { TAKE_CARE_POINTS } from "../../components/takecare/takeCarePoints";
import { SITE, TAKE_CARE_FAQ } from "../../seo/seoData";
import { getFromLocalstorage } from "../../utils/localstorage.utils";
import { trackContactClick } from "../../utils/trackActivity";
import { rememberTakeCare, TAKE_CARE_PATH, trackTakeCareOpened } from "../../utils/takeCareLink";

const STEPS = [
  { title: "ফ্রি অ্যাকাউন্ট খুলুন", text: "অ্যাকাউন্ট সক্রিয় হলে SMS ও WhatsApp-এ জানাব।" },
  { title: "২ মিনিটের ফর্ম পূরণ করুন", text: "লগইন করলেই Take Care ফর্মটি খুলে যাবে।" },
  { title: "টিম আপনার সাথে কথা বলবে", text: "আপনার পেজ ও অবস্থা দেখে পরের কাজ ঠিক করে দেবে।" },
  { title: "প্রোডাক্ট নিয়ে কাজ শুরু করুন", text: "সাজেস্ট করা প্রোডাক্ট পোস্ট করুন, আমরা পাশে আছি।" },
];

const CONDITIONS = [
  "ResellerBrain-এ একটি সক্রিয় ড্রপশিপার অ্যাকাউন্ট",
  "Take Care ফর্মটি পূরণ করা",
  "নিজের ফেসবুক পেজ (না থাকলে খুলতে আমরা সাহায্য করব)",
  "নিয়মিত পোস্ট করা ও কাস্টমারের সাথে কথা বলার ইচ্ছা",
];

const OTHER_COSTS = [
  "ফেসবুকে অ্যাড চালাতে চাইলে সেই অ্যাডের খরচ আপনার",
  "প্রথম ৫টি অর্ডার সফল ডেলিভারি হওয়া পর্যন্ত প্রতি অর্ডারে ডেলিভারি চার্জ অগ্রিম",
  "আলাদা করে কোনো এক্সপার্ট নিতে চাইলে তার ফি (নেওয়া বাধ্যতামূলক নয়)",
];

const focusRing = "focus:outline-none focus-visible:ring-2 focus-visible:ring-pink-600 focus-visible:ring-offset-2";

/** The one next step: the form for signed-in people, a free account or login for the rest. */
const Actions = ({ signedIn }) =>
  signedIn ? (
    <Link to={TAKE_CARE_PATH} className={`inline-flex w-full items-center justify-center gap-2 rounded-xl bg-pink-600 px-6 py-3.5 text-base font-bold text-white transition hover:bg-pink-700 sm:w-auto ${focusRing}`}>
      Take Care ফর্ম খুলুন <ArrowRight aria-hidden="true" className="h-5 w-5" />
    </Link>
  ) : (
    <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
      {/* rememberTakeCare: after sign-up and login they land on the form, not the dashboard */}
      <Link to="/register" onClick={() => rememberTakeCare()} className={`inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-pink-600 px-5 py-3.5 text-base font-bold text-white transition hover:bg-pink-700 ${focusRing}`}>
        ফ্রি অ্যাকাউন্ট খুলুন <ArrowRight aria-hidden="true" className="h-5 w-5" />
      </Link>
      <Link to="/login" onClick={() => rememberTakeCare()} className={`inline-flex items-center justify-center rounded-xl border whitespace-nowrap border-gray-300 bg-white px-5 py-3 text-base font-semibold text-gray-800 transition hover:border-pink-300 hover:bg-pink-50 ${focusRing}`}>
        অ্যাকাউন্ট আছে, লগইন করুন
      </Link>
    </div>
  );
Actions.propTypes = { signedIn: PropTypes.bool };

/** Public page for Take Care ads (/take-care). Ad clicks on /app/take-care without a login come here too. */
const TakeCareLanding = () => {
  const signedIn = Boolean(getFromLocalstorage("token") && getFromLocalstorage("userId"));

  useEffect(() => {
    trackTakeCareOpened();
  }, []);

  return (
    <div lang="bn" className="min-h-screen bg-white text-gray-800">
      <header className="border-b border-gray-100">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-2">
          <Link to="/" aria-label="ResellerBrain হোম পেজ" className={`flex items-center gap-2 rounded text-lg font-extrabold text-gray-900 ${focusRing}`}>
            <img src={SITE.icon} alt="" className="h-9 w-9 object-contain" /> ResellerBrain
          </Link>
          <a href={SITE.whatsapp} target="_blank" rel="noopener noreferrer" onClick={() => trackContactClick("whatsapp")} className={`inline-flex items-center gap-1.5 rounded-lg px-2 py-2 text-sm font-semibold text-emerald-800 hover:bg-emerald-50 ${focusRing}`}>
            <FaWhatsapp aria-hidden="true" className="h-5 w-5" /> কথা বলুন
          </a>
        </div>
      </header>

      <main>
        <section className="bg-pink-50">
          <div className="mx-auto grid max-w-5xl gap-4 px-4 py-5 sm:gap-6 sm:py-12 lg:grid-cols-2 lg:items-center lg:gap-10">
            <div>
              <p className="inline-flex items-center gap-1.5 text-sm font-bold text-pink-700">
                <HeartHandshake aria-hidden="true" className="h-5 w-5" /> Take Care Me
              </p>
              <h1 className="mt-1.5 text-2xl font-extrabold leading-snug text-gray-900 sm:text-4xl sm:leading-snug">
                অনলাইন ব্যবসায় আপনি একা নন, আমরা পাশে আছি
              </h1>
              <p className="mt-1.5 text-[15px] leading-relaxed text-gray-700 sm:text-lg">
                শুরু করেছেন কিন্তু অর্ডার আসছে না? কোথা থেকে শুরু করবেন বুঝছেন না? আমাদের টিম আপনাকে হাতে-কলমে সাহায্য করবে।
              </p>
              <div className="mt-5 hidden lg:block">
                <Actions signedIn={signedIn} />
              </div>
            </div>

            <ul className="divide-y divide-pink-100 rounded-2xl border border-pink-200 bg-white px-4">
              {TAKE_CARE_POINTS.map(({ key, Icon, title, short }) => (
                <li key={key} className="flex items-center gap-3 py-2">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-pink-100 text-pink-700">
                    <Icon aria-hidden="true" className="h-5 w-5" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[15px] font-bold leading-snug text-gray-900">{title}</span>
                    <span className="block text-[13px] leading-snug text-gray-600">{short}</span>
                  </span>
                </li>
              ))}
            </ul>

            <div className="lg:hidden">
              <Actions signedIn={signedIn} />
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-5xl px-4 py-10 sm:py-14">
          <h2 className="text-2xl font-extrabold text-gray-900 sm:text-3xl">আমরা কীভাবে সাহায্য করি</h2>
          <div className="mt-5 grid gap-x-10 gap-y-6 sm:grid-cols-2">
            {TAKE_CARE_POINTS.filter((p) => p.key !== "free").map(({ key, Icon, title, text }) => (
              <div key={key} className="flex gap-3">
                <Icon aria-hidden="true" className="mt-1 h-6 w-6 shrink-0 text-pink-600" />
                <div>
                  <h3 className="text-lg font-bold text-gray-900">{title}</h3>
                  <p className="mt-1 leading-relaxed text-gray-700">{text}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="bg-gray-50">
          <div className="mx-auto max-w-5xl px-4 py-10 sm:py-14">
            <h2 className="text-2xl font-extrabold text-gray-900 sm:text-3xl">শুরু করবেন যেভাবে</h2>
            <ol className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {STEPS.map((s, i) => (
                <li key={s.title} className="flex gap-3 lg:flex-col">
                  <span aria-hidden="true" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gray-900 font-bold text-white">
                    {(i + 1).toLocaleString("bn-BD")}
                  </span>
                  <div>
                    <h3 className="font-bold text-gray-900">{s.title}</h3>
                    <p className="mt-0.5 text-sm leading-relaxed text-gray-700">{s.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="mx-auto max-w-5xl px-4 py-10 sm:py-14">
          <h2 className="text-2xl font-extrabold text-gray-900 sm:text-3xl">ফ্রি, নাকি টাকা লাগবে?</h2>
          <p className="mt-2 text-base leading-relaxed text-gray-700 sm:text-lg">
            <strong className="text-emerald-800">Take Care সাপোর্ট ও রেজিস্ট্রেশন, দুটোই ফ্রি।</strong> আগে থেকে কোনো পণ্য কিনতে হয় না।
          </p>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
              <h3 className="font-bold text-emerald-950">সাপোর্ট পেতে যা লাগবে</h3>
              <ul className="mt-3 space-y-2">
                {CONDITIONS.map((c) => (
                  <li key={c} className="flex gap-2 leading-relaxed text-emerald-950">
                    <Check aria-hidden="true" className="mt-1 h-4 w-4 shrink-0 text-emerald-700" /> {c}
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5">
              <h3 className="font-bold text-amber-950">যে খরচগুলো আলাদা</h3>
              <ul className="mt-3 space-y-2">
                {OTHER_COSTS.map((c) => (
                  <li key={c} className="flex gap-2 leading-relaxed text-amber-950">
                    <Info aria-hidden="true" className="mt-1 h-4 w-4 shrink-0 text-amber-700" /> {c}
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <p className="mt-4 rounded-xl border border-gray-200 px-4 py-3 text-sm leading-relaxed text-gray-700">
            <strong>সত্যি কথাটা বলি:</strong> আমরা অর্ডার বা আয়ের গ্যারান্টি দিই না। ফল নির্ভর করে আপনার চেষ্টা, প্রোডাক্ট ও বাজারের ওপর। আমরা যা দিই, তা হলো পাশে থেকে সঠিক গাইড।
          </p>
        </section>

        <section className="bg-gray-50">
          <div className="mx-auto max-w-3xl px-4 py-10 sm:py-14">
            <h2 className="text-2xl font-extrabold text-gray-900 sm:text-3xl">সাধারণ প্রশ্ন</h2>
            <div className="mt-5 divide-y divide-gray-200 rounded-2xl border border-gray-200 bg-white">
              {TAKE_CARE_FAQ.map(({ q, a }) => (
                <details key={q} className="group">
                  <summary className={`flex cursor-pointer list-none items-center justify-between gap-3 rounded-2xl px-4 py-4 font-bold text-gray-900 [&::-webkit-details-marker]:hidden ${focusRing}`}>
                    {q}
                    <ChevronDown aria-hidden="true" className="h-5 w-5 shrink-0 text-gray-500 transition group-open:rotate-180" />
                  </summary>
                  <p className="px-4 pb-4 leading-relaxed text-gray-700">{a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="bg-pink-50">
          <div className="mx-auto flex max-w-3xl flex-col items-stretch gap-5 px-4 py-10 sm:items-center sm:py-14 sm:text-center">
            <h2 className="text-2xl font-extrabold leading-snug text-gray-900 sm:text-3xl">আপনার অবস্থাটা আমাদের জানান</h2>
            <Actions signedIn={signedIn} />
            <a href={SITE.whatsapp} target="_blank" rel="noopener noreferrer" onClick={() => trackContactClick("whatsapp")} className={`self-center rounded text-sm font-semibold text-emerald-800 underline underline-offset-4 ${focusRing}`}>
              আগে WhatsApp-এ কথা বলতে চাই
            </a>
          </div>
        </section>
      </main>
      <FooterHome />
    </div>
  );
};

export default TakeCareLanding;
