import baseApi from "../../api/baseApi";

// Dropshipper-panel activity (admin): actions, funnel, top pages, who did what, one dropshipper's timeline.
// params: { period: "day" | "week" | "month" | "custom", date?, from?, to? }
const clean = (params = {}) =>
  Object.fromEntries(Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== ""));

const dropshipperActivityApi = baseApi.enhanceEndpoints({ addTagTypes: ["DropshipperActivity"] }).injectEndpoints({
  endpoints: (builder) => ({
    getDropshipperActivity: builder.query({
      query: (params = {}) => ({ url: "/reports/dropshipper-activity", params: clean(params) }),
      providesTags: ["DropshipperActivity"],
    }),
    getDropshipperActivityPages: builder.query({
      query: (params = {}) => ({ url: "/reports/dropshipper-activity/pages", params: clean(params) }),
      providesTags: ["DropshipperActivity"],
    }),
    getDropshipperActivityPeople: builder.query({
      query: ({ code, ...params }) => ({ url: `/reports/dropshipper-activity/${code}/users`, params: clean(params) }),
    }),
    getDropshipperTimeline: builder.query({
      query: ({ userId, before_at, before_id }) => ({
        url: `/admin/dropshippers/${userId}/activity`,
        params: clean({ before_at, before_id }),
      }),
    }),
  }),
});

export const {
  useGetDropshipperActivityQuery,
  useGetDropshipperActivityPagesQuery,
  useGetDropshipperActivityPeopleQuery,
  useGetDropshipperTimelineQuery,
  useLazyGetDropshipperTimelineQuery,
} = dropshipperActivityApi;

export default dropshipperActivityApi;
