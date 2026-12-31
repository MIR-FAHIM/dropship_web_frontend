import baseApi from "../../api/baseApi";

// Hire Experts / freelance: dropshipper, partner panel and admin endpoints.
// The partner's own calls. With expertId, an admin does the same for that expert (the API checks that it is an admin).
const own = (expertId) => (expertId ? `/admin/freelance/experts/${expertId}/act` : "/marketer/freelance");
const freelanceApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    /* ---------- dropshipper ---------- */
    // Experts' services: title, image, description, screenshot. The API leaves out who the expert is.
    getExpertServices: builder.query({
      query: (params = {}) => ({ url: "/dropshipper/freelance/services", params }),
      providesTags: ["Freelance"],
    }),
    // Ad experts: first name, checked level, final price, checked screenshots
    getAdExperts: builder.query({
      query: (params = {}) => ({ url: "/dropshipper/freelance/experts", params }),
      providesTags: ["Freelance"],
    }),
    getAdExpert: builder.query({
      query: (id) => ({ url: `/dropshipper/freelance/experts/${id}` }),
      providesTags: ["Freelance"],
    }),
    searchHireProducts: builder.query({
      query: (search) => ({ url: "/dropshipper/freelance/products", params: search ? { search } : {} }),
    }),
    getMyHires: builder.query({
      query: (params = {}) => ({ url: "/dropshipper/freelance/hires", params }),
      providesTags: ["Freelance"],
    }),
    getMyHire: builder.query({
      query: (id) => ({ url: `/dropshipper/freelance/hires/${id}` }),
      providesTags: ["Freelance"],
    }),
    // {service_id, or expert_id + details (the full form), brief, budget_note, preferred_time}: goes to the admin, not to the expert
    requestHire: builder.mutation({
      query: (body) => ({ url: "/dropshipper/freelance/hires", method: "POST", body }),
      invalidatesTags: ["Freelance"],
    }),
    // action: complete | review | cancel | updates | price {agree, total: the estimate they saw} | money {total}: agree, the total is locked in the wallet
    dropshipperHireAction: builder.mutation({
      query: ({ id, action, ...body }) => ({ url: `/dropshipper/freelance/hires/${id}/${action}`, method: "POST", body }),
      invalidatesTags: ["Freelance", "ResellerTransactions"],
    }),

    /* ---------- partner (marketer panel) ---------- */
    getMyListing: builder.query({
      query: (expertId) => ({ url: `${own(expertId)}/profile` }),
      providesTags: ["Freelance"],
    }),
    saveMyListing: builder.mutation({
      query: ({ expertId, ...body }) => ({ url: `${own(expertId)}/profile`, method: "PUT", body }),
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
    // Ad expert profile and proof screenshots (one picture per request)
    getMyAdProfile: builder.query({
      query: (expertId) => ({ url: `${own(expertId)}/ad-profile` }),
      providesTags: ["Freelance"],
    }),
    saveMyAdProfile: builder.mutation({
      query: ({ expertId, ...body }) => ({ url: `${own(expertId)}/ad-profile`, method: "PUT", body }),
      invalidatesTags: ["Freelance"],
    }),
    addMyProof: builder.mutation({
      query: ({ expertId, form }) => ({ url: `${own(expertId)}/proofs`, method: "POST", body: form }),
      invalidatesTags: ["Freelance"],
    }),
    deleteMyProof: builder.mutation({
      query: ({ expertId, id }) => ({ url: `${own(expertId)}/proofs/${id}`, method: "DELETE" }),
      invalidatesTags: ["Freelance"],
    }),
    // Services the partner offers (multipart: images are files)
    getMyServices: builder.query({
      query: (expertId) => ({ url: `${own(expertId)}/services` }),
      providesTags: ["Freelance"],
    }),
    saveMyService: builder.mutation({
      query: ({ expertId, id, form }) => ({ url: `${own(expertId)}/services${id ? `/${id}` : ""}`, method: "POST", body: form }),
      invalidatesTags: ["Freelance"],
    }),
    setMyServiceStatus: builder.mutation({
      query: ({ expertId, id, status }) => ({ url: `${own(expertId)}/services/${id}/status`, method: "PATCH", body: { status } }),
      invalidatesTags: ["Freelance"],
    }),
    deleteMyService: builder.mutation({
      query: ({ expertId, id }) => ({ url: `${own(expertId)}/services/${id}`, method: "DELETE" }),
      invalidatesTags: ["Freelance"],
    }),
    // action: accept | decline | cancel | done | updates. An admin can accept for the expert.
    freelancerHireAction: builder.mutation({
      query: ({ expertId, id, action, ...body }) => ({ url: `${own(expertId)}/hires/${id}/${action}`, method: "POST", body }),
      invalidatesTags: ["Freelance"],
    }),
    // Ad spend on the marketer's card (multipart: usd, spent_on, image, note)
    addHireSpend: builder.mutation({
      query: ({ expertId, id, form }) => ({ url: `${own(expertId)}/hires/${id}/spends`, method: "POST", body: form }),
      invalidatesTags: ["Freelance"],
    }),
    deleteHireSpend: builder.mutation({
      query: ({ id, spendId }) => ({ url: `/marketer/freelance/hires/${id}/spends/${spendId}`, method: "DELETE" }),
      invalidatesTags: ["Freelance"],
    }),

    /* ---------- admin ---------- */
    reviewHireSpend: builder.mutation({
      query: ({ id, spendId, ...body }) => ({ url: `/admin/freelance/hires/${id}/spends/${spendId}`, method: "PATCH", body }),
      invalidatesTags: ["Freelance"],
    }),
    // direction out: paid to the marketer, back: the marketer gave money back
    addHirePayment: builder.mutation({
      query: ({ id, slip, ...body }) => {
        const url = `/admin/freelance/hires/${id}/payments`;
        if (!slip) return { url, method: "POST", body };
        const form = new FormData();
        Object.entries({ ...body, slip }).forEach(([k, v]) => v !== "" && v != null && form.append(k, v));
        return { url, method: "POST", body: form };
      },
      invalidatesTags: ["Freelance", "MarketerSafety"],
    }),
    // the dropshipper paid ResellerBrain outside the website: it goes into their wallet
    addOutsidePayment: builder.mutation({
      query: ({ id, ...body }) => ({ url: `/admin/freelance/hires/${id}/outside-payments`, method: "POST", body }),
      invalidatesTags: ["Freelance"],
    }),
    removeOutsidePayment: builder.mutation({
      query: ({ id, topupId }) => ({ url: `/admin/freelance/hires/${id}/outside-payments/${topupId}`, method: "DELETE" }),
      invalidatesTags: ["Freelance"],
    }),
    voidHirePayment: builder.mutation({
      query: ({ id, paymentId }) => ({ url: `/admin/freelance/hires/${id}/payments/${paymentId}`, method: "DELETE" }),
      invalidatesTags: ["Freelance"],
    }),
    getAdminFreelancers: builder.query({
      query: (params = {}) => ({ url: "/admin/freelance/freelancers", params }),
      providesTags: ["Freelance"],
    }),
    verifyFreelancer: builder.mutation({
      query: ({ id, verified }) => ({ url: `/admin/freelance/freelancers/${id}/verify`, method: "PATCH", body: { verified } }),
      invalidatesTags: ["Freelance"],
    }),
    getAdminExpert: builder.query({
      query: (id) => ({ url: `/admin/freelance/experts/${id}` }),
      providesTags: ["Freelance"],
    }),
    // {dollar_markup, fee_model, fee_flat, fee_slabs, verified_spend_usd}; null markup or fee_model = the general one
    saveAdminExpert: builder.mutation({
      query: ({ id, ...body }) => ({ url: `/admin/freelance/experts/${id}`, method: "PATCH", body }),
      invalidatesTags: ["Freelance"],
    }),
    reviewProof: builder.mutation({
      query: ({ id, ...body }) => ({ url: `/admin/freelance/proofs/${id}`, method: "PATCH", body }),
      invalidatesTags: ["Freelance"],
    }),
    reviewServiceImages: builder.mutation({
      query: ({ id, ...body }) => ({ url: `/admin/freelance/services/${id}/images`, method: "PATCH", body }),
      invalidatesTags: ["Freelance"],
    }),
    getExpertPricing: builder.query({
      query: () => ({ url: "/admin/freelance/pricing" }),
      providesTags: ["Freelance"],
    }),
    saveExpertPricing: builder.mutation({
      query: (body) => ({ url: "/admin/freelance/pricing", method: "PUT", body }),
      invalidatesTags: ["Freelance"],
    }),
    searchAdminHireProducts: builder.query({
      query: (search) => ({ url: "/admin/freelance/products", params: search ? { search } : {} }),
    }),
    getHireExperts: builder.query({
      query: (id) => ({ url: `/admin/freelance/hires/${id}/experts` }),
      providesTags: ["Freelance"],
    }),
    // expert_id null: take the job back
    assignHire: builder.mutation({
      query: ({ id, expert_id }) => ({ url: `/admin/freelance/hires/${id}/assign`, method: "POST", body: { expert_id } }),
      invalidatesTags: ["Freelance"],
    }),
    // details.dollar_rate and details.service_charge: final for this job, empty = the normal price
    saveHireForm: builder.mutation({
      query: ({ id, ...body }) => ({ url: `/admin/freelance/hires/${id}/form`, method: "PUT", body }),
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
    // status: requested | contacted | active | completed | declined (note = reason the dropshipper sees)
    setAdminHireStatus: builder.mutation({
      query: ({ id, status, note }) => ({ url: `/admin/freelance/hires/${id}/status`, method: "PATCH", body: { status, note } }),
      invalidatesTags: ["Freelance", "ResellerTransactions"],
    }),
    // action: updates | cancel
    adminHireAction: builder.mutation({
      query: ({ id, action, ...body }) => ({ url: `/admin/freelance/hires/${id}/${action}`, method: "POST", body }),
      invalidatesTags: ["Freelance", "ResellerTransactions"],
    }),
  }),
});

