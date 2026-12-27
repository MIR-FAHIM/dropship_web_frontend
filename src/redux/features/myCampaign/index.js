import baseApi from "../../api/baseApi";

/** Dashboard: products the team asked this dropshipper to advertise. */
const myCampaignApi = baseApi.enhanceEndpoints({ addTagTypes: ["MyCampaign"] }).injectEndpoints({
  endpoints: (builder) => ({
    getMyCampaignProducts: builder.query({
      query: () => "/me/campaign-products",
      providesTags: ["MyCampaign"],
    }),
    answerCampaignProduct: builder.mutation({
      query: ({ id, answer }) => ({ url: `/me/campaign-products/${id}/answer`, method: "POST", body: { answer } }),
      // "seen" changes nothing on the card, so it does not load the list again.
      invalidatesTags: (r, e, { answer }) => (answer === "seen" || e ? [] : ["MyCampaign"]),
    }),
  }),
});

export const { useGetMyCampaignProductsQuery, useAnswerCampaignProductMutation } = myCampaignApi;
