
import baseApi from "../../api/baseApi";
import API_ENDPOINTS, { buildEndpointPath } from "../../api/apiEndpoints";
import { getFromLocalstorage } from "../../../utils/localstorage.utils";

// The details query may be tagged with the id as a string (route param) or a number.
const productVideoTags = (productId) => [
  { type: "Product", id: productId },
  { type: "Product", id: String(productId) },
  { type: "Product", id: Number(productId) },
  "ProductReadiness",
];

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
        // Admin list: admin_view = focus products first + content pending count; admin_fav = focus only.
        const adminView = typeof args === "object" ? args.admin_view : undefined;
        const adminFav = typeof args === "object" ? args.admin_fav : undefined;
        // Searches name, SKU / product code (e.g. p495v63), slug, category and brand on the server.
        const search = typeof args === "object" ? args.search?.trim() : undefined;
        const params = {
          page,
          ...(search ? { search } : {}),
          ...(vendorId ? { vendor_id: vendorId } : {}),
          ...(adminView ? { admin_view: 1 } : {}),
          ...(adminFav ? { admin_fav: 1 } : {}),
          // approved: 0 = still waits for approval, 1 = approved
          ...(typeof args === "object" && args.approved !== undefined ? { is_active: args.approved } : {}),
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
      invalidatesTags: (result, error, { id }) => [{ type: "Product", id }, "Product", { type: "ProductVendorChanges", id }, { type: "ProductSourcing", id: String(id) }, { type: "ProductSourcing", id: Number(id) }],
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

    // Product videos: many per product (link or uploaded file, optional variant).
    addProductVideo: builder.mutation({
      query: ({ productId, ...body }) => ({ url: `/products/${productId}/videos`, method: "POST", body }),
      invalidatesTags: (result, error, { productId }) => productVideoTags(productId),
    }),
    updateProductVideo: builder.mutation({
      query: ({ productId, videoId, ...body }) => ({ url: `/products/${productId}/videos/${videoId}`, method: "PATCH", body }),
      invalidatesTags: (result, error, { productId }) => productVideoTags(productId),
    }),
    deleteProductVideo: builder.mutation({
      query: ({ productId, videoId }) => ({ url: `/products/${productId}/videos/${videoId}`, method: "DELETE" }),
      invalidatesTags: (result, error, { productId }) => productVideoTags(productId),
    }),
    reorderProductVideos: builder.mutation({
      query: ({ productId, ids }) => ({ url: `/products/${productId}/videos/reorder`, method: "POST", body: { ids } }),
      invalidatesTags: (result, error, { productId }) => productVideoTags(productId),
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

    // Product command center, phase 4: weekly focus board (week starts Saturday; date = any day in the week)
    getProductFocusBoard: builder.query({
      query: (date) => ({ url: "/products/focus-board", params: date ? { date } : {} }),
      providesTags: ["Product", "ProductReadiness"],
    }),
    // Admin product command center: focus pin (admin_fav) + content checklist
    getProductFocus: builder.query({
      query: (id) => ({ url: `/products/${id}/focus` }),
      providesTags: ["Product", "ProductReadiness"],
    }),
    setProductAdminFav: builder.mutation({
      query: ({ id, admin_fav }) => ({ url: `/products/${id}/admin-fav`, method: "PATCH", body: { admin_fav } }),
      invalidatesTags: ["Product"],
    }),

    // Product command center, phase 2: potential vendors + stock requirements
    getProductSourcing: builder.query({
      query: (id) => ({ url: `/products/${id}/sourcing` }),
      providesTags: (r, e, id) => [{ type: "ProductSourcing", id }],
    }),
    getProductSourcingCandidates: builder.query({
      query: ({ id, search }) => ({ url: `/products/${id}/sourcing/candidates`, params: search ? { search } : {} }),
      providesTags: (r, e, { id }) => [{ type: "ProductSourcing", id }],
    }),
    // action: add-potential | update-potential | remove-potential | add-requirement | update-requirement | remove-requirement
    productSourcingAction: builder.mutation({
      query: ({ id, action, rowId, ...body }) => {
        const map = {
          "add-potential": ["POST", "potential-vendors"],
          "update-potential": ["PATCH", `potential-vendors/${rowId}`],
          "remove-potential": ["DELETE", `potential-vendors/${rowId}`],
          "add-requirement": ["POST", "stock-requirements"],
          "update-requirement": ["PATCH", `stock-requirements/${rowId}`],
          "remove-requirement": ["DELETE", `stock-requirements/${rowId}`],
        };
        const [method, path] = map[action];
        return { url: `/products/${id}/${path}`, method, ...(method === "DELETE" ? {} : { body }) };
      },
      invalidatesTags: (r, e, { id }) => [{ type: "ProductSourcing", id }, "ProductReadiness"],
    }),

    // Product command center, phase 3: campaign dropshippers + "send to dropshipper"
    getProductCampaign: builder.query({
      query: (id) => ({ url: `/products/${id}/campaign` }),
      providesTags: (r, e, id) => [{ type: "ProductCampaign", id }],
    }),
    getProductCampaignCandidates: builder.query({
      query: ({ id, search }) => ({ url: `/products/${id}/campaign/candidates`, params: search ? { search } : {} }),
      providesTags: (r, e, { id }) => [{ type: "ProductCampaign", id }],
    }),
    // action: add | update | remove | send
    productCampaignAction: builder.mutation({
      query: ({ id, action, rowId, ...body }) => {
        const map = {
          add: ["POST", "campaign-dropshippers"],
          update: ["PATCH", `campaign-dropshippers/${rowId}`],
          remove: ["DELETE", `campaign-dropshippers/${rowId}`],
          send: ["POST", "campaign/send"],
        };
        const [method, path] = map[action];
        return { url: `/products/${id}/${path}`, method, ...(method === "DELETE" ? {} : { body }) };
      },
      invalidatesTags: (r, e, { id }) => [{ type: "ProductCampaign", id }, "ProductReadiness"],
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
  useAddProductVideoMutation,
  useUpdateProductVideoMutation,
  useDeleteProductVideoMutation,
  useReorderProductVideosMutation,
  useDeleteWishProductMutation,
  useApproveProductMutation,
  useGetPriceUpdateLogsQuery,
  useSetProductStarRatingMutation,
  useGetProductFocusQuery,
  useSetProductAdminFavMutation,
  useGetProductSourcingQuery,
  useGetProductSourcingCandidatesQuery,
  useProductSourcingActionMutation,
  useGetProductCampaignQuery,
  useGetProductCampaignCandidatesQuery,
  useProductCampaignActionMutation,
  useGetProductFocusBoardQuery,
} = productApi;

export default productApi;

