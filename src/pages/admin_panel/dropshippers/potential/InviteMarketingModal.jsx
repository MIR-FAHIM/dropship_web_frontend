/* eslint-disable react/prop-types */
import { useState } from "react";
import { Loader2, Send, X } from "lucide-react";
import { toast } from "sonner";
import { useInviteToMarketingMutation } from "../../../../redux/features/potentialDropshippers";

const firstMessage = (name) =>
  `${name ? `${name}, ` : ""}আপনার প্রোডাক্টের বিজ্ঞাপন চালাতে আমাদের ভেরিফাইড মার্কেটিং এক্সপার্ট সাহায্য করতে পারেন। Hire Experts পেজ থেকে এক্সপার্ট দেখে রিকোয়েস্ট পাঠান।`;

/** Invite one dropshipper to Hire Experts. They choose the expert and agree to the price themselves. */
const InviteMarketingModal = ({ person, onClose }) => {
  const [message, setMessage] = useState(() => firstMessage(person.name));
  const [invite, { isLoading }] = useInviteToMarketingMutation();

  const send = () =>
    invite({ id: person.id, message })
      .unwrap()
      .then(() => {
        toast.success(`${person.name} was invited`);
        onClose();
      })
      .catch((e) => toast.error(e?.data?.message || "Could not send the invitation."));

  return (
    <div className="fixed inset-0 z-[9998] flex items-center justify-center p-3" role="dialog" aria-modal="true" aria-label="Invite to professional marketing">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="relative w-full max-w-lg rounded-2xl bg-white text-sm shadow-2xl">
        <div className="flex items-start justify-between border-b px-5 py-3">
          <div className="min-w-0">
            <h2 className="text-base font-bold">Invite to professional marketing</h2>
            <p className="text-xs text-gray-500">{person.name} gets a notification that opens Hire Experts.</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="rounded-lg p-2 text-gray-400 hover:bg-gray-100"><X className="h-5 w-5" /></button>
        </div>
        <div className="space-y-3 px-5 py-4">
          {person.marketing_invited_at && (
            <p className="rounded-lg bg-amber-50 px-3 py-2 text-xs">
              Already invited on {new Date(person.marketing_invited_at).toLocaleDateString("en-GB", { day: "numeric", month: "long", timeZone: "Asia/Dhaka" })}. This sends it again.
            </p>
          )}
          <textarea
            rows={5}
            maxLength={500}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            aria-label="Message"
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
          />
          <p className="text-xs text-gray-500">They choose the expert and agree to the price themselves. Their request then shows here and in Hire Experts jobs.</p>
        </div>
        <div className="flex justify-end gap-2 border-t px-5 py-3">
          <button type="button" onClick={onClose} className="rounded-lg border border-gray-300 px-4 py-2 font-medium hover:bg-gray-50">Cancel</button>
          <button type="button" onClick={send} disabled={!message.trim() || isLoading} className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 font-semibold text-white hover:bg-red-700 disabled:opacity-40">
            {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />} Send invitation
          </button>
        </div>
      </div>
    </div>
  );
};

export default InviteMarketingModal;
