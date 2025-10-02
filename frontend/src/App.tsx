import { Toaster } from './components/ui/sonner';
import { TooltipProvider } from './components/ui/tooltip';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';

import Navbar from '@/components/common/Navbar';
import Footer from '@/components/common/Footer';

// Auth Pages
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';

// Public Pages
import Home from './pages/Home';
import VehicleCatalog from './pages/VehicleCatalog';

// Development/Testing Pages
import IntegrationTest from '@/pages/IntegrationTest';

// Dashboards
import CustomerDashboard from './pages/customer/CustomerDashboard';
import AdminDashboard from './pages/admin/AdminDashboard';

// Customer Pages
import VehicleDetails from './pages/VehicleDetails';
import MyBookings from './pages/customer/MyBookings';
import MyComplaints from './pages/customer/MyComplaints';
import FileComplaint from './pages/customer/FileComplaint';
import CreateBooking from './pages/customer/CreateBooking';

// Admin Pages
import ManageVehicles from './pages/admin/ManageVehicles';
import AddVehicle from './pages/admin/AddVehicle';
import EditVehicle from './pages/admin/EditVehicle';
import ManageComplaints from './pages/admin/ManageComplaints';
import ManageRefunds from './pages/admin/ManageRefunds';
import ManageBookings from './pages/admin/ManageBookings';

import NotFound from './pages/NotFound';

// Auth Components
import ProtectedRoute from './components/auth/ProtectedRoute';

// Layout wrapper
const Layout = ({ children }: { children: React.ReactNode }) => {
  const location = useLocation();
  // Paths where navbar and footer should be hidden
  const hideLayout = ["/auth/login", "/auth/register"];
  const shouldHide = hideLayout.includes(location.pathname);
  return (
    <div className="min-h-screen flex flex-col">
      {!shouldHide && <Navbar />}
      <main className="flex-1">{children}</main>
      {!shouldHide && <Footer />}
    </div>
  );
};

const App = () => (
  <AuthProvider>
    <TooltipProvider>
      <Toaster />
      <BrowserRouter>
        <Layout>
          <Routes>
            {/* Auth */}
            <Route path="/auth/login" element={<Login />} />
            <Route path="/auth/register" element={<Register />} />

            {/* Public */}
            <Route path="/" element={<Home />} />
            <Route path="/vehicles" element={<VehicleCatalog />} />
            <Route path="/vehicles/:id" element={<VehicleDetails />} />

            {/* Customer Routes */}
            <Route path="/bookings" element={
              <ProtectedRoute allowedRoles={['customer', 'admin']}>
                <MyBookings />
              </ProtectedRoute>
            } />
            <Route path="/bookings/new" element={
              <ProtectedRoute allowedRoles={['customer', 'admin']}>
                <CreateBooking />
              </ProtectedRoute>
            } />
            <Route path="/customer/dashboard" element={
              <ProtectedRoute allowedRoles={['customer', 'admin']}>
                <CustomerDashboard />
              </ProtectedRoute>
            } />
            <Route path="/customer/complaints" element={
              <ProtectedRoute allowedRoles={['customer', 'admin']}>
                <MyComplaints />
              </ProtectedRoute>
            } />
            <Route path="/customer/file-complaint" element={
              <ProtectedRoute allowedRoles={['customer', 'admin']}>
                <FileComplaint />
              </ProtectedRoute>
            } />
            <Route path="/complaints" element={
              <ProtectedRoute allowedRoles={['customer', 'admin']}>
                <MyComplaints />
              </ProtectedRoute>
            } />
            <Route path="/complaints/new" element={
              <ProtectedRoute allowedRoles={['customer', 'admin']}>
                <FileComplaint />
              </ProtectedRoute>
            } />

            {/* Admin Routes */}
            <Route path="/admin/vehicles" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <ManageVehicles />
              </ProtectedRoute>
            } />
            <Route path="/admin/vehicles/new" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AddVehicle />
              </ProtectedRoute>
            } />
            <Route path="/admin/vehicles/edit/:id" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <EditVehicle />
              </ProtectedRoute>
            } />
            <Route path="/admin/dashboard" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminDashboard />
              </ProtectedRoute>
            } />
            <Route path="/admin/bookings" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <ManageBookings />
              </ProtectedRoute>
            } />
            <Route path="/admin/refunds" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <ManageRefunds />
              </ProtectedRoute>
            } />
            <Route path="/admin/complaints" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <ManageComplaints />
              </ProtectedRoute>
            } />

            {/* Development/Testing */}
            <Route path="/integration-test" element={<IntegrationTest />} />

            {/* 404 */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Layout>
      </BrowserRouter>
    </TooltipProvider>
  </AuthProvider>
);

export default App;