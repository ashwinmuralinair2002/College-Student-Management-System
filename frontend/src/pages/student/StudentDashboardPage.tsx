import { FaSignOutAlt, FaUserGraduate } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { PortalLayout } from '../../components/layout/PortalLayout';
import { useAuth } from '../../context/AuthContext';

export function StudentDashboardPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    toast.info('Logged out successfully');
    navigate('/login', { replace: true });
  };

  return (
    <PortalLayout>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <h1 className="h3 mb-1">Welcome to Student Dashboard</h1>
          <p className="text-muted mb-0">
            View your account status and manage your academic profile.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-outline-danger d-inline-flex align-items-center gap-2"
          onClick={handleLogout}
        >
          <FaSignOutAlt />
          <span>Logout</span>
        </button>
      </div>

      <div className="row g-4">
        <div className="col-12 col-lg-6">
          <div className="cms-card h-100">
            <div className="cms-card-header d-flex align-items-center gap-2">
              <FaUserGraduate className="text-primary" />
              <h2 className="h6 mb-0">Student Account Information</h2>
            </div>
            <div className="cms-card-body">
              <dl className="row mb-0">
                <dt className="col-sm-5 text-muted fw-normal">Email</dt>
                <dd className="col-sm-7 fw-medium">{user?.email}</dd>

                <dt className="col-sm-5 text-muted fw-normal">Role</dt>
                <dd className="col-sm-7">
                  <span className="cms-badge cms-badge-secondary">{user?.role}</span>
                </dd>

                <dt className="col-sm-5 text-muted fw-normal">Account Status</dt>
                <dd className="col-sm-7">
                  <span className="cms-badge cms-badge-success">{user?.accountStatus}</span>
                </dd>

                {user?.registrationStatus && (
                  <>
                    <dt className="col-sm-5 text-muted fw-normal mb-0">Registration Status</dt>
                    <dd className="col-sm-7 mb-0">
                      <span className="cms-badge cms-badge-success">
                        {user.registrationStatus}
                      </span>
                    </dd>
                  </>
                )}
              </dl>
            </div>
          </div>
        </div>

        <div className="col-12 col-lg-6">
          <div className="cms-card h-100">
            <div className="cms-card-header">
              <h2 className="h6 mb-0">Upcoming Student Services</h2>
            </div>
            <div className="cms-card-body d-flex flex-column gap-3 small text-muted">
              <div className="p-3 rounded border bg-light">
                <div className="fw-semibold text-dark mb-1">Student Profile</div>
                View your assigned branch, roll number, and update your contact details.
              </div>
              <div className="p-3 rounded border bg-light">
                <div className="fw-semibold text-dark mb-1">Branch Transfer Requests</div>
                Submit and track requests to transfer to another academic branch.
              </div>
            </div>
          </div>
        </div>
      </div>
    </PortalLayout>
  );
}
