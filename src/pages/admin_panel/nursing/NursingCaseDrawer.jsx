import { useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { CheckCircle2, Circle, ExternalLink, Loader2, MessageCircle, Phone, X } from "lucide-react";
import {
  useAddNursingNoteMutation,
  useAssignNursingCaseMutation,
  useGetNursingCaseQuery,
  useMoveNursingStageMutation,
  useSaveNursingAnswersMutation,
} from "../../../redux/features/nursing";
import TakeCareForm from "../../../components/takecare/TakeCareForm";
import VerifiedBadge from "../../../components/shared/VerifiedBadge";
import WaTemplateSendModal from "../../../components/shared/WaTemplateSendModal";
import {
  AGE_RANGES,
  FLAG_LABELS,
  GENDERS,
  SCORE_BANDS,
  TIME_OPTIONS,
  YES_NO_QUESTIONS,
  findStage,
  labelOf,
} from "../../../components/takecare/takeCare.constants";

const fmt = (v) =>
  v ? new Date(v).toLocaleString("en-GB", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Dhaka" }) : "—";

const waUrl = (phone) => {
  const n = String(phone || "").replace(/\D/g, "");
  if (!n) return null;
  return `https://wa.me/${n.startsWith("880") ? n : n.startsWith("0") ? `88${n}` : n}`;
};

// What an admin can do from each stage (first order / professional are automatic).
const ACTIONS = {
  setup: [
    { to: "review", label: "Send to review", tone: "amber" },
    { to: "paused", label: "Pause", tone: "gray", needsNote: true },
    { to: "dropped", label: "Drop", tone: "red", needsNote: true },
  ],
  review: [
    { to: "initial_working", label: "✓ Approve → Initial working", tone: "green" },
    { to: "setup", label: "Send back to setup", tone: "gray", needsNote: true },
    { to: "dropped", label: "Drop", tone: "red", needsNote: true },
  ],
  initial_working: [
    { to: "review", label: "Back to review", tone: "gray", needsNote: true },
    { to: "paused", label: "Pause", tone: "gray", needsNote: true },
    { to: "dropped", label: "Drop", tone: "red", needsNote: true },
  ],
  first_order: [{ to: "paused", label: "Pause", tone: "gray", needsNote: true }],
  professional: [],
  paused: [
    { to: "setup", label: "Resume in setup", tone: "amber" },
    { to: "initial_working", label: "Resume in initial working", tone: "green" },
    { to: "dropped", label: "Drop", tone: "red", needsNote: true },
  ],
  dropped: [{ to: "setup", label: "Restart in setup", tone: "amber" }],
};
const TONES = {
  green: "bg-emerald-600 text-white hover:bg-emerald-700",
  amber: "bg-amber-500 text-white hover:bg-amber-600",
  gray: "border border-gray-300 text-gray-700 hover:bg-gray-50",
  red: "border border-red-300 text-red-700 hover:bg-red-50",
};

const NursingCaseDrawer = ({ caseId, admins, onClose }) => {
  const { data, isLoading, isError } = useGetNursingCaseQuery(caseId, { skip: !caseId });
  const [move, { isLoading: moving }] = useMoveNursingStageMutation();
  const [assign] = useAssignNursingCaseMutation();
  const [addNote, { isLoading: noting }] = useAddNursingNoteMutation();
  const [saveAnswers, { isLoading: savingAnswers }] = useSaveNursingAnswersMutation();
  const [note, setNote] = useState("");
  const [fillForm, setFillForm] = useState(false);
  const [waOpen, setWaOpen] = useState(false); // WhatsApp template window

  const c = data?.data;
  const stage = findStage(c?.stage);

  const doMove = async (action) => {
    let reason = null;
    if (action.needsNote) {
      reason = window.prompt(`${action.label}: write a reason`, "");
      if (reason === null) return;
      if (!reason.trim()) return toast.error("Write a reason.");
    }
    try {
      await move({ id: c.id, stage: action.to, note: reason?.trim() || undefined }).unwrap();
      toast.success(`Moved to ${findStage(action.to)?.label}`);
    } catch (err) {
      toast.error(err?.data?.message || "Could not move");
    }
  };

  const submitNote = async (e) => {
    e.preventDefault();
    if (!note.trim()) return;
    try {
      await addNote({ id: c.id, note: note.trim() }).unwrap();
      setNote("");
    } catch (err) {
      toast.error(err?.data?.message || "Could not save the note");
    }
  };

  return (
    <>
    <div className="fixed inset-0 z-[900] flex justify-end bg-black/40" onClick={onClose}>
      <aside className="h-full w-full max-w-2xl overflow-y-auto bg-white shadow-2xl" onClick={(e) => e.stopPropagation()} aria-label="Nursing case">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-gray-100 bg-white px-5 py-3">
          <p className="text-sm font-bold text-gray-900">Nursing case</p>
          <button type="button" onClick={onClose} className="rounded-lg p-1.5 text-gray-500 hover:bg-gray-100" aria-label="Close">
            <X className="h-5 w-5" />
          </button>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-20"><Loader2 className="h-7 w-7 animate-spin text-gray-400" /></div>
        ) : isError || !c ? (
          <p className="p-6 text-sm text-red-600">Could not load this case.</p>
        ) : (
          <div className="space-y-5 p-5">
            {/* Who */}
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="flex items-center gap-2 text-lg font-bold text-gray-900">
                  {c.user?.name} <VerifiedBadge verified={c.user?.is_verified} />
                </p>
                <p className="text-sm text-gray-500">
                  {c.user?.business_name || "No shop name"} · <span className="font-mono">{c.user?.phone}</span>
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  <Link to={`/admin-panel/dropshippers/${c.user?.id}`} className="text-xs font-semibold text-indigo-700 hover:underline">
                    Dropshipper page →
                  </Link>
                  {c.lead_id && (
                    <Link to={`/admin-panel/leads/manage?search=${encodeURIComponent(c.user?.phone || "")}`} className="text-xs font-semibold text-indigo-700 hover:underline">
                      Lead →
                    </Link>
                  )}
                </div>
              </div>
              <div className="flex gap-1.5">
                {c.user?.phone && (
                  <a href={`tel:${c.user.phone}`} className="inline-flex items-center gap-1 rounded-lg border border-blue-300 bg-blue-50 px-2.5 py-1.5 text-xs font-semibold text-blue-700">
                    <Phone className="h-3.5 w-3.5" /> Call
                  </a>
                )}
                {waUrl(c.user?.phone) && (
                  <button type="button" onClick={() => setWaOpen(true)} className="inline-flex items-center gap-1 rounded-lg border border-emerald-300 bg-emerald-50 px-2.5 py-1.5 text-xs font-semibold text-emerald-700">
                    <MessageCircle className="h-3.5 w-3.5" /> WhatsApp
                  </button>
                )}
              </div>
            </div>

            {/* Stage + score */}
            <div className="grid gap-3 sm:grid-cols-3">
              <div className={`rounded-xl border p-3 ${stage?.className}`}>
                <p className="text-[11px] font-semibold opacity-80">Stage</p>
                <p className="text-base font-black">{stage?.label}</p>
                <p className="text-[11px] opacity-80">{c.days_in_stage ?? 0} day(s) here{c.stuck ? " · ⚠ stuck" : ""}</p>
              </div>
              <div className="rounded-xl border border-gray-200 p-3">
                <p className="text-[11px] font-semibold text-gray-500">Score</p>
                <p className="text-base font-black text-gray-900">{c.score != null ? `${c.score} / 10` : "Form not filled"}</p>
                {c.score_band && <span className={`mt-0.5 inline-block rounded-full border px-2 py-0.5 text-[10px] font-bold ${SCORE_BANDS[c.score_band]?.className}`}>{SCORE_BANDS[c.score_band]?.label}</span>}
              </div>
              <div className="rounded-xl border border-gray-200 p-3">
                <p className="text-[11px] font-semibold text-gray-500">Orders</p>
                <p className="text-sm text-gray-800">
                  <b>{c.orders?.total ?? 0}</b> placed · <b>{c.orders?.delivered ?? 0}</b> delivered · <b>{c.orders?.completed ?? 0}</b>/5 completed
                </p>
              </div>
            </div>
            {c.flags?.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {c.flags.map((f) => (
                  <span key={f} className="rounded-full border border-red-200 bg-red-50 px-2 py-0.5 text-[11px] font-semibold text-red-700">{FLAG_LABELS[f] || f}</span>
                ))}
              </div>
            )}
            {c.stage_note && <p className="rounded-lg bg-gray-50 px-3 py-2 text-xs text-gray-600">Last reason: {c.stage_note}</p>}

            {/* Actions */}
            <div className="flex flex-wrap items-center gap-2">
              {(ACTIONS[c.stage] || []).map((a) => (
                <button key={a.to} type="button" disabled={moving} onClick={() => doMove(a)} className={`rounded-lg px-3 py-1.5 text-xs font-bold disabled:opacity-50 ${TONES[a.tone]}`}>
                  {a.label}
                </button>
              ))}
              <select
                value={c.assigned_to?.id || ""}
                onChange={async (e) => {
                  try {
                    await assign({ id: c.id, admin_id: e.target.value ? Number(e.target.value) : null }).unwrap();
                  } catch (err) {
                    toast.error(err?.data?.message || "Could not assign");
                  }
                }}
                className="ml-auto rounded-lg border border-gray-300 px-2 py-1.5 text-xs"
                aria-label="Assigned admin"
              >
                <option value="">Not assigned</option>
                {(admins || []).map((ad) => (
                  <option key={ad.id} value={ad.id}>{ad.name}</option>
                ))}
              </select>
            </div>

            {/* Setup tasks + links */}
            <div className="rounded-xl border border-gray-200 p-4">
              <p className="mb-2 text-sm font-bold text-gray-900">Setup tasks ({c.tasks_done}/{c.tasks_total})</p>
              <ul className="space-y-1.5">
                {(c.tasks || []).map((t) => (
                  <li key={t.key} className="flex items-center gap-2 text-sm">
                    {t.done_at ? <CheckCircle2 className="h-4 w-4 text-emerald-600" /> : <Circle className="h-4 w-4 text-gray-300" />}
                    <span className={t.done_at ? "text-gray-500 line-through" : "text-gray-800"}>{t.label}</span>
                  </li>
                ))}
              </ul>
              {(c.facebook_page_links?.length > 0 || c.ecommerce_link) && (
                <div className="mt-3 space-y-1 border-t border-gray-100 pt-3">
                  {c.facebook_page_links.map((l) => (
                    <a key={l} href={l} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-xs font-medium text-blue-700 hover:underline">
                      <ExternalLink className="h-3 w-3" /> {l.replace(/^https?:\/\//, "")}
                    </a>
                  ))}
                  {c.ecommerce_link && (
                    <a href={c.ecommerce_link} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-xs font-medium text-purple-700 hover:underline">
                      <ExternalLink className="h-3 w-3" /> Site: {c.ecommerce_link.replace(/^https?:\/\//, "")}
                    </a>
                  )}
                </div>
              )}
            </div>

            {/* Answers */}
            <div className="rounded-xl border border-gray-200 p-4">
              <div className="mb-2 flex items-center justify-between">
                <p className="text-sm font-bold text-gray-900">Take Care answers</p>
                <button type="button" onClick={() => setFillForm((v) => !v)} className="text-xs font-semibold text-indigo-700 hover:underline">
                  {fillForm ? "Close form" : c.answers ? "Edit answers" : "Fill in for them"}
                </button>
              </div>
              {fillForm ? (
                <TakeCareForm
                  initial={c.answers ? { ...c.answers, facebook_page_links: c.facebook_page_links, ecommerce_link: c.ecommerce_link || "" } : null}
                  submitting={savingAnswers}
                  submitLabel="Save answers"
                  onSubmit={async (answers) => {
                    await saveAnswers({ id: c.id, ...answers }).unwrap();
                    toast.success("Answers saved, score updated");
                    setFillForm(false);
                  }}
                />
              ) : c.answers ? (
                <dl className="grid gap-x-4 gap-y-1.5 text-xs sm:grid-cols-2">
                  {YES_NO_QUESTIONS.map((q) => (
                    <div key={q.key} className="flex justify-between gap-2 border-b border-gray-50 py-1">
                      <dt className="text-gray-500">{q.en}</dt>
                      <dd className={`font-semibold ${c.answers[q.key] ? "text-emerald-700" : "text-gray-400"}`}>
                        {c.answers[q.key] ? "Yes" : "No"}
                        {q.key === "has_facebook_page" && c.answers.has_facebook_page ? ` (${c.answers.facebook_page_count})` : ""}
                      </dd>
                    </div>
                  ))}
                  <div className="flex justify-between gap-2 border-b border-gray-50 py-1"><dt className="text-gray-500">Age</dt><dd className="font-semibold">{labelOf(AGE_RANGES, c.answers.age_range)}</dd></div>
                  <div className="flex justify-between gap-2 border-b border-gray-50 py-1"><dt className="text-gray-500">Gender</dt><dd className="font-semibold">{c.answers.gender ? labelOf(GENDERS, c.answers.gender) : "—"}</dd></div>
                  <div className="flex justify-between gap-2 border-b border-gray-50 py-1"><dt className="text-gray-500">Sales self-rating</dt><dd className="font-semibold">{"★".repeat(c.answers.sales_rating || 0)}</dd></div>
                  <div className="flex justify-between gap-2 border-b border-gray-50 py-1"><dt className="text-gray-500">Time per day</dt><dd className="font-semibold">{labelOf(TIME_OPTIONS, c.answers.time_available)}</dd></div>
                  {c.answers.interest_categories && <div className="sm:col-span-2 py-1"><dt className="inline text-gray-500">Interested in: </dt><dd className="inline font-semibold">{c.answers.interest_categories}</dd></div>}
                  {c.answers.best_call_time && <div className="sm:col-span-2 py-1"><dt className="inline text-gray-500">Best time to call: </dt><dd className="inline font-semibold">{c.answers.best_call_time}</dd></div>}
                </dl>
              ) : (
                <p className="text-xs text-gray-500">Not filled in yet. Send them the form link, or fill it in during your call.</p>
              )}
            </div>

            {/* Timeline */}
            <div className="rounded-xl border border-gray-200 p-4">
              <p className="mb-2 text-sm font-bold text-gray-900">Timeline</p>
              <form onSubmit={submitNote} className="mb-3 flex gap-2">
                <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Add a note (call result, what you taught…)" className="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm" />
                <button type="submit" disabled={noting || !note.trim()} className="rounded-lg bg-gray-900 px-3 text-xs font-bold text-white disabled:opacity-40">Add</button>
              </form>
              <ol className="space-y-2">
                {(c.events || []).map((e) => (
                  <li key={e.id} className="border-l-2 border-gray-200 pl-3 text-xs">
                    <p className="text-gray-800">
                      {e.to_stage ? (
                        <b>{e.from_stage ? `${findStage(e.from_stage)?.label} → ` : ""}{findStage(e.to_stage)?.label}</b>
                      ) : (
                        <b className="capitalize">{e.type}</b>
                      )}
                      {e.note ? ` — ${e.note}` : ""}
                    </p>
                    <p className="text-gray-400">{fmt(e.created_at)} · {e.actor?.name || (e.type === "auto" ? "Automatic" : "System")}</p>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        )}
      </aside>
    </div>
    {c && (
      <WaTemplateSendModal
        open={waOpen}
        onClose={() => setWaOpen(false)}
        targetType="user"
        targetId={c.user?.id || c.user_id}
        phone={c.user?.phone}
        name={c.user?.name}
        audiences={["nursing", "dropshipper"]}
      />
    )}
    </>
  );
};

export default NursingCaseDrawer;
