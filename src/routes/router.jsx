import { createBrowserRouter } from "react-router-dom";
import App from "../App";
import Login from "../pages/auth/Login";
import PartnerRegister from "../pages/marketer_panel/PartnerRegister";
import PartnerLanding from "../pages/marketer_panel/PartnerLanding";
import ForgotPassword from "../pages/auth/ForgotPassword";
import RegisterPage from "../pages/auth/register";
import PrivateRoute from "./PrivateRoute";
import MarketerRoute from "./MarketerRoute";
import { pagePaths } from "./pages.routes";
import FacebookPages from "../pages/reseller_panel/facebook_pages/FacebookPages";
import ClaudeAi from "../pages/reseller_panel/claude_ai/ClaudeAi";
import AdminClaudeAi from "../pages/admin_panel/claude_ai/AdminClaudeAi";
import MyTeam from "../pages/reseller_panel/my_team/MyTeam";
import HomePage from "../pages/home_page/home_page";
import PrivacyPolicyPage from "../pages/privacy_policy/privacy_policy";
import DataDeletionPage from "../pages/privacy_policy/DataDeletion";
import TermsAndConditions from "../pages/terms/TermsAndConditions";
import SupplierTermsAndConditions from "../pages/terms/SupplierTermsAndConditions";
import ProductsListHomePage from "../pages/home_page/product_list_home";
import ProductDetailsHomePage from "../pages/home_page/product_detail_home";
import ContactPage from "../pages/home_page/contact_us";
import AboutUs from "../pages/home_page/AboutUs";

