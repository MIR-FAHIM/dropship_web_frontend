
import baseApi from "../../api/baseApi";
import API_ENDPOINTS, { buildEndpointPath } from "../../api/apiEndpoints";
import { getFromLocalstorage } from "../../../utils/localstorage.utils";

const productApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    createProduct: builder.mutation({
      query: (productData) => ({
        url: API_ENDPOINTS.products.create.path,
        method: API_ENDPOINTS.products.create.method,
        body: productData,
      }),
      invalidatesTags: ["Product"],
    }),

    uploadProductImage: builder.mutation({
      query: ({ productId, ...payload }) => ({
        url: buildEndpointPath(API_ENDPOINTS.products.imageUpload.path, {
          productId,
        }),
        method: API_ENDPOINTS.products.imageUpload.method,
        body: payload,
      }),
    }),

    listProducts: builder.query({
      query: (args = 1) => {
        const page = typeof args === "object" ? args.page ?? 1 : args;
        const vendorId = typeof args === "object" ? args.vendor_id : undefined;
        const params = {
          page,
          ...(vendorId ? { vendor_id: vendorId } : {}),
        };
        return {
          url: API_ENDPOINTS.products.list.path,
          params,
        };
      },
      providesTags: ["Product"],
    }),
    listHomeProducts: builder.query({
      query: (filters = 1) => ({
        url: API_ENDPOINTS.products.listhome.path,
        params: typeof filters === "object" ? filters : { page: filters },
      }),
      providesTags: ["Product"],
    }),
    listProductsCategoryWise: builder.query({
      query: (params) => ({
        url: API_ENDPOINTS.products.categoryWise.path,
        params,
      }),
    }),

    listFeaturedProducts: builder.query({
      query: () => API_ENDPOINTS.products.listFeatured.path,
    }),
    getFavProducts: builder.query({
      query: (userId) => buildEndpointPath(API_ENDPOINTS.wishlists.list.path, { userId }),
      providesTags: ["Wishlist"],
    }),

    listTodayDealProducts: builder.query({
      query: () => API_ENDPOINTS.products.listTodayDeal.path,
    }),

    getProductDetails: builder.query({
      query: (arg) => {
        const id = typeof arg === "object" ? arg.id : arg;
        const resellerId = typeof arg === "object" ? arg.reseller_id : undefined;
        return {
          url: buildEndpointPath(API_ENDPOINTS.products.details.path, { id }),
          params: resellerId ? { reseller_id: resellerId } : undefined,
        };
      },
      providesTags: (result, error, arg) => {
        const id = typeof arg === "object" ? arg.id : arg;
        return [{ type: "Product", id }];
      },
    }),

    updateProduct: builder.mutation({
      query: ({ id, ...productData }) => ({
        url: buildEndpointPath(API_ENDPOINTS.products.update.path, { id }),
        method: API_ENDPOINTS.products.update.method,
        body: productData,
      }),
      invalidatesTags: (result, error, { id }) => [{ type: "Product", id }],
    }),

    // Change vendor (admin product page): preview the impact, change, and history.
    previewProductVendorChange: builder.query({
      query: ({ id, vendorId }) => ({ url: `/products/${id}/vendor-change/preview`, params: { vendor_id: vendorId } }),
      keepUnusedDataFor: 0,
    }),
    changeProductVendor: builder.mutation({
      query: ({ id, ...body }) => ({ url: `/products/${id}/vendor-change`, method: "POST", body }),
      invalidatesTags: (result, error, { id }) => [{ type: "Product", id }, "Product", { type: "ProductVendorChanges", id }],
    }),
    getProductVendorChanges: builder.query({
      query: (id) => `/products/${id}/vendor-changes`,
      providesTags: (result, error, id) => [{ type: "ProductVendorChanges", id }],
    }),

    duplicateProduct: builder.mutation({
      query: (id) => ({
        url: buildEndpointPath(API_ENDPOINTS.products.duplicate.path, { id }),
        method: API_ENDPOINTS.products.duplicate.method,
      }),
      invalidatesTags: ["Product"],
    }),

    deleteProduct: builder.mutation({
      query: (id) => ({
        url: buildEndpointPath(API_ENDPOINTS.products.delete.path, { id }),
        method: API_ENDPOINTS.products.delete.method,
      }),
      invalidatesTags: ["Product"],
    }),
    deleteWishProduct: builder.mutation({
      query: (arg) => {
        const id = typeof arg === "object" && arg !== null ? (arg.id ?? arg.product_id) : arg;
        return {
        url: buildEndpointPath(API_ENDPOINTS.wishlists.delete.path, { id }),
        method: API_ENDPOINTS.wishlists.delete.method,
        };
      },
      invalidatesTags: ["Wishlist"],
    }),

    addProductImage: builder.mutation({
      query: ({ id, ...payload }) => ({
        url: buildEndpointPath(API_ENDPOINTS.products.addImage.path, { id }),
        method: API_ENDPOINTS.products.addImage.method,
        body: payload,
      }),
      invalidatesTags: (result, error, { id }) => [{ type: "Product", id }],
    }),
    addWishList: builder.mutation({
      query: (arg) => {
        let body;
        if (typeof arg === "object" && arg !== null) {
          const productId = arg.product_id ?? arg.id;
          const userId = arg.user_id ?? getFromLocalstorage("userId");
          body = {
            ...arg,
            id: Number(productId),
            product_id: Number(productId),
            ...(userId ? { user_id: Number(userId) } : {}),
          };
        } else {
          const userId = getFromLocalstorage("userId");
          body = {
            id: Number(arg),
            product_id: Number(arg),
            ...(userId ? { user_id: Number(userId) } : {}),
          };
        }
        return {
          url: API_ENDPOINTS.wishlists.add.path,
        method: API_ENDPOINTS.wishlists.add.method,
          body,
        };
      },
      invalidatesTags: ["Wishlist"],
    }),

    deleteProductImage: builder.mutation({
      query: (arg) => {
        const imageId = typeof arg === "object" ? arg.imageId : arg;
        return {
        url: buildEndpointPath(API_ENDPOINTS.products.deleteImage.path, {
          imageId,
        }),
        method: API_ENDPOINTS.products.deleteImage.method,
        };
      },
      invalidatesTags: (result, error, arg) => {
        const productId = typeof arg === "object" ? arg.productId : null;
        return productId ? [{ type: "Product", id: productId }] : ["Product"];
      },
    }),

    approveProduct: builder.mutation({
      query: ({ id, ...payload }) => ({
        url: buildEndpointPath(API_ENDPOINTS.products.approval.path, { id }),
        method: API_ENDPOINTS.products.approval.method,
        body: payload,
      }),
      invalidatesTags: ["Product"],
    }),

    // Admin: star shown to sellers (5/4/3/2, 1 = low budget, 0 = automatic)
    setProductStarRating: builder.mutation({
      query: ({ id, rating }) => ({ url: `/products/${id}/star-rating`, method: "PATCH", body: { rating } }),
      invalidatesTags: ["Product"],
    }),

    getPriceUpdateLogs: builder.query({
      query: (params = {}) => ({
        url: API_ENDPOINTS.products.priceUpdateLogs.path,
        params,
      }),
    }),
  }),
});

export const {
  useCreateProductMutation,
  useUploadProductImageMutation,
  useAddProductImageMutation,
  useListProductsQuery,
  useListHomeProductsQuery,
  useListProductsCategoryWiseQuery,
  useListFeaturedProductsQuery,
  useGetFavProductsQuery,
  useListTodayDealProductsQuery,
  useGetProductDetailsQuery,
  useUpdateProductMutation,
  usePreviewProductVendorChangeQuery,
  useChangeProductVendorMutation,
  useGetProductVendorChangesQuery,
  useDuplicateProductMutation,
  useDeleteProductMutation,
  useAddWishListMutation,
  useDeleteProductImageMutation,
  useDeleteWishProductMutation,
  useApproveProductMutation,
  useGetPriceUpdateLogsQuery,
  useSetProductStarRatingMutation,
} = productApi;

export default productApi;

