/* eslint-disable react/prop-types */
import { toast } from "sonner";
import { Bot, CheckCircle2, Copy, ExternalLink, KeyRound, Loader2, Lock, ShieldCheck, Unplug } from "lucide-react";
import { useDisconnectAdminClaudeMutation, useGetAdminClaudeConnectionQuery } from "../../../redux/features/claudeConnect";

/**
 * Admin panel → Claude AI: connect the admin's own Claude account, read-only. Who may connect is decided on the
 * server (php artisan connector:admin-add), never here. This page guides, disconnects and shows every use.
 */
const CONNECTORS_URL = "https://claude.ai/customize/connectors";

const QUESTIONS = [
  "How many orders came today in ResellerBrain, and how many were cancelled?",
  "Show this month's cash in and cash out in ResellerBrain",
  "Which vendors will the admin give money to in ResellerBrain, and how much?",
  "Which dropshippers stopped ordering in the last 30 days in ResellerBrain?",
  "Give me the update report of potential dropshippers in ResellerBrain for the last 7 days, in detail",
  "Which potential dropshippers in ResellerBrain are ready to start or need a follow-up today?",
  "Which best selling ResellerBrain products have less than 10 in stock?",
  "What does not match with CarryBee in ResellerBrain?",
  "Which WhatsApp chats in ResellerBrain wait for our reply, and what do they want?",
  "Which ResellerBrain leads should we call today?",
  "Summarise the open support tickets in ResellerBrain",
  "Guide me step by step through an ad job in ResellerBrain, from the request to the report",
  "What do I have to do today for the ad jobs in ResellerBrain? Guide me one by one",
  "Give me the ad jobs report of ResellerBrain for the last 7 days: spend, results, income and what is missing",
  "Which ResellerBrain marketers did not send daily ad results, and which NID papers wait for my check?",
  "Which marketers will the admin give commission to in ResellerBrain, and how much?",
];

const EVENTS = {
  "looked up": { label: "Looked up", tone: "bg-indigo-50 text-indigo-800" },
  "signed in": { label: "Signed in", tone: "bg-emerald-50 text-emerald-800" },
  connected: { label: "Connected", tone: "bg-emerald-50 text-emerald-800" },
  disconnected: { label: "Disconnected", tone: "bg-gray-100 text-gray-700" },
  "sign-in refused": { label: "Sign-in refused", tone: "bg-rose-50 text-rose-800" },
  "added to the list": { label: "Added to the list", tone: "bg-amber-50 text-gray-900" },
  "removed from the list": { label: "Removed from the list", tone: "bg-amber-50 text-gray-900" },
};

const copyText = async (text, done) => {
  try {
    await navigator.clipboard.writeText(text);
    toast.success(done);
  } catch {
    toast.error("Could not copy. Select the text and copy it yourself.");
  }
};

const when = (iso) =>
  iso ? new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Dhaka", day: "numeric", month: "short", hour: "numeric", minute: "2-digit", hour12: true }).format(new Date(iso)) : "";

const Step = ({ no, title, children }) => (
  <li className="flex gap-3">
    <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-indigo-100 text-sm font-bold text-indigo-800">{no}</span>
    <div className="min-w-0 flex-1">
      <p className="font-semibold text-gray-900">{title}</p>
      <div className="mt-1 text-sm text-gray-600">{children}</div>
    </div>
  </li>
);

const CopyLine = ({ text, done }) => (
  <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
    <code className="min-w-0 flex-1 select-all break-all rounded-lg bg-gray-100 px-3 py-2 text-xs text-gray-800">{text}</code>
    <button type="button" onClick={() => copyText(text, done)}
      className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl border border-gray-300 px-4 text-sm font-semibold text-gray-800 hover:bg-gray-50">
      <Copy className="h-4 w-4" /> Copy
    </button>
  </div>
);

const NotOnList = () => (
  <section className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm text-gray-900">
    <h2 className="flex items-center gap-2 text-base font-bold"><KeyRound className="h-5 w-5 shrink-0" /> This account is not on the list yet</h2>
    <p className="mt-1">For safety an admin can only be added on the server. In the server terminal, in the API folder, run this with your admin email:</p>
    <div className="mt-3"><CopyLine text="php artisan connector:admin-add YOUR_ADMIN_EMAIL" done="Command copied" /></div>
    <p className="mt-3">It shows a key for Google Authenticator on your phone. Type the app&apos;s 6-digit code there once, then open this page again.</p>
  </section>
);

const Steps = ({ address }) => (
  <ol className="space-y-5">
    <Step no="1" title="Copy this address"><CopyLine text={address} done="Address copied" /></Step>
    <Step no="2" title="Add it in Claude">
      <p>Press <b>Add</b> → <b>Add custom connector</b>, paste the address and name it <b>ResellerBrain Admin</b>. Leave the rest as it is.</p>
      <a href={CONNECTORS_URL} target="_blank" rel="noopener noreferrer"
        className="mt-2 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-indigo-700 px-5 text-sm font-bold text-white hover:bg-indigo-800">
        <ExternalLink className="h-4 w-4" /> Open Claude
      </a>
    </Step>
    <Step no="3" title="Sign in">
      <p>Press <b>Connect</b>. On the ResellerBrain page give your admin login, password and the 6-digit code from the authenticator app.</p>
    </Step>
  </ol>
);

