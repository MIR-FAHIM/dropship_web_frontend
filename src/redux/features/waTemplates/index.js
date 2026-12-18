import baseApi from "../../api/baseApi";

// WhatsApp message templates (admin): ready-made messages with {placeholders} that are
// filled with a lead's / dropshipper's details before sending.
const clean = (params = {}) =>
  Object.fromEntries(Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== ""));

const waTemplatesApi = baseApi.enhanceEndpoints({ addTagTypes: ["WaTemplate", "WaTemplateSend"] }).injectEndpoints({
  endpoints: (builder) => ({
    // params: { audience: "lead,dropshipper", active: 1, search }
    getWaTemplates: builder.query({
      query: (params = {}) => ({ url: "/admin/whatsapp/templates", params: clean(params) }),
      providesTags: ["WaTemplate"],
    }),
    getWaTemplateVariables: builder.query({
      query: () => "/admin/whatsapp/templates/variables",
      keepUnusedDataFor: 600,
    }),
    createWaTemplate: builder.mutation({
      query: (body) => ({ url: "/admin/whatsapp/templates", method: "POST", body }),
      invalidatesTags: ["WaTemplate"],
    }),
    updateWaTemplate: builder.mutation({
      query: ({ id, ...body }) => ({ url: `/admin/whatsapp/templates/${id}`, method: "PUT", body }),
      invalidatesTags: ["WaTemplate"],
    }),
    deleteWaTemplate: builder.mutation({
      query: (id) => ({ url: `/admin/whatsapp/templates/${id}`, method: "DELETE" }),
      invalidatesTags: ["WaTemplate"],
    }),
    // { template_id?, body?, target_type, target_id?, phone?, sample? } -> { text, missing, phone, name, audiences, wa_link }
    renderWaTemplate: builder.mutation({
      query: (body) => ({ url: "/admin/whatsapp/templates/render", method: "POST", body }),
    }),
    // { template_id?, target_type, target_id?, phone?, channel: wa_link | crm | copy, body }
    recordWaTemplateUse: builder.mutation({
      query: (body) => ({ url: "/admin/whatsapp/templates/use", method: "POST", body }),
      // Leads / ecommerce leads change status when they are messaged.
      invalidatesTags: ["WaTemplate", "WaTemplateSend", "Lead", "EcommerceWebsiteLead"],
    }),
    getWaTemplateSends: builder.query({
      query: (params = {}) => ({ url: "/admin/whatsapp/templates/sends", params: clean(params) }),
      providesTags: ["WaTemplateSend"],
    }),
  }),
});

export const {
  useGetWaTemplatesQuery,
  useGetWaTemplateVariablesQuery,
  useCreateWaTemplateMutation,
  useUpdateWaTemplateMutation,
  useDeleteWaTemplateMutation,
  useRenderWaTemplateMutation,
  useRecordWaTemplateUseMutation,
  useGetWaTemplateSendsQuery,
} = waTemplatesApi;

export default waTemplatesApi;