import PassiveIncomePage from "../pages/home_page/PassiveIncomePage";
import TakeCareLanding from "../pages/take_care/TakeCareLanding";
import SoftwareSell from "../pages/myzoo/software_sale";
import PicnicRegistration from "../pages/kazi_bari/add_member";
import RegisteredMembersTable from "../pages/kazi_bari/registered_table";
import VendorLanding from "../pages/vendor/VendorLanding";
import VendorLogin from "../pages/vendor/VendorLogin";
import VendorRegister from "../pages/vendor/VendorRegister";
import VendorPanelLayout from "../pages/vendor/vendor_panel/VendorPanelLayout";
import VendorDashboard from "../pages/vendor/vendor_panel/VendorDashboard";
import VendorProducts from "../pages/vendor/vendor_panel/product/VendorProducts";
import VendorProductCreate from "../pages/vendor/vendor_panel/VendorProductCreate";
import VendorProductDetail from "../pages/vendor/vendor_panel/VendorProductDetail";
import VendorBankAccount from "../pages/vendor/vendor_panel/bank_account/VendorBankAccount";
import VendorOrders from "../pages/vendor/vendor_panel/VendorOrders";
import VendorProductOrderHistory from "../pages/vendor/vendor_panel/VendorProductOrderHistory";
import OrderTracking from "../pages/reseller_panel/orders/OrderTracking";
import VendorHistoryRoute from "./VendorHistoryRoute";
import VendorRoute from "./VendorRoute";
import AdminRoute from "./AdminRoute";
import VendorOrderDetails from "../pages/vendor/vendor_panel/VendorOrderDetails";
import VendorAccounting from "../pages/vendor/vendor_panel/VendorAccounting";
import VendorSettings from "../pages/vendor/vendor_panel/VendorSettings";
import VendorBrands from "../pages/vendor/vendor_panel/VendorBrands";
import VendorKyc from "../pages/vendor/vendor_panel/VendorKyc";
import VendorInvoices from "../pages/vendor/vendor_panel/VendorInvoices";
import AdminPanelLayout from "../pages/admin_panel/AdminPanelLayout";
import AdminDashboard from "../pages/admin_panel/dashboard/AdminDashboard";
import AdminDocumentation from "../pages/admin_panel/documentation/AdminDocumentation";
import AdminCashflowReport from "../pages/admin_panel/cashflow/AdminCashflowReport";
import AdminEcommerceLeads from "../pages/admin_panel/leads/AdminEcommerceLeads";
import AdminEcommerceDomains from "../pages/admin_panel/leads/AdminEcommerceDomains";
import AdminLeadManager from "../pages/admin_panel/leads/manage/AdminLeadManager";
import MarketingChannels from "../pages/admin_panel/marketing_channels/MarketingChannels";
import AdminNursing from "../pages/admin_panel/nursing/AdminNursing";
import TakeCarePage from "../pages/reseller_panel/take_care/TakeCarePage";
import DropshipperSourcing from "../pages/reseller_panel/sourcing/DropshipperSourcing";
import HireExperts from "../pages/reseller_panel/freelance/HireExperts";
import MyHires from "../pages/reseller_panel/freelance/MyHires";
import AdminFreelance from "../pages/admin_panel/freelance/AdminFreelance";
import AdminWhatsAppCrm from "../pages/admin_panel/whatsapp/AdminWhatsAppCrm";
import AdminWaTemplates from "../pages/admin_panel/whatsapp/AdminWaTemplates";
import MarketerFreelance from "../pages/marketer_panel/freelance/MarketerFreelance";
import AdminProducts from "../pages/admin_panel/products/AdminProducts";
import AdminOrders from "../pages/admin_panel/orders/AdminOrders";
import AdminVendors from "../pages/admin_panel/vendors/AdminVendors";
import InactiveAdminVendors from "../pages/admin_panel/vendors/InactiveAdminVendors";
import VendorDetailsTab from "../pages/admin_panel/vendors/vendor_details/vendor_details_tab";
import AdminKycDocuments from "../pages/admin_panel/kyc/AdminKycDocuments";
import AdminDropshippers from "../pages/admin_panel/dropshippers/AdminDropshippers";
import AdminDropshipperDetails from "../pages/admin_panel/dropshippers/AdminDropshipperDetails";
import DropshipperLeaderboard from "../pages/admin_panel/dropshippers/DropshipperLeaderboard";
import SellerTeamAdmin from "../pages/admin_panel/dropshippers/SellerTeamAdmin";
import ProductClickLeaderboard from "../pages/admin_panel/dropshippers/ProductClickLeaderboard";
import AdminPotentialDropshippers from "../pages/admin_panel/dropshippers/potential/AdminPotentialDropshippers";
import AdminPasswordLogs from "../pages/admin_panel/dropshippers/AdminPasswordLogs";
import AdminEmployees from "../pages/admin_panel/employees/AdminEmployees";
// Same page as the dropshipper panel's: any signed-in user changes their own password.
import ChangePassword from "../pages/reseller_panel/change_password/ChangePassword";
import AdminAccounting from "../pages/admin_panel/accounting/AdminAccounting";
import AdminAllTransactions from "../pages/admin_panel/accounting/AdminAllTransactions";
import AdminSettings from "../pages/admin_panel/settings/AdminSettings";
import AdminLogin from "../pages/admin_panel/auth/AdminLogin";
import AdminCategories from "../pages/admin_panel/products/AdminCategories";
import AdminBrands from "../pages/admin_panel/products/AdminBrands";
import ProductClicksReport from "../pages/admin_panel/report/ProductClicksReport";
import AdminAttributes from "../pages/admin_panel/products/AdminAttributes";
import AdminMedia from "../pages/admin_panel/media/AdminMedia";
import AdminProductCreate from "../pages/admin_panel/products/AdminProductCreate";
import AdminProductDetail from "../pages/admin_panel/products/AdminProductDetail";
import AdminPriceUpdateLogs from "../pages/admin_panel/products/AdminPriceUpdateLogs";
import AdminProductFocusBoard from "../pages/admin_panel/products/AdminProductFocusBoard";
import AdminOrderDetails from "../pages/admin_panel/orders/AdminOrderDetails";
import AdminGroupOrderHistory from "../pages/admin_panel/orders/AdminGroupOrderHistory";
import AdminCancelledOrders from "../pages/admin_panel/orders/AdminCancelledOrders";
import AdminSettlementOrders from "../pages/admin_panel/settlement_orders/AdminSettlementOrders";
import AdminSettlementOrderDetails from "../pages/admin_panel/settlement_orders/AdminSettlementOrderDetails";
import AdminVendorInvoices from "../pages/admin_panel/orders/AdminVendorInvoices";
import AdminDropshipperPayouts from "../pages/admin_panel/accounting/AdminDropshipperPayouts";
import AdminTasks from "../pages/admin_panel/tasks/AdminTasks";
import TaskShareDetail from "../pages/admin_panel/tasks/TaskShareDetail";
import MyBusinessInfo from "../pages/admin_panel/my_business_info/MyBusinessInfo";
import AllWithdrawReq from "../pages/admin_panel/accounting/AllWithdrawReq";
import AllWalletTopupReq from "../pages/admin_panel/accounting/AllWalletTopupReq";
import ResellerAdvancePaymentHistory from "../pages/admin_panel/accounting/ResellerAdvancePaymentHistory";
import AdminDeliveryCompanies from "../pages/admin_panel/delivery/del_company/AdminDeliveryCompanies";
import AdminDeliveryCompanyDetails from "../pages/admin_panel/delivery/del_company/AdminDeliveryCompanyDetails";
import CarrybeeWebhookTester from "../pages/admin_panel/delivery/CarrybeeWebhookTester";
import AdminCarrybeeInvoices from "../pages/admin_panel/delivery/AdminCarrybeeInvoices";
import AdminReturnCharges from "../pages/admin_panel/delivery/AdminReturnCharges";
import AdminCarrybeeReconcile from "../pages/admin_panel/delivery/AdminCarrybeeReconcile";
import AllProductCategoryTab from "../pages/product/AllProductCategoryTab";
import ProductAssistantPage from "../pages/reseller_panel/product_assistant/product_assistant";
import AdminSupportTickets from "../pages/admin_panel/support/AdminSupportTickets";
import ErrorLog from "../pages/admin_panel/error_logs/ErrorLog";
import LoginSuccessReport from "../pages/admin_panel/error_logs/LoginSuccessReport";
import CheckoutAttemptsReport from "../pages/admin_panel/report/CheckoutAttemptsReport";
import ActivityReport from "../pages/admin_panel/report/ActivityReport";
import AdminDropshipperActivity from "../pages/admin_panel/report/AdminDropshipperActivity";
import Notifications from "../pages/reseller_panel/notifications/Notifications";
import AdminNotices from "../pages/admin_panel/notices/AdminNotices";
import AdminAppVersions from "../pages/admin_panel/app_versions/AdminAppVersions";
import PublicStoreProductPage from "../pages/public_store/ProductPage";
import RouteErrorBoundary from "../components/shared/RouteErrorBoundary";
import AdminMarketers from "../pages/admin_panel/marketers/AdminMarketers";
import MarketerDetails from "../pages/admin_panel/marketers/MarketerDetails";
import AdminCampaigns from "../pages/admin_panel/marketers/AdminCampaigns";
import AdminMarketerCommissions from "../pages/admin_panel/marketers/AdminMarketerCommissions";
import AdminSourcingRequests from "../pages/admin_panel/marketers/AdminSourcingRequests";
import AdminWinningProducts from "../pages/admin_panel/marketers/AdminWinningProducts";
import MarketerPanelLayout from "../pages/marketer_panel/MarketerPanelLayout";
import MarketerOverview from "../pages/marketer_panel/dashboard/MarketerOverview";
import MarketerWhatToDo from "../pages/marketer_panel/what_to_do/MarketerWhatToDo";
import MarketerEarnings from "../pages/marketer_panel/earnings/MarketerEarnings";
import MarketerSourcing from "../pages/marketer_panel/sourcing/MarketerSourcing";
import MarketerPitchCalculator from "../pages/marketer_panel/pitch/MarketerPitchCalculator";
import MarketerWinningProducts from "../pages/marketer_panel/winning/MarketerWinningProducts";
import MarketerTours from "../pages/marketer_panel/tours/MarketerTours";
import MarketerClients from "../pages/marketer_panel/clients/MarketerClients";
import MarketerInvitations from "../pages/marketer_panel/invitations/MarketerInvitations";
import MarketerProfile from "../pages/marketer_panel/MarketerProfile";
// route generator func
import { routeGenerator } from "../utils/routeGenerator";
import Seo from "../seo/Seo";
import PartnerApiGuide from "../pages/developers/PartnerApiGuide";

