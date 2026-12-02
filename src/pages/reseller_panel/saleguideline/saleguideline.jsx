import React from "react";
import { Link } from "react-router-dom";

const linkClass = "font-semibold text-[#158E72] underline decoration-emerald-300 underline-offset-2 hover:text-emerald-800";

const MarketingTip = ({ icon, title, children }) => (
  <div className="flex gap-3 rounded-lg border border-emerald-100 bg-emerald-50/50 p-3">
    <span className="text-xl leading-7" aria-hidden="true">{icon}</span>
    <div>
      <h3 className="font-semibold text-gray-900">{title}</h3>
      <p className="mt-0.5">{children}</p>
    </div>
  </div>
);

const RatingGuideline = ({ rating, title, children }) => (
  <section className="border-b border-gray-200 py-4 last:border-b-0">
    <h3 className="text-base font-semibold text-gray-900">
      <span className="mr-2 text-amber-500" aria-label={`${rating} star rating`}>{rating}</span>
      {title}
    </h3>
    <p className="mt-1 text-sm leading-7 text-gray-700">{children}</p>
  </section>
);

const GuidelineSection = ({ number, title, children }) => (
  <section className="border-b border-gray-300 pb-6">
    <h2 className="mb-3 text-lg font-bold text-gray-900">
      {number ? `${number}. ` : ""}{title}
    </h2>
    <div className="space-y-4 text-sm leading-7 text-gray-700">{children}</div>
  </section>
);

