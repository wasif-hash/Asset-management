import { createBrowserRouter, Navigate } from 'react-router-dom';
import { ProtectedRoute } from '@/components/shared/ProtectedRoute';
import { AppShell } from '@/components/layout/AppShell';
import { LoginPage } from '@/features/auth/pages/LoginPage';
import { ForgotPasswordPage } from '@/features/auth/pages/ForgotPasswordPage';
import { ResetPasswordPage } from '@/features/auth/pages/ResetPasswordPage';
import { ProfilePage } from '@/features/auth/pages/ProfilePage';
import { DashboardPage } from '@/features/dashboard/pages/DashboardPage';
import { TeamsPage } from '@/features/teams/pages/TeamsPage';
import { VendorsPage } from '@/features/vendors/pages/VendorsPage';
import { CategoriesPage } from '@/features/categories/pages/CategoriesPage';
import { AssetsPage } from '@/features/assets/pages/AssetsPage';
import { AssetDetailPage } from '@/features/assets/pages/AssetDetailPage';
import { UsersPage } from '@/features/users/pages/UsersPage';
import { EmployeesPage } from '@/features/employees/pages/EmployeesPage';
import { RequestsPage } from '@/features/requests/pages/RequestsPage';
import { AssignmentsPage } from '@/features/assignments/pages/AssignmentsPage';
import { TransfersPage } from '@/features/transfers/pages/TransfersPage';
import { MaintenancePage } from '@/features/maintenance/pages/MaintenancePage';

export const router = createBrowserRouter([
  { path: '/login', element: <LoginPage /> },
  { path: '/forgot-password', element: <ForgotPasswordPage /> },
  { path: '/reset-password', element: <ResetPasswordPage /> },
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <AppShell />,
        children: [
          { path: '/dashboard', element: <DashboardPage /> },
          { path: '/teams', element: <TeamsPage /> },
          { path: '/vendors', element: <VendorsPage /> },
          { path: '/categories', element: <CategoriesPage /> },
          { path: '/assets', element: <AssetsPage /> },
          { path: '/assets/:id', element: <AssetDetailPage /> },
          { path: '/employees', element: <EmployeesPage /> },
          { path: '/asset-requests', element: <RequestsPage /> },
          { path: '/asset-assignments', element: <AssignmentsPage /> },
          { path: '/asset-transfers', element: <TransfersPage /> },
          { path: '/maintenance-records', element: <MaintenancePage /> },
          { path: '/users', element: <UsersPage /> },
          { path: '/profile', element: <ProfilePage /> },
        ],
      },
    ],
  },
  { path: '/', element: <Navigate to="/dashboard" replace /> },
  { path: '*', element: <Navigate to="/dashboard" replace /> },
]);
