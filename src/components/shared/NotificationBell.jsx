import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { LuBell } from "react-icons/lu";
import { toast } from "sonner";
import {
  useGetUserNotificationsQuery,
  useMarkAllNotificationsReadMutation,
  useReadUnreadNotificationMutation,
} from "../../redux/features/notification";
import { notificationLink } from "../../utils/notificationLink";

const getPayload = (response) => response?.data?.data || response?.data || response || {};

const getPage = (response) => {
  const payload = getPayload(response);
  const notifications = payload.notifications || payload;
  if (Array.isArray(notifications)) return { data: notifications };
  if (Array.isArray(notifications?.data)) return notifications;
  return { data: [] };
};

const formatTime = (value) => {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString("en-BD", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
};

/**
 * Bell with unread count and the latest 5 notifications of the logged-in user (their own
 * inbox only, never admin alerts). Used in the reseller and vendor panel top bars.
 */
const NotificationBell = ({ viewAllPath, buttonClassName = "" }) => {
  const userId = localStorage.getItem("userId");
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);

  const { data, isLoading, refetch } = useGetUserNotificationsQuery(
    { userId, per_page: 5 },
    { skip: !userId, refetchOnMountOrArgChange: true }
  );
  const [toggleRead, { isLoading: toggling }] = useReadUnreadNotificationMutation();
  const [markAllRead, { isLoading: markingAll }] = useMarkAllNotificationsReadMutation();

  const latest = getPage(data).data || [];
  const unreadCount = Number(getPayload(data).summary?.unread_count || 0);

  // Close when clicking anywhere else, or with Escape.
  useEffect(() => {
    if (!open) return undefined;
    const onClick = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const handleClick = async (notification) => {
    const to = notificationLink(notification);
    if (to) {
      setOpen(false);
      navigate(to);
    }
    if (!notification?.id || notification.is_seen) return;
    try {
      await toggleRead({ notificationId: notification.id, is_seen: true, user_id: Number(userId) }).unwrap();
      refetch();
    } catch (err) {
      toast.error(err?.data?.message || "Notification update failed");
    }
  };

  const handleMarkAll = async () => {
    try {
      await markAllRead(userId).unwrap();
      toast.success("All notifications marked as read");
      refetch();
    } catch (err) {
      toast.error(err?.data?.message || "Failed to mark all notifications as read");
    }
  };

  if (!userId) return null;

  return (
    <div className="relative" ref={wrapRef}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className={`relative flex h-10 w-10 items-center justify-center rounded-full border border-gray-200 bg-white text-gray-700 hover:bg-gray-50 ${buttonClassName}`}
        aria-label="Notifications"
        aria-expanded={open}
      >
        <LuBell className="text-xl" />
        {unreadCount > 0 && (
          <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1 text-[11px] font-bold text-white">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      {/* Small screens: pinned to the screen edges, because the bell is not at the right edge
          and a panel hanging from it runs off the left. Large screens: hangs from the bell. */}
      {open && (
        <div className="fixed inset-x-3 top-[66px] z-[800] ml-auto flex max-h-[calc(100dvh-84px)] max-w-[400px] flex-col overflow-hidden rounded-xl border border-gray-200 bg-white text-left shadow-2xl lg:absolute lg:inset-x-auto lg:right-0 lg:top-12 lg:max-h-[min(520px,calc(100dvh-100px))] lg:w-[380px]">
          <div className="flex shrink-0 items-center justify-between gap-3 border-b border-gray-100 px-4 py-3">
            <div>
              <p className="text-sm font-bold text-gray-900">Notifications</p>
              <p className="text-xs text-gray-500">{unreadCount} unread</p>
            </div>
            <button
              type="button"
              onClick={handleMarkAll}
              disabled={markingAll || unreadCount === 0}
              className="shrink-0 rounded-md px-2 py-1.5 text-xs font-semibold text-blue-600 hover:bg-blue-50 disabled:text-gray-400 disabled:hover:bg-transparent"
            >
              Mark all read
            </button>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
            {isLoading ? (
              <div className="px-4 py-8 text-center text-sm text-gray-500">Loading notifications...</div>
            ) : latest.length === 0 ? (
              <div className="px-4 py-8 text-center text-sm text-gray-500">No notifications found.</div>
            ) : (
              latest.map((notification) => {
                const isSeen = Boolean(notification.is_seen);
                const tags = [...new Set([notification.type, notification.module].filter(Boolean))];
                return (
                  <button
                    key={notification.id}
                    type="button"
                    onClick={() => handleClick(notification)}
                    disabled={toggling}
                    className={`block w-full border-b border-gray-100 px-4 py-3 text-left last:border-b-0 ${
                      isSeen ? "bg-white hover:bg-gray-50" : "bg-blue-50/60 hover:bg-blue-50"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <p className="break-words text-sm font-bold text-gray-900">{notification.title || "Notification"}</p>
                        <p className="mt-1 line-clamp-3 break-words text-xs leading-5 text-gray-600">{notification.subtitle || notification.message || "-"}</p>
                        <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[11px] text-gray-500">
                          {tags.map((tag) => <span key={tag} className="rounded bg-gray-100 px-1.5 py-0.5 capitalize">{String(tag).replace(/_/g, " ")}</span>)}
                          <span>{formatTime(notification.created_at)}</span>
                          {notificationLink(notification) && <span className="font-bold text-blue-700">{notification.type === "product_campaign" ? "প্রোডাক্ট দেখুন" : "দেখুন"} →</span>}
                        </div>
                      </div>
                      {!isSeen && <span className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full bg-blue-600" />}
                    </div>
                  </button>
                );
              })
            )}
          </div>

          <button
            type="button"
            onClick={() => {
              setOpen(false);
              navigate(viewAllPath);
            }}
            className="block w-full shrink-0 border-t border-gray-100 px-4 py-3 text-center text-sm font-bold text-blue-600 hover:bg-blue-50"
          >
            View all notifications
          </button>
        </div>
      )}
    </div>
  );
};

export default NotificationBell;
