import PropTypes from "prop-types";
import { ChevronRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useGetAllNotificationsQuery, useReadUnreadNotificationMutation } from "../../../redux/features/notification";

// What the card opens, from the start of its link. The first match wins.
const OPENS = [
  ["/admin-panel/orders/", "Open order"],
  ["/admin-panel/wallet-topups", "Open recharge"],
  ["/admin-panel/all-withdraw-requests", "Open withdraw request"],
  ["/admin-panel/settlement-orders", "Open settlement"],
  ["/admin-panel/support-tickets", "Open ticket"],
  ["/admin-panel/nursing", "Open Take Care form"],
  ["/admin-panel/sourcing-requests", "Open sourcing request"],
  ["/admin-panel/leads/ecommerce", "Open lead"],
  ["/admin-panel/freelance?tab=freelancers", "Open expert"],
  ["/admin-panel/freelance", "Open job"],
  ["/admin-panel/products/", "Open product"],
  ["/admin-panel/dropshippers/", "Open dropshipper"],
  ["/admin-panel/marketers/", "Open marketer"],
  ["/admin-panel/vendors/", "Open vendor"],
  ["/admin-panel/tasks", "Open tasks"],
];
const opensLabel = (link) => OPENS.find(([start]) => link.startsWith(start))?.[1] || "Open";

/** The bell window: each card opens the page the notification is about (admin_link, from the server). */
const AdminNotification = ({ onClose }) => {
  const navigate = useNavigate();
  const { data, error, isLoading } = useGetAllNotificationsQuery(undefined, { refetchOnMountOrArgChange: true });
  const [markRead] = useReadUnreadNotificationMutation();

  if (isLoading) return <div>Loading notifications...</div>;
  if (error) return <div>Error loading notifications.</div>;

  const notifications = data?.data?.data || [];

  const open = (notification) => {
    navigate(notification.admin_link);
    onClose();
    // Admin alerts only: a dropshipper's own message must stay unread for them.
    if (!notification.is_seen && notification.audience === "admin") {
      markRead({ notificationId: notification.id, is_seen: true });
    }
  };

  return (
    <div>
      <h2 className="mb-4 text-xl font-bold">Notifications</h2>
      <ul className="space-y-3">
        {notifications.length === 0 && <li>No notifications found.</li>}
        {notifications.map((notification) => {
          const link = notification.admin_link?.startsWith("/admin-panel/") ? notification.admin_link : null;
          const Card = link ? "button" : "div";
          return (
            <li key={notification.id}>
              <Card
                {...(link ? { type: "button", onClick: () => open(notification) } : {})}
                className={`flex w-full items-center gap-3 rounded border p-4 text-left shadow ${notification.is_seen ? "bg-gray-100" : "border-blue-400 bg-blue-50"} ${link ? "transition hover:border-blue-600 hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500" : ""}`}
              >
                {notification.image && (
                  <img src={notification.image} alt="" className="h-10 w-10 shrink-0 rounded-full object-cover" />
                )}
                <span className="block min-w-0 flex-1">
                  <span className="block break-words text-lg font-semibold">{notification.title}</span>
                  <span className="block break-words text-gray-600">{notification.subtitle}</span>
                  <span className="mt-1 block text-xs text-gray-500">{new Date(notification.created_at).toLocaleString()}</span>
                  <span className="mt-1 block text-xs">
                    <span className="font-medium">Type:</span> {notification.type} | <span className="font-medium">Module:</span> {notification.module}
                  </span>
                  <span className="mt-2 flex flex-wrap items-center gap-2 empty:hidden">
                    {!notification.is_seen && <span className="rounded bg-blue-200 px-2 py-1 text-xs text-blue-800">New</span>}
                    {link && <span className="text-sm font-semibold text-blue-700">{opensLabel(link)}</span>}
                  </span>
                </span>
                {link && <ChevronRight className="h-5 w-5 shrink-0 text-blue-700" aria-hidden="true" />}
              </Card>
            </li>
          );
        })}
      </ul>
    </div>
  );
};
AdminNotification.propTypes = { onClose: PropTypes.func.isRequired };

export default AdminNotification;
