import baseApi from "../../api/baseApi";

/** Nursing funnel: admin board + the dropshipper's Take Care form. */
const nursingApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // Admin
    takeCareLead: builder.mutation({
      query: ({ leadId, note }) => ({ url: `/leads/${leadId}/take-care`, method: "POST", body: note ? { note } : {} }),
      invalidatesTags: ["Lead", "Nursing"],
    }),
    getNursingCases: builder.query({
      query: (params) => ({ url: "/nursing", params: params || undefined }),
      providesTags: ["Nursing"],
    }),
    getNursingCase: builder.query({
      query: (id) => `/nursing/${id}`,
      providesTags: ["Nursing"],
    }),
    getNursingFunnel: builder.query({
      query: (params) => ({ url: "/nursing/funnel", params: params || undefined }),
      providesTags: ["Nursing"],
    }),
    moveNursingStage: builder.mutation({
      query: ({ id, stage, note }) => ({ url: `/nursing/${id}/stage`, method: "POST", body: { stage, note } }),
      invalidatesTags: ["Nursing"],
    }),
    assignNursingCase: builder.mutation({
      query: ({ id, admin_id }) => ({ url: `/nursing/${id}/assign`, method: "POST", body: { admin_id } }),
      invalidatesTags: ["Nursing"],
    }),
    addNursingNote: builder.mutation({
      query: ({ id, note }) => ({ url: `/nursing/${id}/note`, method: "POST", body: { note } }),
      invalidatesTags: ["Nursing"],
    }),
    saveNursingAnswers: builder.mutation({
      query: ({ id, ...answers }) => ({ url: `/nursing/${id}/answers`, method: "PUT", body: answers }),
      invalidatesTags: ["Nursing"],
    }),

    // Dropshipper
    getMyTakeCare: builder.query({
      query: () => "/me/take-care",
      providesTags: ["Nursing"],
    }),
    submitTakeCareForm: builder.mutation({
      query: (answers) => ({ url: "/me/take-care/form", method: "POST", body: answers }),
      invalidatesTags: ["Nursing"],
    }),
    updateTakeCareTasks: builder.mutation({
      query: (body) => ({ url: "/me/take-care/tasks", method: "POST", body }),
      invalidatesTags: ["Nursing"],
    }),
  }),
});

export const {
  useTakeCareLeadMutation,
  useGetNursingCasesQuery,
  useGetNursingCaseQuery,
  useGetNursingFunnelQuery,
  useMoveNursingStageMutation,
  useAssignNursingCaseMutation,
  useAddNursingNoteMutation,
  useSaveNursingAnswersMutation,
  useGetMyTakeCareQuery,
  useSubmitTakeCareFormMutation,
  useUpdateTakeCareTasksMutation,
} = nursingApi;

export default nursingApi;
