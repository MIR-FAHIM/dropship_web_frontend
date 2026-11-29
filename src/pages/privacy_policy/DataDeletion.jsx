import PropTypes from "prop-types";
import { useSearchParams } from "react-router-dom";

/**
 * Public page /data-deletion (no login).
 * - The "Data deletion instructions URL" in the Meta (Facebook) app settings.
 * - The status link Meta shows after a deletion request: POST /api/facebook/data-deletion
 *   answers with /data-deletion?code=XXXX (FacebookConnectController::dataDeletion).
 */
const SUPPORT_EMAIL = "Support@resellerbrain.com";
const SUPPORT_PHONE = "+8801941606310";

const Step = ({ n, title, children }) => (
  <div className="p-6">
    <h2 className="mb-3 flex items-center gap-3 text-lg font-bold text-gray-800">
      <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-blue-600 text-sm text-white">{n}</span>
      {title}
    </h2>
    <div className="space-y-2 text-sm leading-relaxed text-gray-600">{children}</div>
  </div>
);

Step.propTypes = {
  n: PropTypes.string.isRequired,
  title: PropTypes.string.isRequired,
  children: PropTypes.node,
};

const DataDeletionPage = () => {
  const [params] = useSearchParams();
  // Only letters and digits, so nothing odd from the URL is shown on the page.
  const code = (params.get("code") || "").replace(/[^A-Za-z0-9]/g, "").slice(0, 32);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="mx-auto max-w-3xl px-4 py-12">
        <div className="mb-10 text-center">
          <div className="mb-4 inline-flex h-14 w-14 items-center justify-center rounded-full bg-blue-100">
            <span className="text-2xl" aria-hidden="true">&#128465;</span>
          </div>
          <h1 className="mb-2 text-3xl font-bold text-gray-900">Facebook Data Deletion</h1>
          <p className="text-base font-semibold text-blue-600">Platform: Reseller Brain</p>
          <p className="mt-2 text-sm text-gray-500">ফেসবুকের তথ্য মুছে ফেলার নিয়ম</p>
        </div>

        {code && (
          <div className="mb-6 rounded-2xl border border-green-200 bg-green-50 p-5 text-sm text-green-900" role="status">
            <p className="font-bold">Your deletion request has been received.</p>
            <p className="mt-1">
              Your Facebook access to Reseller Brain has been removed and your connected pages are disconnected.
              Confirmation code: <code className="rounded bg-white px-1.5 py-0.5 font-mono font-bold">{code}</code>
            </p>
            <p className="mt-1">আপনার অনুরোধ পেয়েছি। আরও তথ্য মুছতে চাইলে এই কোডসহ আমাদের সাথে যোগাযোগ করুন।</p>
          </div>
        )}

        <div className="divide-y divide-gray-100 rounded-2xl border border-gray-200 bg-white shadow-sm">
          <div className="p-6">
            <h2 className="mb-3 text-lg font-bold text-gray-800">What Facebook data we keep</h2>
            <p className="mb-3 text-sm leading-relaxed text-gray-600">
              When you connect your Facebook pages to Reseller Brain, we keep only what is needed to post your products to your pages:
            </p>
            <ul className="list-disc space-y-1 pl-5 text-sm text-gray-600">
              <li>Your Facebook user ID and name.</li>
              <li>The pages you chose to connect: page ID, page name and picture.</li>
              <li>Access tokens that let us post to those pages when you ask us to.</li>
              <li>Posts you made through Reseller Brain: post link, caption, scheduled time, and their likes, comments and shares count.</li>
            </ul>
            <p className="mt-3 text-sm text-gray-600">We do not read your private messages, friends list or personal timeline, and we never sell this data.</p>
          </div>

          <Step n="1" title="Disconnect a page in Reseller Brain">
            <p>Log in to Reseller Brain, open <strong>Facebook Page</strong> from the menu and click <strong>Disconnect</strong> on the page. Its access token is deleted at once and we can no longer post to that page.</p>
            <p className="text-gray-500">রিসেলার ব্রেইনে লগইন করে Facebook Page মেনু থেকে পেজটি Disconnect করুন।</p>
          </Step>

          <Step n="2" title="Remove the app from your Facebook account">
            <p>On Facebook, go to <strong>Settings &amp; privacy → Settings → Business integrations</strong> (on some accounts: <strong>Apps and websites</strong>), find <strong>Reseller Brain</strong> and click <strong>Remove</strong>.</p>
            <p>Facebook then sends us a deletion request. We automatically delete all your Facebook access tokens and disconnect your pages, and Facebook shows you a confirmation code.</p>
            <p className="text-gray-500">ফেসবুকের Settings থেকে Business integrations-এ গিয়ে Reseller Brain রিমুভ করুন।</p>
          </Step>

          <Step n="3" title="Ask us to delete everything">
            <p>To also delete your saved page details and post history, contact us from the phone number or email of your Reseller Brain account with the subject <strong>“Facebook data deletion”</strong>. Add your confirmation code if you have one.</p>
            <ul className="space-y-1">
              <li>Email: <span className="select-all font-semibold text-gray-800">{SUPPORT_EMAIL}</span></li>
              <li>Phone: <span className="select-all font-semibold text-gray-800">{SUPPORT_PHONE}</span></li>
            </ul>
            <p>We delete the data within 30 days and let you know when it is done.</p>
            <p className="text-gray-500">সব তথ্য মুছতে চাইলে আপনার অ্যাকাউন্টের ফোন বা ইমেইল থেকে আমাদের জানান। ৩০ দিনের মধ্যে মুছে ফেলা হবে।</p>
          </Step>

          <div className="p-6 text-sm text-gray-600">
            <p>More about how we handle your information: <a href="/privacy-policy" className="text-blue-600 hover:underline">Privacy Policy</a>.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DataDeletionPage;
