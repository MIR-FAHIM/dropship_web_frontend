import baseApi from "../../api/baseApi";

// Admin → Return charges: CarryBee return charges a dropshipper will give to the admin; mark received or undo.
const URL = "/delivery-companies/carrybee/return-charges";
const CHANGED = ["ReturnCharges", "MoneyBoard", "CarrybeeReconcile", "ResellerTransactions", "Transactions"];

const returnChargesApi = baseApi.enhanceEndpoints({ addTagTypes: ["ReturnCharges", "MoneyBoard", "CarrybeeReconcile"] }).injectEndpoints({
  endpoints: (builder) => ({
    getReturnCharges: builder.query({
      query: () => ({ url: URL }),
      providesTags: ["ReturnCharges"],
    }),
    // body: { dropshipper_id, order_ids, amount, payment_method, trx_id, received_on, note }
    receiveReturnCharges: builder.mutation({
      query: (body) => ({ url: `${URL}/receive`, method: "POST", body }),
      invalidatesTags: (res) => (res ? CHANGED : ["ReturnCharges"]),
    }),
    undoReturnChargeReceipt: builder.mutation({
      query: ({ id, reason }) => ({ url: `${URL}/receipts/${id}/undo`, method: "POST", body: { reason } }),
      invalidatesTags: (res) => (res ? CHANGED : ["ReturnCharges"]),
    }),
  }),
});

export const { useGetReturnChargesQuery, useReceiveReturnChargesMutation, useUndoReturnChargeReceiptMutation } = returnChargesApi;
