import { useEffect, useRef, useState } from "react";
import { ExternalLink, Eye, Globe, ImageOff, LayoutTemplate, Maximize2, Megaphone, X } from "lucide-react";
import PropTypes from "prop-types";

// Demo content for the "Reseller growth ecosystem" section. Edit these lists to change the cards.
const AD_DEMOS = [
  {
    badge: "Facebook Ad Service",
    title: "ফেসবুক অ্যাডস ক্যাম্পেইন ম্যানেজমেন্ট",
    desc: "ROAS, CPC ও সেলস রিপোর্টিং ড্যাশবোর্ড মকাপ",
    image: "https://static.coupler.io/templates/facebook-ads-dashboard-template.png",
    url: "https://skywalk.ltd/digital-marketing-agency-in-bangladesh/",
  },
  {
    badge: "Facebook Ad Service",
    title: "সোশ্যাল মিডিয়া ও মিডিয়া বায়িং সার্ভিস",
    desc: "টার্গেটেড অডিয়েন্স ও লিড জেনারেশন মকাপ",
    image: "https://img.magnific.com/free-psd/creative-marketing-agency-social-media-post-template_47987-15999.jpg?semt=ais_hybrid&w=740&q=80",
    url: "https://geekysocial.com/",
  },
  {
    badge: "TikTok Ad Service",
    dark: true,
    title: "টিকটক প্রমোশন ও অ্যাডস সার্ভিস",
    desc: "শর্ট-ভিডিও মার্কেটিং ও ভাইরাল ক্যাম্পেইন মকাপ",
    image: "https://img.magnific.com/premium-psd/tiktok-social-media-marketing-banner-business-promotion-design-template_47987-20533.jpg?semt=ais_hybrid&w=740&q=80",
    url: "https://clutch.co/bd/agencies/social-media-marketing/facebook/dhaka",
  },
];

const LANDING_DEMOS = [
  {
    host: "kickzone.borbila.net",
    title: "Kickzone প্রোডাক্ট ল্যান্ডিং পেজ",
    desc: "কুইক অর্ডার ও হাই-কনভার্শন ডিজাইন",
    previewTitle: "Kickzone — প্রোডাক্ট ল্যান্ডিং ও স্টোর",
    url: "https://kickzone.borbila.net/",
    live: true,
  },
  {
    host: "seedless-khejur-landing",
    title: "সীডলেস খেজুর ল্যান্ডিং পেজ",
    desc: "রিভিউ ও COD চেকআউট ফর্মসহ ডেমো",
    previewTitle: "Seedless Khejur — প্রোডাক্ট ল্যান্ডিং পেজ",
    url: "https://www.dianahost.com/dh-product-website/seedless-khejur-landing/",
    image: "https://www.dianahost.com/wp-content/uploads/2024/08/See-Dless-Khejur-Ecommerce-Landing-Page.png",
  },
  {
    host: "metanoz.com/sabujghor",
    title: "সবুজ ঘর — অর্গানিক প্রোডাক্ট পেজ",
    desc: "মোবাইল ও ডেস্কটপ ফাস্ট-লোডিং ডেমো",
    previewTitle: "Sabuj Ghor — অর্গানিক প্রোডাক্ট ল্যান্ডিং",
    url: "https://metanoz.com/templates/sabujghor",
    image: "https://metanoz.com/shop/36/opt/1200/original_template-sabuj-ghor.jpg.webp",
  },
];

const STORE_DEMOS = [
  {
    host: "tazamart.borbila.net",
    title: "Tazamart ই-কমার্স স্টোর",
    desc: "গ্রোসারি ও ডেইলি নিডস ফুল স্টোর ডেমো",
    previewTitle: "Tazamart — Borbila E-commerce Demo",
    url: "https://tazamart.borbila.net/",
    live: true,
  },
  {
    host: "nijerbazar.borbila.net",
    title: "Nijer Bazar মাল্টি-ভেন্ডর স্টোর",
    desc: "ক্যাটাগরি, কার্ট ও ল্যান্ডিং পেজসহ",
    previewTitle: "Nijer Bazar — Borbila E-commerce Demo",
    url: "https://nijerbazar.borbila.net/",
    live: true,
  },
  {
    host: "smartghori.borbila.net",
    title: "Smart Ghori গ্যাজেট ও ওয়াচ শপ",
    desc: "প্রোডাক্ট ভ্যারিয়েন্ট ও কুইক চেকআউট",
    previewTitle: "Smart Ghori — Borbila Gadget Store",
    url: "https://smartghori.borbila.net/",
    live: true,
  },
];

