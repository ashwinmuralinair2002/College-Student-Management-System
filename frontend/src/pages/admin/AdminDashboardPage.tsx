import { FaArrowRight, FaBuilding, FaSignOutAlt, FaUserPlus, FaUserShield } from 'react-icons/fa';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { PortalLayout } from '../../components/layout/PortalLayout';
import { useAuth } from '../../context/AuthContext';

export function AdminDashboardPage() {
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
          <h1 className="h3 mb-1">Welcome to Admin Dashboard</h1>
          <p className="text-muted mb-0">
            Manage academic departments, student records, and administrative workflows.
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
        <div className="col-12 col-lg-4">
          <div className="cms-card h-100">
            <div className="cms-card-header d-flex align-items-center gap-2">
              <FaUserShield className="text-primary" />
              <h2 className="h6 mb-0">Administrator Information</h2>
            </div>
            <div className="cms-card-body">
              <dl className="row mb-0">
                <dt className="col-sm-4 text-muted fw-normal">Email</dt>
                <dd className="col-sm-8 fw-medium">{user?.email}</dd>

                <dt className="col-sm-4 text-muted fw-normal">Role</dt>
                <dd className="col-sm-8">
                  <span className="cms-badge cms-badge-secondary">{user?.role}</span>
                </dd>

                <dt className="col-sm-4 text-muted fw-normal mb-0">Account Status</dt>
                <dd className="col-sm-8 mb-0">
                  <span className="cms-badge cms-badge-success">{user?.accountStatus}</span>
                </dd>
              </dl>
            </div>
          </div>
        </div>

        <div className="col-12 col-lg-4">
          <div className="cms-card h-100 d-flex flex-column">
            <div className="cms-card-header d-flex align-items-center gap-2">
              <FaBuilding className="text-primary" />
              <h2 className="h6 mb-0">Branch Management</h2>
            </div>
            <div className="cms-card-body d-flex flex-column justify-content-between flex-grow-1">
              <p className="text-muted mb-4">
                Create academic branches, update branch names, activate or deactivate
                departments, and safely remove unused branches.
              </p>
              <div>
                <Link
                  to="/admin/branches"
                  className="btn btn-navy d-inline-flex align-items-center gap-2"
                >
                  <span>Open Branch Management</span>
                  <FaArrowRight />
                </Link>
              </div>
            </div>
          </div>
        </div>

        <div className="col-12 col-lg-4">
          <div className="cms-card h-100 d-flex flex-column">
            <div className="cms-card-header d-flex align-items-center gap-2">
              <FaUserPlus className="text-primary" />
              <h2 className="h6 mb-0">Student Registrations</h2>
            </div>
            <div className="cms-card-body d-flex flex-column justify-content-between flex-grow-1">
              <p className="text-muted mb-4">
                Review pending student registration requests, approve eligible students with
                automatic roll number allocation, or reject invalid requests.
              </p>
              <div>
                <Link
                  to="/admin/students/pending"
                  className="btn btn-navy d-inline-flex align-items-center gap-2"
                >
                  <span>Review Registrations</span>
                  <FaArrowRight />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="cms-card mt-4">
        <div className="cms-card-header">
          <h2 className="h6 mb-0">Upcoming Administrative Modules</h2>
        </div>
        <div className="cms-card-body">
          <div className="row g-3 text-muted small">
            <div className="col-md-4">
              <div className="p-3 rounded border bg-light h-100">
                <div className="fw-semibold text-dark mb-1">Student Approvals</div>
                Pending student registration reviews and atomic roll number allocation.
              </div>
            </div>
            <div className="col-md-4">
              <div className="p-3 rounded border bg-light h-100">
                <div className="fw-semibold text-dark mb-1">Student Directory</div>
                Branch-wise student listings, profile editing, and suspension controls.
              </div>
            </div>
            <div className="col-md-4">
              <div className="p-3 rounded border bg-light h-100">
                <div className="fw-semibold text-dark mb-1">Branch Transfers</div>
                Review and approve student branch transfer requests.
              </div>
            </div>
          </div>
        </div>
      </div>
    </PortalLayout>
  );
}
