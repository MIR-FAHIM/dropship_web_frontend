import baseApi from "../../api/baseApi";
import API_ENDPOINTS, { buildEndpointPath } from "../../api/apiEndpoints";

const notificationApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getAllNotifications: builder.query({
      query: () => buildEndpointPath(API_ENDPOINTS.notifications.allList.path),
      providesTags: ["Notification"],
    }),

    getUserNotifications: builder.query({
      // Reseller panel: only the user's own updates, never the admin alerts (audience=admin).
      query: ({ userId, audience = "user", ...params }) => ({
        url: buildEndpointPath(API_ENDPOINTS.notifications.byUser.path, { userId }),
        params: { audience, ...params },
      }),
      providesTags: ["Notification"],
    }),

    readUnreadNotification: builder.mutation({
      query: ({ notificationId, is_seen, user_id }) => ({
        url: buildEndpointPath(API_ENDPOINTS.notifications.readUnread.path, { notificationId }),
        method: API_ENDPOINTS.notifications.readUnread.method,
        body: { is_seen, user_id },
      }),
      invalidatesTags: ["Notification"],
    }),

    markAllNotificationsRead: builder.mutation({
      query: (userId) => ({
        url: buildEndpointPath(API_ENDPOINTS.notifications.markAllRead.path, { userId }),
        method: API_ENDPOINTS.notifications.markAllRead.method,
        params: { audience: "user" },
      }),
      invalidatesTags: ["Notification"],
    }),

  }),
});

export const {
  useGetAllNotificationsQuery,
  useGetUserNotificationsQuery,
  useReadUnreadNotificationMutation,
  useMarkAllNotificationsReadMutation,
} = notificationApi;

export default notificationApi;
