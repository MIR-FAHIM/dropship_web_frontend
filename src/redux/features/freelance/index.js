import baseApi from "../../api/baseApi";

// Freelance marketplace (phase 1: connect + monitor): dropshipper, partner panel and admin endpoints.
const freelanceApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    /* ---------- dropshipper ---------- */
    getFreelancers: builder.query({
      query: (params = {}) => ({ url: "/dropshipper/freelance/freelancers", params }),
      providesTags: ["Freelance"],
    }),
    getFreelancer: builder.query({
      query: (id) => ({ url: `/dropshipper/freelance/freelancers/${id}` }),
      providesTags: ["Freelance"],
    }),
    getMyHires: builder.query({
      query: (params = {}) => ({ url: "/dropshipper/freelance/hires", params }),
      providesTags: ["Freelance"],
    }),
    getMyHire: builder.query({
      query: (id) => ({ url: `/dropshipper/freelance/hires/${id}` }),
      providesTags: ["Freelance"],
    }),
    requestHire: builder.mutation({
      query: (body) => ({ url: "/dropshipper/freelance/hires", method: "POST", body }),
      invalidatesTags: ["Freelance"],
    }),
    // action: complete | review | cancel | updates
    dropshipperHireAction: builder.mutation({
      query: ({ id, action, ...body }) => ({ url: `/dropshipper/freelance/hires/${id}/${action}`, method: "POST", body }),
      invalidatesTags: ["Freelance"],
    }),

    /* ---------- partner (marketer panel) ---------- */
    getMyListing: builder.query({
      query: () => ({ url: "/marketer/freelance/profile" }),
      providesTags: ["Freelance"],
    }),
    saveMyListing: builder.mutation({
      query: (body) => ({ url: "/marketer/freelance/profile", method: "PUT", body }),
      invalidatesTags: ["Freelance"],
    }),
    getFreelancerHires: builder.query({
      query: (params = {}) => ({ url: "/marketer/freelance/hires", params }),
      providesTags: ["Freelance"],
    }),
    getFreelancerHire: builder.query({
      query: (id) => ({ url: `/marketer/freelance/hires/${id}` }),
      providesTags: ["Freelance"],
    }),
    // Services the partner offers (multipart: images are files)
    getMyServices: builder.query({
      query: () => ({ url: "/marketer/freelance/services" }),
      providesTags: ["Freelance"],
    }),
    saveMyService: builder.mutation({
      query: ({ id, form }) => ({ url: id ? `/marketer/freelance/services/${id}` : "/marketer/freelance/services", method: "POST", body: form }),
      invalidatesTags: ["Freelance"],
    }),
    setMyServiceStatus: builder.mutation({
      query: ({ id, status }) => ({ url: `/marketer/freelance/services/${id}/status`, method: "PATCH", body: { status } }),
      invalidatesTags: ["Freelance"],
    }),
    deleteMyService: builder.mutation({
      query: (id) => ({ url: `/marketer/freelance/services/${id}`, method: "DELETE" }),
      invalidatesTags: ["Freelance"],
    }),
    // action: accept | decline | cancel | updates
    freelancerHireAction: builder.mutation({
      query: ({ id, action, ...body }) => ({ url: `/marketer/freelance/hires/${id}/${action}`, method: "POST", body }),
      invalidatesTags: ["Freelance"],
    }),

    /* ---------- admin ---------- */
    getAdminFreelancers: builder.query({
      query: (params = {}) => ({ url: "/admin/freelance/freelancers", params }),
      providesTags: ["Freelance"],
    }),
    verifyFreelancer: builder.mutation({
      query: ({ id, verified }) => ({ url: `/admin/freelance/freelancers/${id}/verify`, method: "PATCH", body: { verified } }),
      invalidatesTags: ["Freelance"],
    }),
    getAdminHires: builder.query({
      query: (params = {}) => ({ url: "/admin/freelance/hires", params }),
      providesTags: ["Freelance"],
    }),
    getAdminHire: builder.query({
      query: (id) => ({ url: `/admin/freelance/hires/${id}` }),
      providesTags: ["Freelance"],
    }),
    // action: updates | cancel
    adminHireAction: builder.mutation({
      query: ({ id, action, ...body }) => ({ url: `/admin/freelance/hires/${id}/${action}`, method: "POST", body }),
      invalidatesTags: ["Freelance"],
    }),
  }),
});

export const {
  useGetFreelancersQuery, useGetFreelancerQuery, useGetMyHiresQuery, useGetMyHireQuery, useRequestHireMutation, useDropshipperHireActionMutation,
  useGetMyListingQuery, useSaveMyListingMutation,
  useGetMyServicesQuery, useSaveMyServiceMutation, useSetMyServiceStatusMutation, useDeleteMyServiceMutation,
  useGetFreelancerHiresQuery, useGetFreelancerHireQuery, useFreelancerHireActionMutation,
  useGetAdminFreelancersQuery, useVerifyFreelancerMutation, useGetAdminHiresQuery, useGetAdminHireQuery, useAdminHireActionMutation,
} = freelanceApi;
export default freelanceApi;
