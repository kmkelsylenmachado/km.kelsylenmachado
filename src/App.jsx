import { Toaster } from "@/components/ui/toaster"
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import { BrowserRouter as Router, Route, Routes, Navigate } from 'react-router-dom';
import PageNotFound from './lib/PageNotFound';
import { AuthProvider, useAuth } from '@/lib/AuthContext';
import UserNotRegisteredError from '@/components/UserNotRegisteredError';
import ProtectedRoute from '@/components/ProtectedRoute';

// Public pages
import Layout from './components/Layout';
import Home from './pages/Home';
import Portfolio from './pages/Portfolio';
import Disponiveis from './pages/Disponiveis';
import Loja from './pages/Loja';
import Cuidados from './pages/Cuidados';
import Depoimentos from './pages/Depoimentos';
import Pagina from './pages/Pagina';
import Contatos from './pages/Contatos';

// Auth pages
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';

// Admin pages
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminSettings from './pages/admin/AdminSettings';
import AdminPortfolio from './pages/admin/AdminPortfolio';
import AdminDisponiveis from './pages/admin/AdminDisponiveis';
import AdminLoja from './pages/admin/AdminLoja';
import AdminCuidados from './pages/admin/AdminCuidados';

import AdminDepoimentos from './pages/admin/AdminDepoimentos';
import AdminPaginas from './pages/admin/AdminPaginas';
import AdminPaginaEditor from './pages/admin/AdminPaginaEditor';
import AdminContatos from './pages/admin/AdminContatos';

const AuthenticatedApp = () => {
  const { isLoadingPublicSettings } = useAuth();

  if (isLoadingPublicSettings) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-background">
        <div className="w-8 h-8 border-4 border-muted border-t-primary rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <Routes>
      {/* Auth routes */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />

      {/* Public routes with layout */}
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/portfolio" element={<Portfolio />} />
        <Route path="/disponiveis" element={<Disponiveis />} />
        <Route path="/loja" element={<Loja />} />
        <Route path="/cuidados" element={<Cuidados />} />
        <Route path="/depoimentos" element={<Depoimentos />} />
        <Route path="/pagina/:slug" element={<Pagina />} />
        <Route path="/contatos" element={<Contatos />} />
        <Route path="/links" element={<Navigate to="/contatos" replace />} />
      </Route>

      {/* Admin routes - protected */}
      <Route element={<ProtectedRoute unauthenticatedElement={<Navigate to="/login" replace />} />}>
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/admin/configuracoes" element={<AdminSettings />} />
        <Route path="/admin/portfolio" element={<AdminPortfolio />} />
        <Route path="/admin/disponiveis" element={<AdminDisponiveis />} />
        <Route path="/admin/loja" element={<AdminLoja />} />
        <Route path="/admin/cuidados" element={<AdminCuidados />} />

        <Route path="/admin/depoimentos" element={<AdminDepoimentos />} />
        <Route path="/admin/paginas" element={<AdminPaginas />} />
        <Route path="/admin/paginas/nova" element={<AdminPaginaEditor />} />
        <Route path="/admin/paginas/:id" element={<AdminPaginaEditor />} />
        <Route path="/admin/contatos" element={<AdminContatos />} />
        <Route path="/admin/links" element={<Navigate to="/admin/contatos" replace />} />
      </Route>

      <Route path="*" element={<PageNotFound />} />
    </Routes>
  );
};

function App() {
  return (
    <AuthProvider>
      <QueryClientProvider client={queryClientInstance}>
        <Router>
          <AuthenticatedApp />
        </Router>
        <Toaster />
      </QueryClientProvider>
    </AuthProvider>
  )
}

export default App