const TONES = {
  emerald: { icon: "bg-emerald-50 text-emerald-600", chip: "bg-emerald-50 text-emerald-700", hover: "hover:text-emerald-600", button: "bg-emerald-600 hover:bg-emerald-700", eye: "text-emerald-600" },
  indigo: { icon: "bg-indigo-50 text-indigo-600", chip: "bg-indigo-50 text-indigo-700", hover: "hover:text-indigo-600", button: "bg-slate-900 hover:bg-indigo-600", eye: "text-indigo-600" },
};

const IFRAME_SANDBOX = "allow-scripts allow-same-origin allow-forms allow-popups";

function SafeImage({ src, alt, className }) {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return (
      <div className="grid h-full w-full place-items-center text-slate-400" role="img" aria-label="ছবি পাওয়া যায়নি">
        <ImageOff className="h-7 w-7" aria-hidden="true" />
      </div>
    );
  }
  return <img src={src} alt={alt} loading="lazy" decoding="async" referrerPolicy="no-referrer" className={className} onError={() => setFailed(true)} />;
}

function WidgetHeader({ id, icon: Icon, iconClass, title, desc, chip, chipClass }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <div className="flex items-center gap-2.5">
        <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${iconClass}`}>
          <Icon className="h-5 w-5" aria-hidden="true" />
        </div>
        <div>
          <h3 id={id} className="text-base font-bold text-slate-900 sm:text-lg">{title}</h3>
          <p className="text-xs text-slate-500">{desc}</p>
        </div>
      </div>
      <span className={`hidden shrink-0 rounded-full px-3 py-1 text-xs font-semibold sm:inline-flex ${chipClass}`}>{chip}</span>
    </div>
  );
}

function SiteCard({ site, tone, viewLabel, onPreview }) {
  const t = TONES[tone];
  const open = () => onPreview(site);
  return (
    <div className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md">
      <div className="flex items-center justify-between gap-2 border-b border-slate-200 bg-slate-100 px-3 py-2">
        <div className="flex items-center gap-1.5" aria-hidden="true">
          <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
          <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
        </div>
        <span className="max-w-[165px] truncate rounded bg-white px-2.5 py-0.5 text-[10px] font-medium text-slate-600">{site.host}</span>
        <button type="button" onClick={open} className={`text-slate-500 ${t.hover}`} title="বড় করে দেখুন" aria-label={`${site.title} বড় করে দেখুন`}>
          <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
      <div className="group relative h-44 w-full overflow-hidden bg-slate-50">
        {site.live ? (
          <iframe
            src={site.url}
            title={`${site.title} প্রিভিউ`}
            loading="lazy"
            tabIndex={-1}
            sandbox={IFRAME_SANDBOX}
            className="pointer-events-none h-[700px] w-[1280px] origin-top-left scale-[0.28] border-0"
          />
        ) : (
          <SafeImage src={site.image} alt="" className="h-full w-full object-cover object-top transition duration-300 group-hover:scale-105" />
        )}
        <button
          type="button"
          onClick={open}
          aria-label={`${site.title} — ${viewLabel}`}
          className="absolute inset-0 flex items-center justify-center bg-slate-900/5 transition hover:bg-slate-900/35 focus-visible:bg-slate-900/35 focus-visible:outline-none"
        >
          <span className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3.5 py-2 text-xs font-bold text-slate-900 opacity-0 shadow-lg transition group-hover:opacity-100 group-focus-within:opacity-100">
            <Eye className={`h-3.5 w-3.5 ${t.eye}`} aria-hidden="true" /> {viewLabel}
          </span>
        </button>
      </div>
      <div className="flex items-center justify-between gap-3 border-t border-slate-100 p-4">
        <div className="min-w-0">
          <h4 className="text-sm font-bold text-slate-900">{site.title}</h4>
          <p className="text-[11px] text-slate-500">{site.desc}</p>
        </div>
        <a href={site.url} target="_blank" rel="noopener noreferrer" className={`inline-flex shrink-0 items-center gap-1 rounded-lg px-3 py-1.5 text-[11px] font-semibold text-white transition ${t.button}`}>
          ভিজিট <ExternalLink className="h-3 w-3" aria-hidden="true" />
        </a>
      </div>
    </div>
  );
}

function SitePreviewDialog({ site, onClose }) {
  const dialog = useRef(null);

  useEffect(() => {
    const el = dialog.current;
    if (site && el && !el.open) el.showModal();
    if (!site && el?.open) el.close();
  }, [site]);

  return (
    <dialog
      ref={dialog}
      onClose={onClose}
      onClick={(event) => { if (event.target === dialog.current) onClose(); }}
      aria-labelledby="site-preview-title"
      className="m-auto h-[85vh] w-[min(1100px,94vw)] max-w-none overflow-hidden rounded-2xl border-0 p-0 shadow-2xl backdrop:bg-slate-900/60"
    >
      {site && (
        <div className="flex h-full flex-col bg-white">
          <div className="flex items-center justify-between gap-3 border-b border-slate-200 px-4 py-3">
            <h3 id="site-preview-title" className="min-w-0 truncate text-sm font-bold text-slate-900">{site.previewTitle}</h3>
            <div className="flex shrink-0 items-center gap-2">
              <a href={site.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-600">
                নতুন ট্যাবে খুলুন <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
              <button type="button" onClick={onClose} className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900" aria-label="বন্ধ করুন">
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
          </div>
          <iframe src={site.url} title={site.previewTitle} sandbox={IFRAME_SANDBOX} className="w-full flex-1 border-0" />
        </div>
      )}
    </dialog>
  );
}

export default function GrowthEcosystem() {
  const [preview, setPreview] = useState(null);

  return (
    <section id="growth-widgets" aria-labelledby="growth-widgets-heading" className="scroll-mt-16 border-y border-slate-200/80 bg-white py-14 sm:py-16" lang="bn">
      <div className="mx-auto max-w-7xl space-y-14 px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-3 border-b border-slate-100 pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-blue-600">রিসেলার গ্রোথ ইকোসিস্টেম</span>
            <h2 id="growth-widgets-heading" className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">সেল বাড়ানোর ৩টি ডেমো সার্ভিস উইজেট</h2>
            <p className="mt-1 text-sm text-slate-500">পণ্য নেওয়ার পাশাপাশি অ্যাড, ল্যান্ডিং পেজ ও পূর্ণাঙ্গ ওয়েবসাইটের রিয়েল ডেমো।</p>
          </div>
          <nav aria-label="ডেমো উইজেট" className="flex flex-wrap gap-2 text-xs font-semibold">
            <a href="#widget-ads" className="rounded-lg bg-slate-100 px-3 py-1.5 text-slate-700 transition hover:bg-blue-50 hover:text-blue-700">১. অ্যাড সার্ভিস</a>
            <a href="#widget-landing" className="rounded-lg bg-slate-100 px-3 py-1.5 text-slate-700 transition hover:bg-blue-50 hover:text-blue-700">২. ল্যান্ডিং পেজ</a>
            <a href="#widget-ecommerce" className="rounded-lg bg-slate-100 px-3 py-1.5 text-slate-700 transition hover:bg-blue-50 hover:text-blue-700">৩. ই-কমার্স ওয়েবসাইট</a>
          </nav>
        </div>

        {/* 1. Ad service mockups (16:9) */}
        <div id="widget-ads" className="scroll-mt-20 space-y-5" role="region" aria-labelledby="widget-ads-heading">
          <WidgetHeader
            id="widget-ads-heading"
            icon={Megaphone}
            iconClass="bg-blue-50 text-blue-600"
            title="১. অ্যাড সার্ভিস মকাপ (Facebook ও TikTok Ads — 16:9)"
            desc="ফেসবুক ও টিকটক অ্যাড সার্ভিসের আসল ক্যাম্পেইন ও এজেন্সি মকাপ টেমপ্লেট"
            chip="16:9 Service Mockup"
            chipClass="bg-blue-50 text-blue-700"
          />
          <div className="grid gap-5 md:grid-cols-3">
            {AD_DEMOS.map((ad) => (
              <div key={ad.title} className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md">
                <div className={`relative aspect-video w-full overflow-hidden ${ad.dark ? "bg-slate-900" : "bg-slate-100"}`}>
                  <SafeImage src={ad.image} alt={`${ad.title} মকাপ`} className="h-full w-full object-cover transition duration-300 group-hover:scale-105" />
                  <span lang="en" className={`absolute left-3 top-3 rounded-md px-2.5 py-1 text-[11px] font-bold text-white shadow ${ad.dark ? "bg-slate-900/95" : "bg-blue-600/95"}`}>{ad.badge}</span>
                </div>
                <div className="flex items-center justify-between gap-3 border-t border-slate-100 p-4">
                  <div className="min-w-0">
                    <h4 className="text-sm font-bold text-slate-900">{ad.title}</h4>
                    <p className="text-[11px] text-slate-500">{ad.desc}</p>
                  </div>
                  <a href={ad.url} target="_blank" rel="noopener noreferrer" className={`shrink-0 rounded-lg px-3 py-1.5 text-[11px] font-semibold text-white transition ${ad.dark ? "bg-slate-900 hover:bg-slate-800" : "bg-blue-600 hover:bg-blue-700"}`}>
                    সার্ভিস দেখুন
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 2. Product landing page demos */}
        <div id="widget-landing" className="scroll-mt-20 space-y-5 border-t border-slate-100 pt-4" role="region" aria-labelledby="widget-landing-heading">
          <WidgetHeader
            id="widget-landing-heading"
            icon={LayoutTemplate}
            iconClass={TONES.emerald.icon}
            title="২. বাংলাদেশী প্রোডাক্ট ল্যান্ডিং পেজ ডেমো"
            desc="প্রতিটি কার্ডে ল্যান্ডিং পেজের শর্ট প্রিভিউ — ক্লিক করলেই পুরো পেজ ও লাইভ ডেমো দেখতে পারবেন"
            chip="Live Landing Demos"
            chipClass={TONES.emerald.chip}
          />
          <div className="grid gap-5 md:grid-cols-3">
            {LANDING_DEMOS.map((site) => (
              <SiteCard key={site.url} site={site} tone="emerald" viewLabel="পুরো ল্যান্ডিং পেজ দেখুন" onPreview={setPreview} />
            ))}
          </div>
        </div>

        {/* 3. Full e-commerce website demos */}
        <div id="widget-ecommerce" className="scroll-mt-20 space-y-5 border-t border-slate-100 pt-4" role="region" aria-labelledby="widget-ecommerce-heading">
          <WidgetHeader
            id="widget-ecommerce-heading"
            icon={Globe}
            iconClass={TONES.indigo.icon}
            title="৩. সম্পূর্ণ ই-কমার্স ওয়েবসাইট (Borbila লাইভ ডেমো)"
            desc="Borbila.com-এর সরাসরি লাইভ ই-কমার্স স্টোর ডেমো — ট্যাবে ক্লিক করে পুরো ওয়েবসাইট ভিজিট করুন"
            chip="Borbila Live Demos"
            chipClass={TONES.indigo.chip}
          />
          <div className="grid gap-5 md:grid-cols-3">
            {STORE_DEMOS.map((site) => (
              <SiteCard key={site.url} site={site} tone="indigo" viewLabel="পুরো ওয়েবসাইট দেখুন" onPreview={setPreview} />
            ))}
          </div>
        </div>
      </div>

      <SitePreviewDialog site={preview} onClose={() => setPreview(null)} />
    </section>
  );
}

SafeImage.propTypes = { src: PropTypes.string, alt: PropTypes.string.isRequired, className: PropTypes.string };

WidgetHeader.propTypes = {
  id: PropTypes.string.isRequired,
  icon: PropTypes.elementType.isRequired,
  iconClass: PropTypes.string.isRequired,
  title: PropTypes.string.isRequired,
  desc: PropTypes.string.isRequired,
  chip: PropTypes.string.isRequired,
  chipClass: PropTypes.string.isRequired,
};

const sitePropType = PropTypes.shape({
  host: PropTypes.string.isRequired,
  title: PropTypes.string.isRequired,
  desc: PropTypes.string.isRequired,
  previewTitle: PropTypes.string.isRequired,
  url: PropTypes.string.isRequired,
  image: PropTypes.string,
  live: PropTypes.bool,
});

SiteCard.propTypes = {
  site: sitePropType.isRequired,
  tone: PropTypes.oneOf(["emerald", "indigo"]).isRequired,
  viewLabel: PropTypes.string.isRequired,
  onPreview: PropTypes.func.isRequired,
};

SitePreviewDialog.propTypes = { site: sitePropType, onClose: PropTypes.func.isRequired };
