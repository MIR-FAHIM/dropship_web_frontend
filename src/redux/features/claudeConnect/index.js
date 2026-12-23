import baseApi from "../../api/baseApi";

// Dropshipper → Claude AI. The dropshipper uses their own Claude account; we only show the
// connection state and close it. Claude's keys never reach the browser.
const claudeConnectApi = baseApi.enhanceEndpoints({ addTagTypes: ["ClaudeConnection"] }).injectEndpoints({
  endpoints: (builder) => ({
    getClaudeConnection: builder.query({
      query: () => "/connector/claude",
      providesTags: ["ClaudeConnection"],
    }),
    disconnectClaude: builder.mutation({
      query: () => ({ url: "/connector/claude", method: "DELETE" }),
      invalidatesTags: ["ClaudeConnection"],
    }),
  }),
});

export const { useGetClaudeConnectionQuery, useDisconnectClaudeMutation } = claudeConnectApi;
