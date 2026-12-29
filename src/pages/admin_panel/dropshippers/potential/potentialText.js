/** Words and small rules of the Potential Dropshippers page. The points come from the server. */

/** The way to a campaign or professional marketing. The server reads the step from campaigns and hire requests. */
export const STAGES = [
  { key: "new", label: "To invite", help: "Nothing sent yet" },
  { key: "invited", label: "Invited", help: "Waiting for their answer" },
  { key: "agreed", label: "Ready to start", help: "Said yes or asked for an expert" },
  { key: "running", label: "Running", help: "Ads on or expert working" },
];

export const TRACKS = { campaign: "Campaign", marketing: "Professional marketing" };

const HIRE = { requested: "Asked for an expert", contacted: "Expert request in progress", active: "Expert is working", completed: "Expert job completed" };
export const hireText = (h) => HIRE[h.status] || h.status;

/** What the admin does next with this person. */
export const nextStep = (p) => {
  if (p.stage === "running") return "Follow the results";
  if (p.stage === "agreed" && p.track === "marketing") return "Give the request to an expert";
  if (p.stage === "agreed") {
    return p.recommended.some((r) => r.answer === "help") ? "Needs help: start the ad together, or invite to pro marketing" : "Help them start the ad";
  }
  if (p.stage === "invited") return "Ask for their answer on WhatsApp";
  return GROUPS.find((g) => g.key === p.group)?.todo;
};

export const GROUPS = [
  { key: "said_yes", label: "Said yes or asked for help", todo: "Help them start the ad" },
  { key: "almost_ordered", label: "Opened Quick Order, did not order", todo: "Ask what stopped them, then invite" },
  { key: "never_ordered", label: "Never ordered", todo: "Invite with a product they open often" },
  { key: "looking_again", label: "Ordered before, looking again", todo: "Invite with a new product" },
  { key: "active_seller", label: "Active sellers", todo: "Already selling: invite to pro marketing to sell more" },
];

export const STATUSES = [
  { key: "new", label: "New", chip: "bg-white text-gray-900" },
  { key: "contacted", label: "Contacted", chip: "bg-blue-100 text-gray-900" },
  { key: "follow_up", label: "Follow up", chip: "bg-amber-100 text-gray-900" },
  { key: "ordered", label: "Ordered", chip: "bg-emerald-100 text-gray-900" },
  { key: "not_interested", label: "Not interested", chip: "bg-gray-100 text-gray-500" },
  { key: "hidden", label: "Hidden (test account)", chip: "bg-gray-100 text-gray-500" },
];

export const LEVELS = {
  hot: { label: "Hot", chip: "bg-red-600 text-white" },
  warm: { label: "Warm", chip: "bg-amber-400 text-amber-950" },
  low: { label: "Quiet now", chip: "bg-gray-200 text-gray-700" },
};

export const ANSWERS = { run: "Will run ads", help: "Needs help", running: "Ad is running", no: "Not interested" };

const times = (n) => `${n} ${n === 1 ? "time" : "times"}`;

export const reasonText = ({ key, value }) =>
  ({
    answered: `Said: ${ANSWERS[value] || value}`,
    quick_order: `Opened Quick Order ${times(value)}, no order`,
    days_back: `Opened products on ${value} days`,
    opens: `Opened products ${times(value)}`,
    material: `Took photos, text or video ${times(value)}`,
    landing_page: "Made a landing page",
    take_care: "Sent the Take Care form",
    ordered_before: `Ordered before (${value})`,
  })[key] || key;

/** Finished with, or put away: not shown until the admin picks that status. */
export const isPutAway = (p) => p.status === "not_interested" || p.status === "hidden";

export const matches = (p, { stage, group, level, status, track, search }) => {
  const words = search.trim().toLowerCase();
  return (
    (status ? p.status === status : !isPutAway(p)) &&
    (!group || p.group === group) &&
    (!level || p.level === level) &&
    (!stage || p.stage === stage) &&
    (!track || p.track === track) &&
    (!words || `${p.name} ${p.phone || ""} ${p.id}`.toLowerCase().includes(words))
  );
};
