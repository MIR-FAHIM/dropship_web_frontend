import baseApi from "../../api/baseApi";

// Dropshipper and admin → Claude AI. They use their own Claude account; we only show the
// connection state and close it. Claude's keys never reach the browser.
const claudeConnectApi = baseApi.enhanceEndpoints({ addTagTypes: ["ClaudeConnection", "AdminClaudeConnection"] }).injectEndpoints({
  endpoints: (builder) => ({
    getClaudeConnection: builder.query({
      query: () => "/connector/claude",
      providesTags: ["ClaudeConnection"],
    }),
    disconnectClaude: builder.mutation({
      query: () => ({ url: "/connector/claude", method: "DELETE" }),
      invalidatesTags: ["ClaudeConnection"],
    }),
    getAdminClaudeConnection: builder.query({
      query: () => "/connector/claude-admin",
      providesTags: ["AdminClaudeConnection"],
    }),
    disconnectAdminClaude: builder.mutation({
      query: () => ({ url: "/connector/claude-admin", method: "DELETE" }),
      invalidatesTags: ["AdminClaudeConnection"],
    }),
  }),
});

export const {
  useGetClaudeConnectionQuery, useDisconnectClaudeMutation,
  useGetAdminClaudeConnectionQuery, useDisconnectAdminClaudeMutation,
} = claudeConnectApi;
