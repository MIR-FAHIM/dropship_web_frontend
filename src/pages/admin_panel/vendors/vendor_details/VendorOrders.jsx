import React from "react";
import AdminOrders from "../../orders/AdminOrders";

// Reuse the complete admin orders workflow while locking the query to this vendor.
const VendorOrders = ({ vendorId }) => (
  <AdminOrders vendorId={vendorId} embedded />
);

export default VendorOrders;
