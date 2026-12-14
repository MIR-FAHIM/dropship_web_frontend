import baseApi from "../../api/baseApi";

// WhatsApp CRM (admin panel, phase 1): inbox, chat thread, replies, status, notes.
const whatsappCrmApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getWaStatus: builder.query({
      query: () => ({ url: "/admin/whatsapp/status" }),
    }),
    getWaConversations: builder.query({
      query: (params = {}) => ({ url: "/admin/whatsapp/conversations", params }),
      providesTags: ["WhatsAppCrm"],
    }),
    getWaConversation: builder.query({
      query: ({ id, before_id }) => ({ url: `/admin/whatsapp/conversations/${id}`, params: before_id ? { before_id } : {} }),
      providesTags: (r, e, { id }) => [{ type: "WhatsAppCrm", id }],
    }),
    sendWaMessage: builder.mutation({
      query: ({ id, body, file }) => {
        if (file) {
          const form = new FormData();
          form.append("file", file);
          if (body) form.append("body", body);
          return { url: `/admin/whatsapp/conversations/${id}/messages`, method: "POST", body: form };
        }
        return { url: `/admin/whatsapp/conversations/${id}/messages`, method: "POST", body: { body } };
      },
      invalidatesTags: (r, e, { id }) => ["WhatsAppCrm", { type: "WhatsAppCrm", id }],
    }),
    updateWaConversation: builder.mutation({
      query: ({ id, ...body }) => ({ url: `/admin/whatsapp/conversations/${id}`, method: "PATCH", body }),
      invalidatesTags: (r, e, { id }) => ["WhatsAppCrm", { type: "WhatsAppCrm", id }],
    }),
    // Link a chat to a ResellerBrain account by hand: search accounts, then link / unlink / back to automatic.
    searchWaUsers: builder.query({
      query: (q) => ({ url: "/admin/whatsapp/users/search", params: { q } }),
      keepUnusedDataFor: 30,
    }),
    linkWaUser: builder.mutation({
      query: ({ id, user_id, auto }) => ({ url: `/admin/whatsapp/conversations/${id}/user`, method: "PUT", body: { user_id: user_id ?? null, ...(auto ? { auto: true } : {}) } }),
      invalidatesTags: (r, e, { id }) => ["WhatsAppCrm", { type: "WhatsAppCrm", id }],
    }),
    addWaNote: builder.mutation({
      query: ({ id, body }) => ({ url: `/admin/whatsapp/conversations/${id}/notes`, method: "POST", body: { body } }),
      invalidatesTags: (r, e, { id }) => [{ type: "WhatsAppCrm", id }],
    }),
  }),
});

export const {
  useGetWaStatusQuery,
  useGetWaConversationsQuery,
  useGetWaConversationQuery,
  useLazyGetWaConversationQuery,
  useSendWaMessageMutation,
  useUpdateWaConversationMutation,
  useAddWaNoteMutation,
  useSearchWaUsersQuery,
  useLinkWaUserMutation,
} = whatsappCrmApi;

export default whatsappCrmApi;
