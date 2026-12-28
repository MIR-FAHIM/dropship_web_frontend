/** The panel page a notification opens, or null. Only our own pages, never another website. */
export const notificationLink = (item) => {
  if (/^\/app\/[\w\-/]+(\?open=\d+)?$/.test(item?.link || "")) return item.link;
  // Campaign messages sent before notifications had a link hold the public product address.
  const old = item?.type === "product_campaign" && /\/products-detail-home\/(\d+)/.exec(item.subtitle || "");
  return old ? `/app/productdetails/${old[1]}` : null;
};
