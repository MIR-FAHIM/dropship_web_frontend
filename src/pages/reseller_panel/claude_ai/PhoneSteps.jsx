import menuShot from "../../../assets/claude_app/menu.webp";
import connectorsShot from "../../../assets/claude_app/connectors.webp";
import addShot from "../../../assets/claude_app/add.webp";
import addressShot from "../../../assets/claude_app/address.webp";
import confirmShot from "../../../assets/claude_app/confirm.webp";
import loginShot from "../../../assets/claude_app/login.webp";
import doneShot from "../../../assets/claude_app/done.webp";

/** Screens of the Claude mobile app (Android), in order. Sizes are given so the page does not jump while loading. */
const SCREENS = [
  { img: menuShot, h: 250, w: 522, title: "Claude অ্যাপে সেটিংস খুলুন", text: <>বাঁ দিকের মেনু খুলে নিচের <b>গিয়ার</b> আইকনে চাপুন।</> },
  { img: connectorsShot, h: 935, title: "Connectors-এ যান", text: <>তালিকা থেকে <b>Connectors</b> চাপুন।</> },
  { img: addShot, h: 335, title: "নতুন connector যোগ করুন", text: <>উপরের <b>+</b> চেপে <b>Add custom connector</b> বাছাই করুন।</> },
  { img: addressShot, h: 945, title: "ঠিকানাটি পেস্ট করুন", text: <><b>Server URL</b> ঘরে কপি করা ঠিকানাটি পেস্ট করে <b>Continue</b> চাপুন।</> },
  { img: confirmShot, h: 1105, title: "Add চাপুন", text: <>কিছু বদলাবেন না, শুধু নিচের <b>Add</b> চাপুন। হলুদ লেখা দেখালেও সমস্যা নেই।</> },
  { img: loginShot, h: 1225, title: "ResellerBrain-এ লগইন করুন", text: <>আপনার ResellerBrain-এর মোবাইল নম্বর ও পাসওয়ার্ড দিয়ে <b>লগইন করে অনুমতি দিন</b> চাপুন। এই পেজ নিজে না এলে তালিকার ResellerBrain-এ চেপে <b>Connect</b> দিন।</> },
  { img: doneShot, h: 900, title: "হয়ে গেছে!", text: <>Connectors তালিকায় <b>ResellerBrain</b> দেখাবে। এবার নতুন চ্যাটে প্রশ্ন করুন।</> },
];

const BN = ["২", "৩", "৪", "৫", "৬", "৭", "৮"];

/** Steps 2–8; step 1 (copy the address) is drawn by the page. */
export default function PhoneSteps({ Step }) {
  return SCREENS.map(({ img, w = 600, h, title, text }, i) => (
    <Step key={title} no={BN[i]} title={title}>
      <p>{text}</p>
      <img src={img} width={w} height={h} loading="lazy" alt={`Claude অ্যাপের স্ক্রিন: ${title}`}
        className="mt-3 h-auto w-full max-w-[280px] rounded-xl border border-gray-200" />
    </Step>
  ));
}
