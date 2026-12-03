import baseApi from "../../api/baseApi";

// Admin → Ecommerce Domains: client domains connected to the central storefront.
const ecommerceStoresApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getEcommerceStores: builder.query({
      query: () => ({ url: "/admin/ecommerce-stores" }),
    }),
  }),
});

export const { useGetEcommerceStoresQuery } = ecommerceStoresApi;
export default ecommerceStoresApi;
