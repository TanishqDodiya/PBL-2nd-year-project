import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes, Navigate } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/contexts/AuthContext";
import Layout from "@/components/Layout";
import ProtectedRoute from "@/components/ProtectedRoute";
import LoginPage from "@/pages/LoginPage";
import FarmerRegisterPage from "@/pages/FarmerRegisterPage";
import FactoryRegisterPage from "@/pages/FactoryRegisterPage";
import FarmerDashboard from "@/pages/FarmerDashboard";
import FactoryDashboard from "@/pages/FactoryDashboard";
import AdminDashboard from "@/pages/AdminDashboard";
import HomePage from "@/pages/HomePage";
import { seedData } from "@/lib/seed";

seedData();

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register/farmer" element={<FarmerRegisterPage />} />
            <Route path="/register/factory" element={<FactoryRegisterPage />} />
            <Route path="/farmer/*" element={
              <ProtectedRoute role="farmer">
                <Layout>
                  <Routes>
                    <Route path="dashboard" element={<FarmerDashboard />} />
                    <Route path="listings" element={<FarmerDashboard />} />
                    <Route path="*" element={<Navigate to="dashboard" replace />} />
                  </Routes>
                </Layout>
              </ProtectedRoute>
            } />
            <Route path="/factory/*" element={
              <ProtectedRoute role="factory">
                <Layout>
                  <Routes>
                    <Route path="dashboard" element={<FactoryDashboard />} />
                    <Route path="browse" element={<FactoryDashboard />} />
                    <Route path="requirements" element={<FactoryDashboard />} />
                    <Route path="*" element={<Navigate to="dashboard" replace />} />
                  </Routes>
                </Layout>
              </ProtectedRoute>
            } />
            <Route path="/admin/*" element={
              <ProtectedRoute role="admin">
                <Layout>
                  <Routes>
                    <Route path="dashboard" element={<AdminDashboard />} />
                    <Route path="farmers" element={<AdminDashboard />} />
                    <Route path="factories" element={<AdminDashboard />} />
                    <Route path="listings" element={<AdminDashboard />} />
                    <Route path="negotiations" element={<AdminDashboard />} />
                    <Route path="requirements" element={<AdminDashboard />} />
                    <Route path="reports" element={<AdminDashboard />} />
                    <Route path="*" element={<Navigate to="dashboard" replace />} />
                  </Routes>
                </Layout>
              </ProtectedRoute>
            } />
            <Route path="/" element={<HomePage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
