import React, { Suspense } from "react"
import { Routes, Route, Navigate } from "react-router-dom"
import AdminLayout from "@food/components/admin/AdminLayout"
import { AuthProvider } from "@core/context/AuthContext"
import { SettingsProvider } from "@core/context/SettingsContext"
import { ToastProvider } from "@shared/components/ui/Toast"
import Loader from "@food/components/Loader"

const Dashboard = React.lazy(() => import("../pages/Dashboard"))
const HeaderCategories = React.lazy(() => import("../pages/categories/HeaderCategories"))
const Level2Categories = React.lazy(() => import("../pages/categories/Level2Categories"))
const SubCategories = React.lazy(() => import("../pages/categories/SubCategories"))
const CategoryHierarchy = React.lazy(() => import("../pages/categories/CategoryHierarchy"))
const ProductManagement = React.lazy(() => import("../pages/ProductManagement"))
const ActiveSellers = React.lazy(() => import("../pages/ActiveSellers"))
const PendingSellers = React.lazy(() => import("../pages/PendingSellers"))
const AdminWallet = React.lazy(() => import("../pages/AdminWallet"))
const WithdrawalRequests = React.lazy(() => import("../pages/WithdrawalRequests"))
const SellerTransactions = React.lazy(() => import("../pages/SellerTransactions"))
const CashCollection = React.lazy(() => import("../pages/CashCollection"))
const OrdersList = React.lazy(() => import("../pages/OrdersList"))
const OrderDetail = React.lazy(() => import("../pages/OrderDetail"))
const SellerDetail = React.lazy(() => import("../pages/SellerDetail"))
const SupportTickets = React.lazy(() => import("../pages/SupportTickets"))
const ReviewModeration = React.lazy(() => import("../pages/ReviewModeration"))
const CouponManagement = React.lazy(() => import("../pages/CouponManagement"))
const ContentManager = React.lazy(() => import("../pages/ContentManager"))
const HeroCategoriesPerPage = React.lazy(() => import("../pages/HeroCategoriesPerPage"))
const NotificationComposer = React.lazy(() => import("../pages/NotificationComposer"))
const OfferSectionsManagement = React.lazy(() => import("../pages/OfferSectionsManagement"))
const ShopByStoreManagement = React.lazy(() => import("../pages/ShopByStoreManagement"))
const QuickZoneSetup = React.lazy(() => import("../pages/ZoneSetup"))
const QuickAddZone = React.lazy(() => import("../pages/AddZone"))
const QuickViewZone = React.lazy(() => import("../pages/ViewZone"))
const DudhwalaDashboard = React.lazy(() => import("../pages/dudhwala/DudhwalaDashboard"))
const MilkPlansManagement = React.lazy(() => import("../pages/dudhwala/MilkPlansManagement"))
const SubscriptionsManagement = React.lazy(() => import("../pages/dudhwala/SubscriptionsManagement"))
const DailyDeliveries = React.lazy(() => import("../pages/dudhwala/DailyDeliveries"))
const DudhwalaUsers = React.lazy(() => import("../pages/dudhwala/DudhwalaUsers"))
const PricingConfig = React.lazy(() => import("../pages/dudhwala/PricingConfig"))

function QuickCommerceAdminRoutesInner() {
  return (
    <AdminLayout>
      <Suspense fallback={<Loader />}>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="categories" element={<Navigate to="categories/header" replace />} />
          <Route path="categories/header" element={<HeaderCategories />} />
          <Route path="categories/level2" element={<Level2Categories />} />
          <Route path="categories/sub" element={<SubCategories />} />
          <Route path="categories/hierarchy" element={<CategoryHierarchy />} />
          <Route path="products" element={<ProductManagement />} />
          <Route path="dudhwala/dashboard" element={<DudhwalaDashboard />} />
          <Route path="dudhwala/plans" element={<MilkPlansManagement />} />
          <Route path="dudhwala/subscriptions" element={<SubscriptionsManagement />} />
          <Route path="dudhwala/deliveries" element={<DailyDeliveries />} />
          <Route path="dudhwala/users" element={<DudhwalaUsers />} />
          <Route path="dudhwala/config" element={<PricingConfig />} />
          <Route path="zone-setup" element={<QuickZoneSetup />} />
          <Route path="zone-setup/add" element={<QuickAddZone />} />
          <Route path="zone-setup/edit/:id" element={<QuickAddZone />} />
          <Route path="zone-setup/view/:id" element={<QuickViewZone />} />
          <Route path="seller-requests" element={<PendingSellers />} />
          <Route path="sellers/active" element={<ActiveSellers />} />
          <Route path="sellers/active/:id" element={<SellerDetail />} />
          <Route path="support-tickets" element={<SupportTickets />} />
          <Route path="moderation" element={<ReviewModeration />} />
          <Route path="experience-studio" element={<ContentManager />} />
          <Route path="hero-categories" element={<HeroCategoriesPerPage />} />
          <Route path="notifications" element={<NotificationComposer />} />
          <Route path="offer-sections" element={<OfferSectionsManagement />} />
          <Route path="shop-by-store" element={<ShopByStoreManagement />} />
          <Route path="coupons" element={<CouponManagement />} />
          <Route path="sellers/pending" element={<PendingSellers />} />
          <Route path="wallet" element={<AdminWallet />} />
          <Route path="withdrawals" element={<WithdrawalRequests />} />
          <Route path="seller-transactions" element={<SellerTransactions />} />
          <Route path="cash-collection" element={<CashCollection />} />
          <Route path="orders/:status" element={<OrdersList />} />
          <Route path="orders/view/:orderId" element={<OrderDetail />} />
          <Route path="*" element={<Navigate to="/admin/quick-commerce" replace />} />
        </Routes>
      </Suspense>
    </AdminLayout>
  )
}

export default function QuickCommerceAdminRoutes() {
  return (
    <AuthProvider>
      <SettingsProvider>
        <ToastProvider>
          <QuickCommerceAdminRoutesInner />
        </ToastProvider>
      </SettingsProvider>
    </AuthProvider>
  )
}