// Public pages: title, meta tags and schema.org data from src/seo/seoData.js
const withSeo = (path, element) => (
  <>
    <Seo path={path} />
    {element}
  </>
);

export const router = createBrowserRouter([
  {
    path: "/",
    element: withSeo("/", <HomePage />),
  },
  {
    path: "/picnic-registration",
    element: withSeo("/picnic-registration", <PicnicRegistration />),
  },
  {
    path: "/registered-members",
    element: withSeo("/registered-members", <RegisteredMembersTable />),
  },
  {
    path: "/all-product-category",
    element: withSeo("/all-product-category", <AllProductCategoryTab />),
  },
  {
    path: "/product-assistant",
    element: withSeo("/product-assistant", <ProductAssistantPage />),
  },
  {
    path: "/contact-us",
    element: withSeo("/contact-us", <ContactPage />),
  },
  {
    path: "/about-us",
    element: withSeo("/about-us", <AboutUs />),
  },  {
    path: "/passive-income",
    element: withSeo("/passive-income", <PassiveIncomePage />),
  },
  {
    // Public: where Take Care ads lead.
    path: "/take-care",
    element: withSeo("/take-care", <TakeCareLanding />),
  },
  {
    path: "/privacy-policy",
    element: withSeo("/privacy-policy", <PrivacyPolicyPage />),
  },
  {
    // Public: Meta app "Data deletion instructions URL" and the deletion status link.
    path: "/data-deletion",
    element: withSeo("/data-deletion", <DataDeletionPage />),
  },
  {
    // Public: dropshippers send this link to their website developer.
    path: "/developers/partner-api",
    element: withSeo("/developers/partner-api", <PartnerApiGuide />),
  },
  {
    path: "/terms-and-conditions",
    element: withSeo("/terms-and-conditions", <TermsAndConditions />),
  },
  {
    path: "/supplier-terms-and-conditions",
    element: withSeo("/supplier-terms-and-conditions", <SupplierTermsAndConditions />),
  },
  {
    path: "/products-home/:id",
    element: <ProductsListHomePage />,
  },
  {
    path: "/software-offer",
    element: withSeo("/software-offer", <SoftwareSell />),
  },
  {
    path: "/vendor",
    element: withSeo("/vendor", <VendorLanding />),
  },
  {
    path: "/admin-login",
    element: withSeo("/admin-login", <AdminLogin />),
  },
  {
    path: "/vendor-login",
    element: withSeo("/vendor-login", <VendorLogin />),
  },
  {
    path: "/vendor-register",
    element: withSeo("/vendor-register", <VendorRegister />),
  },
  {
    path: "/vendor-panel",
    element: (
      <VendorRoute>
        <VendorPanelLayout />
      </VendorRoute>
    ),
    errorElement: <RouteErrorBoundary />,
    children: [
      { index: true, element: <VendorDashboard /> },
      { path: "products", element: <VendorProducts /> },
      { path: "products/create", element: <VendorProductCreate /> },
      { path: "products/:id", element: <VendorProductDetail /> },
      { path: "orders", element: <VendorOrders /> },
      { path: "orders/product-history", element: <VendorHistoryRoute><VendorProductOrderHistory /></VendorHistoryRoute> },
      { path: "orders/:id", element: <VendorOrderDetails /> },
      { path: "track-order", element: <OrderTracking /> },
      { path: "notifications", element: <Notifications /> },
      { path: "accounting", element: <VendorAccounting /> },
      { path: "bank-account", element: <VendorBankAccount /> },
      { path: "brands", element: <VendorBrands /> },
      { path: "kyc", element: <VendorKyc /> },
      { path: "invoices", element: <VendorInvoices /> },
      { path: "settings", element: <VendorSettings /> },
    ],
  },
  {
    path: "/vendor/kyc",
    element: <VendorPanelLayout />,
    errorElement: <RouteErrorBoundary />,
    children: [{ index: true, element: <VendorKyc /> }],
  },
  {
    path: "/admin-panel",
    element: (
      <AdminRoute>
        <AdminPanelLayout />
      </AdminRoute>
    ),
    errorElement: <RouteErrorBoundary />,
    children: [
      { index: true, element: <AdminDashboard /> },
      { path: "documentation", element: <AdminDocumentation /> },
      { path: "cashflow", element: <AdminCashflowReport /> },
      { path: "leads/ecommerce", element: <AdminEcommerceLeads /> },
      // Connect a client's own domain to the central storefront (guide + connected list)
      { path: "ecommerce-domains", element: <AdminEcommerceDomains /> },
      // Freelance marketplace: verify freelancers, monitor jobs
      { path: "freelance", element: <AdminFreelance /> },
      // WhatsApp CRM: inbox + chat with resellers, marketers, suppliers
      { path: "whatsapp", element: <AdminWhatsAppCrm /> },
      // WhatsApp message templates for leads, dropshippers and others
      { path: "whatsapp/templates", element: <AdminWaTemplates /> },
      { path: "leads/manage", element: <AdminLeadManager /> },
      { path: "nursing", element: <AdminNursing /> },
      { path: "marketing-channels", element: <MarketingChannels /> },
      { path: "products", element: <AdminProducts /> },
      { path: "products/create", element: <AdminProductCreate /> },
      { path: "products/:id", element: <AdminProductDetail /> },
      { path: "products/:id/edit", element: <AdminProductDetail /> },
      { path: "products/price-update-logs", element: <AdminPriceUpdateLogs /> },
      { path: "products/focus-board", element: <AdminProductFocusBoard /> },
      { path: "categories", element: <AdminCategories /> },
      { path: "brands", element: <AdminBrands /> },
      { path: "attributes", element: <AdminAttributes /> },
      { path: "media", element: <AdminMedia /> },
      { path: "product/clicks", element: <ProductClicksReport /> },
      { path: "orders", element: <AdminOrders /> },
      { path: "orders/group-history", element: <AdminGroupOrderHistory /> },
      { path: "orders/cancelled", element: <AdminCancelledOrders /> },
      { path: "orders/:id", element: <AdminOrderDetails /> },
      { path: "settlement-orders", element: <AdminSettlementOrders /> },
      { path: "settlement-orders/:orderId", element: <AdminSettlementOrderDetails /> },
      { path: "vendor-invoices", element: <AdminVendorInvoices /> },
      { path: "dropshipper-payouts", element: <AdminDropshipperPayouts /> },
      { path: "vendors", element: <AdminVendors /> },
      { path: "vendors/inactive", element: <InactiveAdminVendors /> },
      { path: "vendors/:id", element: <VendorDetailsTab /> },
      { path: "kyc-documents", element: <AdminKycDocuments /> },
      { path: "dropshippers", element: <AdminDropshippers /> },
      { path: "dropshippers/potential", element: <AdminPotentialDropshippers /> },
      { path: "dropshippers/password-logs", element: <AdminPasswordLogs /> },
      { path: "dropshippers/:id", element: <AdminDropshipperDetails /> },
      { path: "dropshippers/leaderboard", element: <DropshipperLeaderboard /> },
      { path: "dropshippers/seller-team", element: <SellerTeamAdmin /> },
      { path: "dropshippers/click-leaderboard", element: <ProductClickLeaderboard /> },
      { path: "employees", element: <AdminEmployees /> },
      { path: "change-password", element: <ChangePassword /> },
      { path: "accounting", element: <AdminAccounting /> },
      { path: "transactions", element: <AdminAllTransactions /> },
      { path: "tasks", element: <AdminTasks /> },
      { path: "task-share-detail/:id", element: <TaskShareDetail /> },
      { path: "settings", element: <AdminSettings /> },
      { path: "my-business-info", element: <MyBusinessInfo /> },
      { path: "all-withdraw-requests", element: <AllWithdrawReq /> },
      { path: "wallet-topups", element: <AllWalletTopupReq /> },
      { path: "reseller-advance-payment-history", element: <ResellerAdvancePaymentHistory /> },
      { path: "support-tickets", element: <AdminSupportTickets /> },
      { path: "notices", element: <AdminNotices /> },
      { path: "app-versions", element: <AdminAppVersions /> },
      { path: "error-logs", element: <ErrorLog /> },
      { path: "claude-ai", element: <AdminClaudeAi /> },
      { path: "reports/login-success", element: <LoginSuccessReport /> },
      { path: "reports/checkout-attempts", element: <CheckoutAttemptsReport /> },
      { path: "reports/activity", element: <ActivityReport /> },
      // Dropshipper panel activity: pages, buttons, funnel, who did what
      { path: "reports/dropshipper-activity", element: <AdminDropshipperActivity /> },
      { path: "delivery/companies", element: <AdminDeliveryCompanies /> },
      { path: "delivery/companies/:id", element: <AdminDeliveryCompanyDetails /> },
      { path: "delivery/webhook-tester", element: <CarrybeeWebhookTester /> },
      { path: "delivery/carrybee-invoices", element: <AdminCarrybeeInvoices /> },
      { path: "delivery/carrybee-reconcile", element: <AdminCarrybeeReconcile /> },
      { path: "delivery/return-charges", element: <AdminReturnCharges /> },
      { path: "marketers", element: <AdminMarketers /> },
      { path: "marketers/:id", element: <MarketerDetails /> },
      { path: "campaigns", element: <AdminCampaigns /> },
      { path: "marketer-commissions", element: <AdminMarketerCommissions /> },
      { path: "sourcing-requests", element: <AdminSourcingRequests /> },
      { path: "winning-products", element: <AdminWinningProducts /> },
    ],
  },
  {
    path: "/marketer-panel",
    element: (
      <MarketerRoute>
        <MarketerPanelLayout />
      </MarketerRoute>
    ),
    errorElement: <RouteErrorBoundary />,
    children: [
      { index: true, element: <MarketerOverview /> },
      { path: "what-to-do", element: <MarketerWhatToDo /> },
      { path: "clients", element: <MarketerClients /> },
      { path: "invitations", element: <MarketerInvitations /> },
      { path: "earnings", element: <MarketerEarnings /> },
      { path: "sourcing", element: <MarketerSourcing /> },
      { path: "freelance", element: <MarketerFreelance /> },
      { path: "pitch", element: <MarketerPitchCalculator /> },
      { path: "winning", element: <MarketerWinningProducts /> },
      { path: "tours", element: <MarketerTours /> },
      { path: "profile", element: <MarketerProfile /> },
    ],
  },
  {
    path: "/products-detail-home/:id",
    element: <ProductDetailsHomePage />,
  },
  {
    path: "/store/product/:slug",
    element: <PublicStoreProductPage />,
  },
  {
    path: "/app",
    element: (
      <PrivateRoute>
        <App />
      </PrivateRoute>
    ),
    errorElement: <RouteErrorBoundary />,
    children: routeGenerator([
      ...pagePaths,
      // One-click Facebook page connect (Facebook sends dropshippers back here after login).
      { path: "facebook-pages", element: <FacebookPages /> },
      // Connect their own Claude account and start questions
      { path: "claude-ai", element: <ClaudeAi /> },
      { path: "my-team", element: <MyTeam /> },
      // Nursing funnel: the dropshipper's Take Care form and progress
      { path: "take-care", element: <TakeCarePage /> },
      // Ask the sourcing team for a product + wholesale price (same flow as the marketer panel)
      { path: "sourcing-request", element: <DropshipperSourcing /> },
      // Freelance marketplace: hire verified partners, follow the jobs
      { path: "hire-experts", element: <HireExperts /> },
      { path: "my-hires", element: <MyHires /> },
    ]),
  },
  {
    path: "/login",
    element: withSeo("/login", <Login />),
  },
  {
    // Marketer (Partner) landing: what partners get + Login / Register (like /vendor for suppliers)
    path: "/partner",
    element: withSeo("/partner", <PartnerLanding />),
  },
  {
    // Partner Portal F8: public partner (marketer) sign-up
    path: "/partner/register",
    element: withSeo("/partner/register", <PartnerRegister />),
  },
  {
    path: "/forgot-password",
    element: withSeo("/forgot-password", <ForgotPassword />),
  },

  {
    path: "/register",
    element: withSeo("/register", <RegisterPage />),
  },
  {
    path: "/dropshipper-register",
    element: withSeo("/dropshipper-register", <RegisterPage />),
  },

  {
    path: "*",
    element: <p>Page not found!</p>,
  },
]);
