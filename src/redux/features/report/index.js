import baseApi from "../../api/baseApi";
import { API_ENDPOINTS } from "../../api/apiEndpoints";

const reportApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({


    getAdminDashboardReport: builder.query({
      query: (params) => ({
        url: API_ENDPOINTS.dashboard.adminDashboardReport.path,
        params: params || undefined,
      }),
    }),

    // Quick order "Continue to Checkout" click (fire-and-forget from the modal)
    recordCheckoutAttempt: builder.mutation({
      query: (body) => ({ url: "/checkout-attempts", method: "POST", body }),
    }),

    // Admin report: tried vs reached checkout vs ordered. Params: date_from, date_to, status, search, page
    getCheckoutAttempts: builder.query({
      query: (params) => ({ url: "/reports/checkout-attempts", params: params || undefined }),
    }),

    // Activity report: counts per activity for a Dhaka day / week (Sat-Fri) / month. Params: period, date, hour (0-23, day only)
    getActivityReport: builder.query({
      query: (params) => ({ url: "/reports/activity", params: params || undefined }),
      providesTags: ["ActivityPoints"],
    }),

    // Admin dashboard: what waits for the team now, most important first
    getTodayTasks: builder.query({
      query: () => ({ url: "/reports/today-tasks" }),
    }),

    // One day split into its 24 hours. Params: date
    getActivityHours: builder.query({
      query: (params) => ({ url: "/reports/activity/hours", params }),
      providesTags: ["ActivityPoints"],
    }),

    // Total points of every day + the points table. Params: from, to (YYYY-MM-DD)
    getActivityPoints: builder.query({
      query: (params) => ({ url: "/reports/activity/points", params }),
      providesTags: ["ActivityPoints"],
    }),
    // body: { points: { orders_placed: 5, ... } }
    saveActivityPoints: builder.mutation({
      query: (body) => ({ url: "/reports/activity/points", method: "PUT", body }),
      invalidatesTags: ["ActivityPoints"],
    }),

    // Who did one activity in that period. Params: period, date, user_type
    getActivityReportUsers: builder.query({
      query: ({ key, ...params }) => ({ url: `/reports/activity/${key}/users`, params }),
    }),

    getCashflowDashboard: builder.query({
      query: (params) => ({
        url: API_ENDPOINTS.dashboard.cashflowDashboard.path,
        params: params || undefined,
      }),
    }),

    getProductClicksMonthwiseReport: builder.query({
      query: (params) => ({
        url: API_ENDPOINTS.productClicks.monthwiseReport.path,
        params,
      }),
    }),

    getProductClicksDaywiseReport: builder.query({
      query: (params) => ({
        url: API_ENDPOINTS.productClicks.daywiseReport.path,
        params,
      }),
    }),

    getProductClicksLast7DaysReport: builder.query({
      query: (params) => ({
        url: API_ENDPOINTS.productClicks.last7DaysReport.path,
        params,
      }),
    }),

    getProductClicksLeaderboard: builder.query({
      query: (params) => ({
        url: API_ENDPOINTS.productClicks.leaderboard.path,
        params,
      }),
    }),

    getDropshipperProductClickLeaderboard: builder.query({
      query: (params) => ({
        url: API_ENDPOINTS.productClicks.dropshipperLeaderboard.path,
        params,
      }),
    }),

    getHomeProductLeaderboard: builder.query({
      query: () => API_ENDPOINTS.productClicks.homeLeaderboard.path,
    }),
  }),
});

export const {
  useGetAdminDashboardReportQuery,
  useGetCashflowDashboardQuery,
  useRecordCheckoutAttemptMutation,
  useGetCheckoutAttemptsQuery,
  useGetActivityReportQuery,
  useGetActivityHoursQuery,
  useGetActivityReportUsersQuery,
  useGetActivityPointsQuery,
  useSaveActivityPointsMutation,
  useGetTodayTasksQuery,
  useGetProductClicksMonthwiseReportQuery,
  useGetProductClicksDaywiseReportQuery,
  useGetProductClicksLast7DaysReportQuery,
  useGetProductClicksLeaderboardQuery,
  useGetDropshipperProductClickLeaderboardQuery,
  useGetHomeProductLeaderboardQuery,
} = reportApi;

export default reportApi;
