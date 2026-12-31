import baseApi from "../../api/baseApi";

// Marketer papers, daily ad results, payout history, recharge charges, safe access and the campaign map.
const toForm = (body) => {
  const form = new FormData();
  Object.entries(body).forEach(([k, v]) => {
    if (Array.isArray(v)) v.forEach((x) => form.append(`${k}[]`, x));
    else if (v !== undefined && v !== null && v !== "") form.append(k, v);
  });
  return form;
};
const papers = (marketerId) => (marketerId ? `/admin/marketers/${marketerId}/documents` : "/marketer/documents");

const marketerSafetyApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    /* ---------- papers: with marketerId an admin reads or adds them ---------- */
    getMarketerDocuments: builder.query({
      query: (marketerId) => ({ url: papers(marketerId) }),
      providesTags: ["MarketerSafety"],
    }),
    saveMarketerDocument: builder.mutation({
      query: ({ marketerId, ...body }) => ({ url: papers(marketerId), method: "POST", body: toForm(body) }),
      invalidatesTags: ["MarketerSafety"],
    }),
    deleteMyDocument: builder.mutation({
      query: (id) => ({ url: `/marketer/documents/${id}`, method: "DELETE" }),
      invalidatesTags: ["MarketerSafety"],
    }),
    reviewMarketerDocument: builder.mutation({
      query: ({ id, ...body }) => ({ url: `/admin/marketers/documents/${id}`, method: "PATCH", body }),
      invalidatesTags: ["MarketerSafety", "Freelance"],
    }),

    /* ---------- daily ad results: with expertId an admin adds them for that expert ---------- */
    addHireReport: builder.mutation({
      query: ({ expertId, id, ...body }) => ({ url: `${expertId ? `/admin/freelance/experts/${expertId}/act` : "/marketer/freelance"}/hires/${id}/reports`, method: "POST", body: toForm(body) }),
      invalidatesTags: ["Freelance"],
    }),
    deleteHireReport: builder.mutation({
      query: ({ id, reportId }) => ({ url: `/marketer/freelance/hires/${id}/reports/${reportId}`, method: "DELETE" }),
      invalidatesTags: ["Freelance"],
    }),
    getHireReports: builder.query({
      query: (params = {}) => ({ url: "/admin/freelance/reports", params }),
      providesTags: ["Freelance"],
    }),
    reviewHireReport: builder.mutation({
      query: ({ reportId, ...body }) => ({ url: `/admin/freelance/reports/${reportId}`, method: "PATCH", body }),
      invalidatesTags: ["Freelance"],
    }),

    /* ---------- money ---------- */
    getMyPayouts: builder.query({
      query: () => ({ url: "/marketer/payouts" }),
      providesTags: ["MarketerSafety", "Freelance"],
    }),
    getMarketerMoney: builder.query({
      query: (id) => ({ url: `/admin/marketers/${id}/money` }),
      providesTags: ["MarketerSafety", "Freelance", "WalletTopup"],
    }),
    savePayoutSlip: builder.mutation({
      query: ({ kind, id, slip }) => ({ url: `/admin/marketers/payouts/${kind}/${id}/slip`, method: "POST", body: toForm({ slip }) }),
      invalidatesTags: ["MarketerSafety", "Freelance"],
    }),
    getTopupMethods: builder.query({
      query: () => ({ url: "/wallet/topup/methods" }),
      providesTags: ["DepositCharges"],
    }),
    getDepositCharges: builder.query({
      query: () => ({ url: "/admin/settings/deposit-charges" }),
      providesTags: ["DepositCharges"],
    }),
    saveDepositCharges: builder.mutation({
      query: (methods) => ({ url: "/admin/settings/deposit-charges", method: "PUT", body: { methods } }),
      invalidatesTags: ["DepositCharges"],
    }),

    /* ---------- marketer page and campaign map ---------- */
    getMarketerOverviewForAdmin: builder.query({
      query: (id) => ({ url: `/admin/marketers/${id}/overview` }),
      providesTags: ["MarketerSafety", "Freelance", "AdminMarketers"],
    }),
    getCampaignMap: builder.query({
      query: (params = {}) => ({ url: "/admin/freelance/campaigns", params }),
      providesTags: ["Freelance"],
    }),

    /* ---------- an admin inside the marketer's panel ---------- */
    startSafeAccess: builder.mutation({
      query: (id) => ({ url: `/admin/marketers/${id}/safe-access`, method: "POST" }),
      invalidatesTags: ["SafeAccess"],
    }),
    getSafeAccess: builder.query({
      query: () => ({ url: "/marketer/safe-access" }),
      providesTags: ["SafeAccess"],
    }),
    setSafeAccessMode: builder.mutation({
      query: (mode) => ({ url: "/marketer/safe-access", method: "PATCH", body: { mode } }),
      invalidatesTags: ["SafeAccess"],
    }),
    endSafeAccess: builder.mutation({
      query: () => ({ url: "/marketer/safe-access", method: "DELETE" }),
    }),
    getMarketerAudit: builder.query({
      query: ({ id, page = 1 }) => ({ url: `/admin/marketers/${id}/audit`, params: { page } }),
      providesTags: ["SafeAccess", "MarketerSafety"],
    }),
  }),
});

export const {
  useGetMarketerDocumentsQuery, useSaveMarketerDocumentMutation, useDeleteMyDocumentMutation, useReviewMarketerDocumentMutation,
  useAddHireReportMutation, useDeleteHireReportMutation, useGetHireReportsQuery, useReviewHireReportMutation,
  useGetMyPayoutsQuery, useGetMarketerMoneyQuery, useSavePayoutSlipMutation,
  useGetTopupMethodsQuery, useGetDepositChargesQuery, useSaveDepositChargesMutation,
  useGetMarketerOverviewForAdminQuery, useGetCampaignMapQuery,
  useStartSafeAccessMutation, useGetSafeAccessQuery, useSetSafeAccessModeMutation, useEndSafeAccessMutation, useGetMarketerAuditQuery,
} = marketerSafetyApi;
export default marketerSafetyApi;
