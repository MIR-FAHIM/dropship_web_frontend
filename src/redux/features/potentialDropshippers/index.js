import baseApi from "../../api/baseApi";

/** Admin → Potential Dropshippers: found by what they did in the last 14 days, to bring to a campaign or an expert. */
const potentialDropshippersApi = baseApi.enhanceEndpoints({ addTagTypes: ["PotentialDropshipper"] }).injectEndpoints({
  endpoints: (builder) => ({
    getPotentialDropshippers: builder.query({
      query: () => "/potential-dropshippers",
      providesTags: ["PotentialDropshipper"],
    }),
    updatePotentialDropshipper: builder.mutation({
      query: ({ id, ...body }) => ({ url: `/potential-dropshippers/${id}`, method: "PATCH", body }),
      invalidatesTags: (r, e) => (e ? [] : ["PotentialDropshipper"]),
    }),
    searchDropshippersToAdd: builder.query({
      query: (search) => ({ url: "/potential-dropshippers/search", params: { search } }),
    }),
    inviteToMarketing: builder.mutation({
      query: ({ id, message }) => ({ url: `/potential-dropshippers/${id}/invite-marketing`, method: "POST", body: { message } }),
      invalidatesTags: (r, e) => (e ? [] : ["PotentialDropshipper"]),
    }),
  }),
});

export const { useSearchDropshippersToAddQuery, useInviteToMarketingMutation, useGetPotentialDropshippersQuery, useUpdatePotentialDropshipperMutation } = potentialDropshippersApi;