export const {
  useAddHireSpendMutation, useDeleteHireSpendMutation, useReviewHireSpendMutation, useAddHirePaymentMutation, useVoidHirePaymentMutation, useAddOutsidePaymentMutation, useRemoveOutsidePaymentMutation,
  useSearchHireProductsQuery, useSearchAdminHireProductsQuery, useGetHireExpertsQuery, useAssignHireMutation, useSaveHireFormMutation,
  useGetAdExpertsQuery, useGetAdExpertQuery, useGetMyAdProfileQuery, useSaveMyAdProfileMutation, useAddMyProofMutation, useDeleteMyProofMutation,
  useGetAdminExpertQuery, useSaveAdminExpertMutation, useReviewProofMutation, useReviewServiceImagesMutation, useGetExpertPricingQuery, useSaveExpertPricingMutation,
  useGetExpertServicesQuery, useGetMyHiresQuery, useGetMyHireQuery, useRequestHireMutation, useDropshipperHireActionMutation,
  useGetMyListingQuery, useSaveMyListingMutation,
  useGetMyServicesQuery, useSaveMyServiceMutation, useSetMyServiceStatusMutation, useDeleteMyServiceMutation,
  useGetFreelancerHiresQuery, useGetFreelancerHireQuery, useFreelancerHireActionMutation,
  useGetAdminFreelancersQuery, useVerifyFreelancerMutation, useGetAdminHiresQuery, useGetAdminHireQuery, useAdminHireActionMutation, useSetAdminHireStatusMutation,
} = freelanceApi;
export default freelanceApi;
