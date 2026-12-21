import baseApi from "../api/baseApi";
import { API_ENDPOINTS } from "../api/apiEndpoints";

const productAttributeApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    createProductAttribute: builder.mutation({
      query: (data) => ({
        url: API_ENDPOINTS.productAttributes.create.path,
        method: API_ENDPOINTS.productAttributes.create.method,
        body: data,
      }),
    }),
    listProductAttributes: builder.query({
      query: (product_id) => ({
        url: API_ENDPOINTS.productAttributes.list.path + `?product_id=${product_id}`,
        method: "GET",
      }),
    }),

listByProductAttributes: builder.query({
  query: (productId) => ({
    url: `/product-attributes/by-product/${productId}`,
    method: "GET",
  }),
}),
    // { id, attribute_value_id?, stock?, is_active? } — the value cannot change once orders use the variant.
    updateProductAttribute: builder.mutation({
      query: ({ id, ...body }) => ({ url: `/product-attributes/update/${id}`, method: "PUT", body }),
    }),
    deleteProductAttribute: builder.mutation({
      query: (id) => ({ url: `/product-attributes/delete/${id}`, method: "DELETE" }),
    }),

  }),
});

export const {
  useCreateProductAttributeMutation,
  useListProductAttributesQuery,
  useListByProductAttributesQuery,
  useUpdateProductAttributeMutation,
  useDeleteProductAttributeMutation,
} = productAttributeApi;

export default productAttributeApi;
