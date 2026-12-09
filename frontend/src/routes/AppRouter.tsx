import { Navigate, Route, Routes } from 'react-router-dom';
import { AdminDashboardPage } from '../pages/admin/AdminDashboardPage';
import { AuditLogsPage } from '../pages/admin/AuditLogsPage';
import { BranchesPage } from '../pages/admin/BranchesPage';
import { PendingRegistrationsPage } from '../pages/admin/PendingRegistrationsPage';
import { StudentDetailsPage } from '../pages/admin/StudentDetailsPage';
import { StudentDirectoryPage } from '../pages/admin/StudentDirectoryPage';
import { LoginPage } from '../pages/auth/LoginPage';
import { RegisterPage } from '../pages/auth/RegisterPage';
import { StudentDashboardPage } from '../pages/student/StudentDashboardPage';
import { ProtectedRoute } from './ProtectedRoute';
import { RoleRoute } from './RoleRoute';

export function AppRouter() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<RoleRoute allowedRoles={['ADMIN']} />}>
          <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
          <Route path="/admin/branches" element={<BranchesPage />} />
          <Route path="/admin/students/pending" element={<PendingRegistrationsPage />} />
          <Route path="/admin/students" element={<StudentDirectoryPage />} />
          <Route path="/admin/students/:id" element={<StudentDetailsPage />} />
          <Route path="/admin/audit-logs" element={<AuditLogsPage />} />
        </Route>

        <Route element={<RoleRoute allowedRoles={['STUDENT']} />}>
          <Route path="/student/dashboard" element={<StudentDashboardPage />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}
