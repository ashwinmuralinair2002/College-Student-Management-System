import type { ReactNode } from 'react';
import { FaGraduationCap, FaSignOutAlt } from 'react-icons/fa';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useAuth } from '../../context/AuthContext';

interface PortalLayoutProps {
  children: ReactNode;
}

export function PortalLayout({ children }: PortalLayoutProps) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    toast.info('Logged out successfully');
    navigate('/login', { replace: true });
  };

  const dashboardPath = user?.role === 'ADMIN' ? '/admin/dashboard' : '/student/dashboard';

  return (
    <div className="portal-page">
      <header className="portal-topbar">
        <div className="portal-topbar-inner">
          <Link
            to={dashboardPath}
            className="d-flex align-items-center gap-2 text-white text-decoration-none"
          >
            <span
              className="d-inline-flex align-items-center justify-content-center rounded"
              style={{
                width: '34px',
                height: '34px',
                backgroundColor: 'rgba(255, 255, 255, 0.14)',
              }}
            >
              <FaGraduationCap />
            </span>
            <span className="fw-semibold">College Student Management System</span>
          </Link>

          <div className="d-flex align-items-center gap-3">
            <span className="badge bg-light text-dark d-none d-sm-inline-block">
              {user?.role}
            </span>
            <button
              type="button"
              className="btn btn-outline-light btn-sm d-inline-flex align-items-center gap-2"
              onClick={handleLogout}
            >
              <FaSignOutAlt />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </header>

      <main className="portal-content">{children}</main>
    </div>
  );
}
