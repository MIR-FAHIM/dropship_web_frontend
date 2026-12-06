import { useState } from "react";
import PropTypes from "prop-types";
import { CheckCircle2, Facebook, KeyRound, Loader2, Send } from "lucide-react";
import { toast } from "sonner";
import { isValidPixelId } from "../../../utils/metaPixel";
import { useSendMetaTestEventMutation } from "../../../redux/features/resellerStoreProfile";

/**
 * Store settings → Facebook Pixel.
 *  Phase 1: Pixel ID (browser events on product landing pages).
 *  Phase 2: Conversions API access token (server-side Purchase + Delivered) and a test-event button.
 * Only the numeric ID is accepted; the token is write-only (never shown again after saving).
 */
const cleanPixelId = (value) => String(value || "").replace(/[\s-]+/g, "");

function TestEventBox({ profileId }) {
  const [code, setCode] = useState("");
  const [send, { isLoading }] = useSendMetaTestEventMutation();

  const run = async () => {
    if (!code.trim()) return toast.error("Events Manager → Test events থেকে টেস্ট কোডটি দিন");
    try {
      await send({ id: profileId, test_event_code: code.trim() }).unwrap();
      toast.success("টেস্ট ইভেন্ট পাঠানো হয়েছে — Events Manager → Test events এ দেখুন।");
    } catch (err) {
      toast.error(err?.data?.message || "টেস্ট ইভেন্ট পাঠানো যায়নি।");
    }
  };

  return (
    <div className="mt-2 flex flex-col gap-2 sm:flex-row">
      <input
        value={code}
        onChange={(e) => setCode(e.target.value)}
        placeholder="টেস্ট কোড, যেমন TEST12345"
        aria-label="Test event code"
        className="min-w-0 flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm"
      />
      <button
        type="button"
        onClick={run}
        disabled={isLoading}
        className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-blue-600 px-3 py-2 text-xs font-bold text-white hover:bg-blue-700 disabled:opacity-50"
      >
        {isLoading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />} টেস্ট ইভেন্ট পাঠান
      </button>
    </div>
  );
}
TestEventBox.propTypes = { profileId: PropTypes.number.isRequired };

