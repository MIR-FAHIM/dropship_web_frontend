import baseApi from "../../api/baseApi";

/** Admin → Marketing Channels: visitors, new dropshippers and orders per channel. */
const marketingSourcesApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getMarketingSourcesReport: builder.query({
      query: (params) => ({ url: "/marketing-sources/report", params }),
      keepUnusedDataFor: 60,
    }),
  }),
});

export const { useGetMarketingSourcesReportQuery } = marketingSourcesApi;