const SalesGuidelines = () => (
  <main className="mx-auto max-w-4xl px-4 py-6 sm:px-6 lg:py-10" lang="bn">
    <header className="mb-7 border-b border-gray-300 pb-5">
      <h1 className="text-2xl font-bold text-gray-900">রিসেলার সেলস গাইডলাইন</h1>
      <p className="mt-3 text-sm leading-7 text-gray-700">
        আমাদের অ্যাপের পণ্য নিয়ে অনলাইনে বিক্রির ক্ষেত্রে নিচের সেলস গাইডলাইন ও নিয়মগুলো অনুসরণ করে আমাদের সঙ্গে কাজ করার জন্য অনুরোধ করা হচ্ছে।
      </p>
    </header>

    <div className="space-y-7">
      <GuidelineSection number="১" title="প্রোডাক্ট কোয়ালিটি এবং সতর্কতা">
        <p>
          অনেক সময় আমরা পণ্যের আসল ছবি দিতে পারি না। তাই ক্যাটালগের ছবি দেখে পণ্যের মান বোঝা কঠিন হতে পারে। কাস্টমারদের রিভিউ এবং আমাদের টিমের যাচাইয়ের ভিত্তিতে পণ্যগুলোকে ভেরিফাইড করে রেটিং দেওয়া হয়। কাস্টমারের সন্তুষ্টি ও আপনার পেজের সুনাম ধরে রাখতে ভেরিফাইড পণ্য নিয়ে কাজ করার অনুরোধ করছি। রেটিং অনুযায়ী পণ্যের ধরন নিচে দেওয়া হলো।
        </p>

        <div className="divide-y divide-gray-200 border-y border-gray-200">
          <RatingGuideline rating="★★★★★" title="ফাইভ স্টার">
            বিশেষ মানের পণ্যগুলোকে আমরা ফাইভ স্টার দিই। এগুলো নিশ্চিন্তে বিক্রি করতে পারেন; আমাদের অভিজ্ঞতায় এসব পণ্যে কাস্টমার সন্তুষ্টি ও ভালো রিভিউ পাওয়ার সম্ভাবনা বেশি।
          </RatingGuideline>
          <RatingGuideline rating="★★★★" title="ফোর স্টার">
            ফোর স্টার পণ্যগুলো ভালো মানের। কাস্টমার সাধারণত পণ্য হাতে পেয়ে সন্তুষ্ট হন। কোয়ালিটি নিয়ে দুশ্চিন্তা না করে এগুলো বিক্রি করতে পারেন।
          </RatingGuideline>
          <RatingGuideline rating="★★★" title="থ্রি স্টার">
            থ্রি স্টার পণ্যগুলো দাম অনুযায়ী ভালো। আমাদের সাজেস্টেড দামে বা তার চেয়ে কমে বিক্রি করুন। অর্ডারের আগে কাস্টমারকে স্পষ্ট করে বলুন যে পণ্যের মান তার দামের সঙ্গে সামঞ্জস্যপূর্ণ। প্রত্যাশা আগে থেকে পরিষ্কার থাকলে কাস্টমারের অসন্তুষ্টির ঝুঁকি কমে।
          </RatingGuideline>
          <RatingGuideline rating="★★" title="টু স্টার">
            এই ক্যাটেগরির পণ্য কিছু কাস্টমারের পছন্দ হতে পারে, আবার কারও নাও হতে পারে—ব্যক্তিগত রুচি ও প্রত্যাশার ওপর অভিজ্ঞতা নির্ভর করে। তাই নিজ দায়িত্বে পণ্যগুলো বিক্রি করুন এবং কাস্টমারকে পণ্যের মান ও প্রত্যাশা সম্পর্কে আগে থেকেই পরিষ্কারভাবে জানান। এ ধরনের পণ্যে নেতিবাচক রিভিউয়ের ঝুঁকি তুলনামূলক বেশি।
          </RatingGuideline>
          <RatingGuideline rating="৳" title="লো-বাজেটের পণ্য">
            কম দামের কারণে এসব পণ্য নিয়ে কাস্টমারের প্রশ্ন থাকতে পারে। এই পণ্যগুলোর বেশিরভাগই কপি পণ্য এবং কাপড়ের মানও তুলনামূলক কম হতে পারে। আমরা এগুলো নিয়ে কাজ করার পরামর্শ দিই না। বিশেষ ক্ষেত্রে বিক্রি করলে কাস্টমারকে মান ও দামের সীমাবদ্ধতা আগে থেকে জানান; ভালো রিভিউ নাও আসতে পারে। এই পণ্যগুলোর কিছু ধীরে ধীরে ক্যাটালগ থেকে সরানো হবে।
          </RatingGuideline>
        </div>

        <div>
          <h3 className="font-semibold text-gray-900">রেগুলার পোস্ট</h3>
          <p className="mt-1">
            নিয়মিত পোস্ট করা অনেক পণ্য সঙ্গে সঙ্গে ভেরিফাইড বা রেটিং করা সম্ভব হয় না, কারণ কাস্টমারের রিভিউয়ের জন্য অপেক্ষা করতে হয়। সাধারণত ২–৩ দিনের মধ্যে আমরা সেগুলোর রেটিং দিয়ে থাকি।
          </p>
        </div>
        <p>
          পরিশেষে, অন্তত থ্রি স্টার পণ্য নিয়ে কাজ করুন এবং ফোর ও ফাইভ স্টার পণ্য বেশি বিক্রির চেষ্টা করুন। ভালো মানের পণ্যে কাস্টমার সন্তুষ্টি ও ইতিবাচক রিভিউ পাওয়ার সম্ভাবনা বেশি।
        </p>
      </GuidelineSection>

      <GuidelineSection number="২" title="কীভাবে মার্কেটিং করবেন">
        <div className="space-y-3">
          <MarketingTip icon="🖼️" title="ছবি ও বিবরণ দিয়ে কনটেন্ট তৈরি করুন">
            আমাদের পণ্যের ছবিগুলো ডাউনলোড করে আপনার পেজে দিন এবং পণ্যের বিবরণ (Description) থেকে তথ্য নিয়ে নিজের মতো করে কনটেন্ট তৈরি করুন।{" "}
            <Link to="/app/all-product-category" className={linkClass}>পণ্য দেখুন</Link> ·{" "}
            <Link to="/app/post" className={linkClass}>রেডিমেড কনটেন্ট দেখুন</Link>
          </MarketingTip>
          <MarketingTip icon="🤖" title="AI দিয়ে আরও প্রফেশনাল কনটেন্ট">
            নিজে আরও প্রফেশনাল প্রোডাক্ট কনটেন্ট তৈরি করতে চাইলে আপনার ব্যক্তিগত AI টুলগুলো (যেমন ChatGPT, Gemini) ব্যবহার করুন — ছবি সুন্দর করা, আকর্ষণীয় ক্যাপশন ও ভিডিও তৈরিতে এগুলো অনেক সাহায্য করে।
          </MarketingTip>
          <MarketingTip icon="📘" title="এক ক্লিকে ফেসবুকে পোস্ট">
            সহজে ফেসবুকে কনটেন্ট পাবলিশ করতে চাইলে আপনার ফেসবুক পেজ ResellerBrain-এর সাথে কানেক্ট করে নিন। তাহলে এক ক্লিকেই ছবি ও বিবরণসহ সব কনটেন্ট আপনার পেজে পাবলিশ হয়ে যাবে।{" "}
            <Link to="/app/facebook-pages" className={linkClass}>ফেসবুক পেজ কানেক্ট করুন</Link>
          </MarketingTip>
          <MarketingTip icon="🛡️" title="অগ্রিম ডেলিভারি চার্জ নিতে না পারলে">
            কাস্টমারের কাছ থেকে ডেলিভারি চার্জ অগ্রিম নিতে না পারলে, বাংলাদেশের যেকোনো ফ্রড চেকারে কাস্টমারের মোবাইল নম্বর দিয়ে তার রেটিং (আগের অর্ডার কতগুলো ডেলিভারি নিয়েছে, কতগুলো ফেরত দিয়েছে) জেনে নিন। রেটিং খারাপ হলে অগ্রিম ছাড়া অর্ডার না নেওয়াই ভালো।
          </MarketingTip>
        </div>
      </GuidelineSection>

      <GuidelineSection number="৩" title="অর্ডার সংক্রান্ত নিয়মাবলী">
        <div>
          <h3 className="font-semibold text-gray-900">অর্ডার গ্রহণ ও নিশ্চিতকরণ</h3>
          <p>ফেসবুক বা অন্য সোশ্যাল মিডিয়া থেকে অর্ডার পেলে অ্যাপে অর্ডার দেওয়ার আগে অবশ্যই কাস্টমারকে ফোন করে কথা বলুন এবং অর্ডার নিশ্চিত করুন। এতে ভুয়া অর্ডার ও রিটার্ন কমাতে সাহায্য হবে।</p>
        </div>
        <div>
          <h3 className="font-semibold text-gray-900">ডেলিভারি চার্জ</h3>
          <p>ভুয়া অর্ডার কমাতে যথাসম্ভব কাস্টমারের কাছ থেকে ডেলিভারি চার্জ অগ্রিম নিন। কাস্টমারের কাছ থেকে ডেলিভারি চার্জ নিয়ে থাকলে, সেই টাকা আমাদের পেমেন্ট করে তারপর অর্ডার প্লেস করুন। আর আপনার প্রথম ৫টি অর্ডারের ক্ষেত্রে আমরা ডেলিভারি চার্জ অগ্রিম নিয়ে থাকি।</p>
        </div>
        <div>
          <h3 className="font-semibold text-gray-900">অর্ডার ভেরিফিকেশন</h3>
          <p>যেসব অর্ডারে ডেলিভারি চার্জ অগ্রিম নেওয়া হয়নি, সেসব ক্ষেত্রে আমাদের অফিস থেকে আপনার হয়ে কাস্টমারকে ফোন করে অর্ডার নিশ্চিত করা হবে। কাস্টমারের কাছ থেকে চার্জ নেওয়ার পরও আমাদের পেমেন্ট না করলে যথাযথ ব্যবস্থা নেওয়া হবে।</p>
        </div>
        <p>এই নিয়মগুলো মেনে বিক্রি করলে রিটার্ন কমতে পারে। রিটার্ন কমলে আপনার আয় বাড়বে এবং আমাদেরও রিটার্নজনিত ক্ষতি কমবে।</p>
      </GuidelineSection>

      <GuidelineSection number="৪" title="অ্যাকাউন্ট-সম্পর্কিত নিরাপত্তা">
        <div>
          <h3 className="font-semibold text-gray-900">অ্যাকাউন্টের নিরাপত্তা</h3>
          <p>কোনো অবস্থাতেই অ্যাকাউন্টের পাসওয়ার্ড কারও সঙ্গে শেয়ার করবেন না। অ্যাকাউন্ট খোলার পর নিজের নগদ ও বিকাশ নম্বর যোগ করে রাখুন। এতে অন্য কেউ পাসওয়ার্ড জেনে গেলেও আপনার হয়ে টাকা উত্তোলন করতে পারবে না। কোনো সমস্যা হলে দ্রুত Shopbase-এর সাপোর্ট নম্বরে যোগাযোগ করুন।</p>
        </div>
        <div>
          <h3 className="font-semibold text-gray-900">ফ্রি মেম্বারশিপ</h3>
          <p>আমাদের প্ল্যাটফর্মে কাজ করতে বা সেলার কোড পেতে কোনো টাকা বা ফি লাগে না। এই সুযোগে কারও কাছ থেকে টাকা নেবেন না এবং কাউকে টাকা দেবেন না।</p>
        </div>
      </GuidelineSection>

      <GuidelineSection number="৫" title="টিম লিডারদের জন্য">
        <p>আপনি টিম লিডার হলে এই গাইডলাইনগুলো আপনার মেম্বারদের সঙ্গে শেয়ার করুন। নিয়ম মেনে প্ল্যাটফর্মে কাজ করলে ভালো প্রফিট করার আশা করা যায়। আপনাদের আগামী দিনের ব্যবসা সফল হোক।</p>
      </GuidelineSection>
    </div>
  </main>
);

export default SalesGuidelines;
