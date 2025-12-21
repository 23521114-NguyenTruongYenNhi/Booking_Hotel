import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './store/authStore';
import HomePage from './pages/HomePage';
import RoomDetailPage from './pages/RoomDetailPage';
import BookingPage from './pages/BookingPage';
import BookingLookupPage from './pages/BookingLookupPage';
import PaymentPage from './pages/PaymentPage';
import LoginPage from './pages/LoginPage';
import StaffDashboard from './pages/StaffDashboard';
import ReservationsPage from './pages/ReservationsPage';
import RoomsManagementPage from './pages/RoomsManagementPage';
import ServicesPage from './pages/ServiceConsole';
import WorkSchedulePage from './pages/WorkSchedulePage'; // Import mới
import ManagerDashboard from './pages/ManagerDashboard';
import StaffManagementPage from './pages/StaffManagementPage';
import ReportsPage from './pages/ReportsPage';
import PricingPage from './pages/PricingPage';
import PromotionsPage from './pages/PromotionsPage';
import MaintenancePage from './pages/MaintenancePage';
import WorkSchedulePage from './pages/WorkSchedulePage';

const ProtectedRoute: React.FC<{ children: React.ReactNode; requiredRole?: 'staff' | 'manager' }> = ({ children, requiredRole }) => {
    const { isAuthenticated, user } = useAuthStore();
    if (!isAuthenticated) return <Navigate to="/login" replace />;
    if (requiredRole && user?.role !== requiredRole && user?.role !== 'manager') return <Navigate to="/staff" replace />;
    return <>{children}</>;
};

function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/rooms/:id" element={<RoomDetailPage />} />
                <Route path="/booking" element={<BookingPage />} />
                <Route path="/payment" element={<PaymentPage />} />
                <Route path="/booking-lookup" element={<BookingLookupPage />} />
                <Route path="/login" element={<LoginPage />} />

                {/* Staff Routes */}
                <Route path="/staff" element={<ProtectedRoute requiredRole="staff"><StaffDashboard /></ProtectedRoute>} />
                <Route path="/staff/reservations" element={<ProtectedRoute requiredRole="staff"><ReservationsPage /></ProtectedRoute>} />
                <Route path="/staff/rooms" element={<ProtectedRoute requiredRole="staff"><RoomsManagementPage /></ProtectedRoute>} />
                <Route path="/staff/services" element={<ProtectedRoute requiredRole="staff"><ServicesPage /></ProtectedRoute>} />
                <Route path="/staff/schedule" element={<ProtectedRoute requiredRole="staff"><WorkSchedulePage /></ProtectedRoute>} /> {/* Route mới */}

                {/* Manager Routes */}
                <Route path="/manager" element={<ProtectedRoute requiredRole="manager"><ManagerDashboard /></ProtectedRoute>} />
                <Route path="/manager/staff" element={<ProtectedRoute requiredRole="manager"><StaffManagementPage /></ProtectedRoute>} />
                <Route path="/manager/reports" element={<ProtectedRoute requiredRole="manager"><ReportsPage /></ProtectedRoute>} />
                <Route path="/manager/pricing" element={<ProtectedRoute requiredRole="manager"><PricingPage /></ProtectedRoute>} />
                <Route path="/manager/promotions" element={<ProtectedRoute requiredRole="manager"><PromotionsPage /></ProtectedRoute>} />
                <Route path="/staff/maintenance" element={<MaintenancePage />} />
                <Route path="/manager/schedule" element={<WorkSchedulePage />} />
                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
        </BrowserRouter>
    );
}
export default App;