import { ClipboardList, HandHeart, PackageSearch, Rocket, Wallet } from "lucide-react";

/**
 * What Take Care gives, in one place: the public page (/take-care), the login box and the panel
 * page all show these. Never promise a number of orders or a sale here.
 */
export const TAKE_CARE_POINTS = [
  {
    key: "support",
    Icon: HandHeart,
    title: "ব্যক্তিগত সাপোর্ট",
    short: "টিমের মানুষ আপনাকে গাইড করবে",
    text: "শুধু ভিডিও বা অটো মেসেজ নয়। আমাদের টিমের একজন মানুষ ফোন বা WhatsApp-এ আপনার সাথে কথা বলে গাইড করবেন।",
  },
  {
    key: "assessment",
    Icon: ClipboardList,
    title: "আপনার ব্যবসার অবস্থা বোঝা",
    short: "আপনি কোথায় আছেন, আগে সেটা বুঝব",
    text: "ছোট একটি ফর্ম থেকে আমরা আপনার পেজ, অভিজ্ঞতা, সময় আর কোথায় আটকে আছেন তা বুঝে নিই। তারপর সেখান থেকেই শুরু করি।",
  },
  {
    key: "products",
    Icon: PackageSearch,
    title: "সঠিক প্রোডাক্ট সাজেশন",
    short: "আপনার পেজের জন্য মানানসই প্রোডাক্ট",
    text: "কোন প্রোডাক্ট দিয়ে শুরু করবেন, তা নিজে নিজে আন্দাজ করতে হবে না। আপনার পেজ ও কাস্টমার দেখে আমরা প্রোডাক্ট সাজেস্ট করব।",
  },
  {
    key: "first_order",
    Icon: Rocket,
    title: "প্রথম অর্ডারের গাইড",
    short: "পেজ, পোস্ট থেকে অর্ডার সাবমিট পর্যন্ত",
    text: "পেজ গোছানো, পোস্ট করা, কাস্টমারের সাথে কথা বলা, অর্ডার সাবমিট করা: প্রথম অর্ডারের দিকে প্রতিটি ধাপে আমরা পাশে থাকব।",
  },
  {
    key: "free",
    Icon: Wallet,
    title: "সাপোর্ট সম্পূর্ণ ফ্রি",
    short: "Take Care-এর জন্য কোনো ফি নেই",
    text: "Take Care সাপোর্টের জন্য আমরা কোনো টাকা নিই না। কোন খরচ আলাদা, সেটাও নিচে পরিষ্কার লেখা আছে।",
  },
];
