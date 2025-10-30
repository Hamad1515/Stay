import { BrowserRouter as Router, Routes, Route } from "react-router";
import { AuthProvider } from "@getmocha/users-service/react";
import HomePage from "@/react-app/pages/Home";
import PropertyDetailsPage from "@/react-app/pages/PropertyDetails";
import SearchPage from "@/react-app/pages/Search";
import LoginPage from "@/react-app/pages/Login";
import AuthCallbackPage from "@/react-app/pages/AuthCallback";
import ProfilePage from "@/react-app/pages/Profile";
import BookingsPage from "@/react-app/pages/Bookings";
import FavoritesPage from "@/react-app/pages/Favorites";
import NotificationsPage from "@/react-app/pages/Notifications";
import RoleSelectionPage from "@/react-app/pages/RoleSelection";
import OwnerDashboardPage from "@/react-app/pages/OwnerDashboard";
import SubscriptionPlansPage from "@/react-app/pages/SubscriptionPlans";
import GroupPaymentPage from "@/react-app/pages/GroupPayment";
import AddPropertyPage from "@/react-app/pages/AddProperty";

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/property/:id" element={<PropertyDetailsPage />} />
          <Route path="/search" element={<SearchPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/auth/callback" element={<AuthCallbackPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/bookings" element={<BookingsPage />} />
          <Route path="/favorites" element={<FavoritesPage />} />
          <Route path="/notifications" element={<NotificationsPage />} />
          <Route path="/role-selection" element={<RoleSelectionPage />} />
          <Route path="/owner/dashboard" element={<OwnerDashboardPage />} />
          <Route path="/owner/add-property" element={<AddPropertyPage />} />
          <Route path="/subscription-plans" element={<SubscriptionPlansPage />} />
          <Route path="/payment-group/:linkId" element={<GroupPaymentPage />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}
