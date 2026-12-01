import baseApi from "../../api/baseApi";

// Admin → Settings → Auto approval (marketer / dropshipper / supplier switches).
const adminSettingsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // { marketer, dropshipper, supplier, waiting: { marketer, dropshipper, supplier } }
    getAutoApproval: builder.query({
      query: () => ({ url: "/admin/settings/auto-approval" }),
    }),
    // body: any of { marketer, dropshipper, supplier } as true/false
    updateAutoApproval: builder.mutation({
      query: (body) => ({ url: "/admin/settings/auto-approval", method: "PUT", body }),
    }),
  }),
});

export const { useGetAutoApprovalQuery, useUpdateAutoApprovalMutation } = adminSettingsApi;
