import React, { useState } from 'react';
import { useGetFavProductsQuery } from "../../../redux/features/product";
import { getFromLocalstorage } from "../../../utils/localstorage.utils";
import ProductCard from "../../product/product_card_component";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { track } from "../../../utils/activityTracker";

const queries = [
    "List products with a winning rate of 90% or higher.",
    "Show me products with the best customer reviews.",
    "Which products offer the highest profit potential?",
    "Display the top trending products for this month.",
    "Show ResellerBrain’s analysis of products with high sales potential for the next two weeks."
  ];

const ProductAssistantPage = ({ questionId }) => {
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [activeQuery, setActiveQuery] = useState(null);
  const navigate = useNavigate();
  // The signed-in user's own favourites; visitors without a login see the questions only.
  const userId = getFromLocalstorage("userId");
  const { data: products, isLoading, isError, error } = useGetFavProductsQuery(userId, { skip: !userId });
  const items = products?.items ?? [];

  // Handle the loading state
  if (isLoading) {
    return <div>Loading...</div>;
  }

  // Handle the error state
  if (isError) {
    return <div>Error: {error.message}</div>;
  }
const goToProductDetail = (id)=>{
    navigate(`/productdetails/${id}`);
};
  const handleQueryClick = (query) => {
    track("assistant.query_click", { value: query });
    setActiveQuery(query);
    // Simulate fetching data based on query (you can modify this to trigger actual data fetching based on the query)
    console.log(`Fetching products for: ${query}`);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-7xl mx-auto">
        {/* AI Query Section */}
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Filter Products Based on AI Queries</h2>
          <div className="space-y-4">
            {queries.map((query, index) => (
              <motion.div
                key={index}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <div className="cursor-pointer border-2 hover:border-primary transition duration-300 rounded-lg shadow-md">
                  <div className="p-4">
                    <button
                      className="w-full text-left py-2 px-4 border border-transparent rounded-lg hover:bg-gray-200"
                      onClick={() => handleQueryClick(query)}
                    >
                      {query}
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Active Query Display */}
        {activeQuery && (
          <div className="mt-6 text-center">
            <p className="text-xl font-semibold">Showing products for:</p>
            <p className="text-lg text-primary mt-2">{activeQuery}</p>
          </div>
        )}

        <h2 className="text-2xl font-bold text-gray-800 mb-6 mt-10">Product Suggestions</h2>

        {/* Grid Layout for Products */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {items.map((item) => {
            const product = item?.product;
            if (!product?.id) return null;
            return <ProductCard key={item.id} product={product} onClick={() => goToProductDetail(product.id)} />;
          })}
        </div>

        {/* Selected Product Panel */}
        {selectedProduct && (
          <div className="mt-6 p-4 bg-white rounded-lg shadow-lg border border-blue-100">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-semibold text-blue-600">
                {selectedProduct.product.product_name}
              </h3>
              <button
                onClick={() => setSelectedProduct(null)}
                className="text-blue-400 hover:text-blue-600"
              >
                ×
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4 text-sm">
              <div className="p-3 bg-blue-50 rounded-lg">
                <p className="text-blue-600 font-medium">Price</p>
                <p className="text-2xl text-blue-700">{selectedProduct.product.price}</p>
              </div>
              <div className="p-3 bg-blue-50 rounded-lg">
                <p className="text-blue-600 font-medium">Stock</p>
                <p className="text-2xl text-blue-700">{selectedProduct.product.stock} units</p>
              </div>
              <div className="p-3 bg-blue-50 rounded-lg">
                <p className="text-blue-600 font-medium">Winning Rate</p>
                <p className="text-2xl text-blue-700">{selectedProduct.product.winning_rate}</p>
              </div>
              <div className="p-3 bg-blue-50 rounded-lg">
                <p className="text-blue-600 font-medium">Verified</p>
                <p className="text-2xl text-blue-700">
                  {selectedProduct.verified ? 'Yes' : 'No'}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductAssistantPage;