const Questions = () => (
  <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
    <h2 className="text-base font-bold text-gray-900">Questions to start with</h2>
    <p className="mt-0.5 text-sm text-gray-600">Press one: it is copied and Claude opens. Paste it if the chat is empty.</p>
    <ul className="mt-3 grid gap-2 sm:grid-cols-2">
      {QUESTIONS.map((text) => (
        <li key={text}>
          <a href={`https://claude.ai/new?q=${encodeURIComponent(text)}`} target="_blank" rel="noopener noreferrer" onClick={() => copyText(text, "Question copied")}
            className="flex h-full rounded-xl border border-gray-200 p-3 text-sm font-medium text-gray-900 hover:border-indigo-400 hover:bg-indigo-50">{text}</a>
        </li>
      ))}
    </ul>
  </section>
);

const Log = ({ rows }) => (
  <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
    <h2 className="text-base font-bold text-gray-900">Log of use</h2>
    <p className="mt-0.5 text-sm text-gray-600">The latest 50, for all admins. If you see something you did not do, disconnect and change your password.</p>
    {rows.length ? (
      <ul className="mt-3 divide-y divide-gray-100">
        {rows.map((row) => {
          const event = EVENTS[row.event] || { label: row.event, tone: "bg-gray-100 text-gray-700" };
          return (
            <li key={row.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 py-2.5 text-sm">
              <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${event.tone}`}>{event.label}</span>
              <span className="font-medium text-gray-900">{row.who || "Unknown account"}</span>
              <time dateTime={row.at} className="ml-auto text-xs text-gray-600">{when(row.at)}</time>
              {row.detail && <span className="w-full break-words text-xs text-gray-600">{row.detail}</span>}
            </li>
          );
        })}
      </ul>
    ) : <p className="mt-3 text-sm text-gray-600">Nothing yet.</p>}
  </section>
);

export default function AdminClaudeAi() {
  const { data, isLoading, error, refetch } = useGetAdminClaudeConnectionQuery(undefined, { refetchOnMountOrArgChange: true, refetchOnFocus: true });
  const [disconnect, { isLoading: closing }] = useDisconnectAdminClaudeMutation();
  const info = data?.data;

  const onDisconnect = async () => {
    if (!window.confirm("Disconnect Claude from your admin account? Claude can not read anything after this. You can connect again later.")) return;
    try {
      await disconnect().unwrap();
      toast.success("Claude is disconnected");
    } catch {
      toast.error("Could not disconnect. Try again.");
    }
  };

  return (
    <div className="mx-auto w-full max-w-3xl space-y-5 p-4 sm:p-6">
      <header>
        <h1 className="flex items-center gap-2 text-xl font-bold text-gray-900"><Bot className="h-6 w-6 text-indigo-700" /> Claude AI for admin</h1>
        <p className="mt-1 text-sm text-gray-600">Connect your own Claude account and ask about orders, cash, vendors, dropshippers, stock, WhatsApp chats, leads, tickets, KYC, marketers and their ad jobs. It can also guide you through an ad job, step by step. Claude can only read.</p>
      </header>

      {isLoading ? (
        <div className="flex items-center gap-2 py-10 text-sm text-gray-600"><Loader2 className="h-4 w-4 animate-spin" /> Loading…</div>
      ) : !info ? (
        <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-gray-900">
          <span>{error?.status === 403 ? "Only an admin account can open this page." : "Could not load the Claude connection."}</span>
          {error?.status !== 403 && <button type="button" onClick={refetch} className="min-h-11 rounded-xl border border-amber-300 px-4 font-semibold">Try again</button>}
        </div>
      ) : (
        <>
          {!info.can_connect ? <NotOnList /> : info.connected ? (
            <section className="flex flex-col gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-2 text-emerald-900">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />
                <div>
                  <p className="font-bold">Claude is connected</p>
                  <p className="text-sm">{info.last_used_at ? `Last used: ${when(info.last_used_at)}` : `Connected: ${when(info.connected_at)}`}</p>
                </div>
              </div>
              <button type="button" onClick={onDisconnect} disabled={closing}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-rose-200 bg-white px-4 text-sm font-semibold text-rose-700 hover:bg-rose-50 disabled:opacity-60">
                {closing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Unplug className="h-4 w-4" />} Disconnect
              </button>
            </section>
          ) : (
            <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
              <h2 className="mb-4 text-base font-bold text-gray-900">How to connect</h2>
              <Steps address={info.address} />
            </section>
          )}

          {info.connected && <Questions />}
          <Log rows={info.log || []} />

          <section className="rounded-2xl border border-gray-200 bg-gray-50 p-5 text-sm text-gray-700">
            <h2 className="flex items-center gap-2 font-bold text-gray-900"><ShieldCheck className="h-4 w-4" /> Good to know</h2>
            <ul className="mt-2 list-disc space-y-1.5 pl-5">
              <li>Claude can not change orders, prices, payments or users.</li>
              <li>Phone numbers, emails, passwords, bank accounts, transaction numbers, KYC and NID documents are not sent. Names of dropshippers, vendors, marketers and leads, prices and money totals are.</li>
              <li>WhatsApp chats and tickets are sent as text, without photos and files. If someone typed a customer&apos;s name or address in a message, Claude sees it.</li>
              <li>Reading a chat here does not mark it as read.</li>
              <li>What Claude reads becomes part of your chat in your Claude account. Do not share those chats.</li>
              <li>The connection ends after 14 days without use, after 90 days in any case, and when your password changes.</li>
            </ul>
            <p className="mt-3 flex gap-2 font-semibold text-gray-900"><Lock className="mt-0.5 h-4 w-4 shrink-0" /> Give your password and code only on the ResellerBrain sign-in page, never in a chat.</p>
          </section>
        </>
      )}
    </div>
  );
}