const PixelSettingsField = ({
  value,
  savedValue,
  tokenValue = "",
  tokenSaved = false,
  clearToken = false,
  onClearToken,
  profileId,
  onChange,
  inputClass,
  labelClass,
}) => {
  const cleaned = cleanPixelId(value);
  const invalid = cleaned !== "" && !isValidPixelId(cleaned);
  const connected = isValidPixelId(savedValue) && cleanPixelId(savedValue) === cleaned;
  const serverOn = tokenSaved && !clearToken;

  return (
    <div className="md:col-span-2 rounded-xl border border-blue-100 bg-blue-50/40 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label htmlFor="facebook_pixel_id" className={`${labelClass} mb-0 inline-flex items-center gap-1.5`}>
          <Facebook className="h-3.5 w-3.5 text-blue-600" /> Facebook Pixel ID
        </label>
        {connected && (
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-bold text-emerald-800">
            <CheckCircle2 className="h-3 w-3" /> Pixel connected
          </span>
        )}
      </div>
      <input
        id="facebook_pixel_id"
        name="facebook_pixel_id"
        value={value}
        onChange={onChange}
        inputMode="numeric"
        autoComplete="off"
        placeholder="যেমন: 1234567890123456"
        className={`${inputClass} mt-1.5 ${invalid ? "border-rose-400 focus:border-rose-500 focus:ring-rose-100" : ""}`}
      />
      {invalid ? (
        <p className="mt-1 text-xs font-semibold text-rose-600">শুধু Pixel ID-র সংখ্যাগুলো দিন (১০–২০ ডিজিট)। পুরো কোড পেস্ট করবেন না।</p>
      ) : (
        <p className="mt-1 text-xs text-gray-600">
          আপনার সব প্রোডাক্ট ল্যান্ডিং পেজ এই Pixel-এ PageView, ViewContent, InitiateCheckout ও Purchase পাঠাবে। ফাঁকা রাখলে Pixel বন্ধ থাকবে।
        </p>
      )}

      {/* Phase 2: Conversions API */}
      <div className="mt-4 border-t border-blue-100 pt-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label htmlFor="facebook_capi_token" className={`${labelClass} mb-0 inline-flex items-center gap-1.5`}>
            <KeyRound className="h-3.5 w-3.5 text-blue-600" /> Conversions API access token <span className="normal-case text-gray-400">(ঐচ্ছিক, প্রস্তাবিত)</span>
          </label>
          {serverOn && (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-bold text-emerald-800">
              <CheckCircle2 className="h-3 w-3" /> Server events on
            </span>
          )}
        </div>
        <input
          id="facebook_capi_token"
          name="facebook_capi_token"
          type="password"
          value={tokenValue}
          onChange={onChange}
          autoComplete="new-password"
          disabled={clearToken}
          placeholder={serverOn ? "টোকেন সেভ করা আছে — বদলাতে নতুন টোকেন দিন" : "Events Manager থেকে access token পেস্ট করুন"}
          className={`${inputClass} mt-1.5 disabled:bg-gray-100`}
        />
        <p className="mt-1 text-xs text-gray-600">
          টোকেন দিলে অর্ডার হলেই আমাদের সার্ভার সরাসরি Facebook-এ <b>Purchase</b> পাঠাবে (ব্রাউজার ব্লক হলেও), আর কুরিয়ার ডেলিভারি করলে
          <b> Delivered</b> ইভেন্ট পাঠাবে। টোকেন সেভ করার পর আর দেখানো হয় না।
        </p>
        {tokenSaved && onClearToken && (
          <label className="mt-1.5 inline-flex items-center gap-1.5 text-xs text-rose-700">
            <input type="checkbox" checked={clearToken} onChange={(e) => onClearToken(e.target.checked)} />
            সেভ করলে টোকেন মুছে ফেলুন (server events বন্ধ)
          </label>
        )}

        {serverOn && profileId && (
          <div className="mt-3 rounded-lg bg-white p-3">
            <p className="text-xs font-bold text-gray-800">কাজ করছে কিনা টেস্ট করুন</p>
            <p className="text-[11px] text-gray-500">Events Manager → আপনার Pixel → <b>Test events</b> → Server ট্যাবে যে কোড দেখায় সেটা দিন।</p>
            <TestEventBox profileId={profileId} />
          </div>
        )}
      </div>

      <details className="mt-3 rounded-lg bg-white p-3 text-xs text-gray-700">
        <summary className="cursor-pointer font-bold text-blue-700">Pixel ID ও টোকেন কোথায় পাবো? কিভাবে টেস্ট করবো?</summary>
        <ol className="mt-2 list-decimal space-y-1 pl-5">
          <li>business.facebook.com → <b>Events Manager</b> এ যান।</li>
          <li>বাম পাশে আপনার Pixel (Dataset) সিলেক্ট করুন। না থাকলে <b>Connect data → Web</b> দিয়ে নতুন বানান।</li>
          <li>Pixel নামের নিচে বা <b>Settings</b> ট্যাবে যে লম্বা সংখ্যা আছে সেটাই Pixel ID — কপি করে এখানে বসান।</li>
          <li>
            একই <b>Settings</b> পেজে নিচে <b>Conversions API → Generate access token</b> চাপুন, টোকেনটি কপি করে উপরের টোকেন ঘরে বসান, তারপর Save।
            টোকেন কাউকে দেবেন না।
          </li>
          <li>
            টেস্ট: Events Manager → <b>Test events</b> খুলে কোডটি নিয়ে উপরে “টেস্ট ইভেন্ট পাঠান” চাপুন। ব্রাউজার Pixel টেস্ট করতে প্রোডাক্ট পেজের লিংক দিয়ে পেজ খুলুন,
            অথবা Chrome-এ <b>Meta Pixel Helper</b> এক্সটেনশন ব্যবহার করুন।
          </li>
          <li>
            অ্যাড বানানোর সময় Website-এ প্রোডাক্ট পেজের লিংক দিন। Conversion event হিসেবে <b>Purchase</b> দিন; ফেক অর্ডার বেশি হলে
            কয়েক দিন ডেটা জমার পর <b>Delivered</b> (custom event) দিয়ে অপটিমাইজ করুন — Facebook তখন যারা সত্যি পার্সেল নেয় তাদের খুঁজবে।
          </li>
        </ol>
        <p className="mt-2 text-gray-500">
          ড্রাফট (unpublished) পেজে Pixel চলে না। Delivered ইভেন্ট শুধু সেই অর্ডারে যায় যেগুলো ResellerBrain-এ পাঠানো হয়েছে এবং কুরিয়ার ডেলিভারি করেছে।
          অ্যাড থেকে আসা অর্ডারগুলো অর্ডার লিস্টে “Facebook Ad” ট্যাগ দিয়ে দেখাবে।
        </p>
      </details>
    </div>
  );
};

PixelSettingsField.propTypes = {
  value: PropTypes.string,
  savedValue: PropTypes.string,
  tokenValue: PropTypes.string,
  tokenSaved: PropTypes.bool,
  clearToken: PropTypes.bool,
  onClearToken: PropTypes.func,
  profileId: PropTypes.number,
  onChange: PropTypes.func.isRequired,
  inputClass: PropTypes.string.isRequired,
  labelClass: PropTypes.string.isRequired,
};

export default PixelSettingsField;
