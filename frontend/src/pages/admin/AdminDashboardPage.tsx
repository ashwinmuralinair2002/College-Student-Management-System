import {
  FaArrowRight,
  FaBuilding,
  FaClipboardList,
  FaUserPlus,
  FaUsers,
} from 'react-icons/fa';
import { Link } from 'react-router-dom';
import { PortalLayout } from '../../components/layout/PortalLayout';
import { useAuth } from '../../context/AuthContext';

export function AdminDashboardPage() {
  const { user } = useAuth();

  return (
    <PortalLayout>
      <div className="mb-4 pb-3 border-bottom">
        <h1 className="h3 mb-1">Welcome to Admin Dashboard</h1>
        <p className="text-muted small mb-0">
          Signed in as <span className="fw-medium text-dark">{user?.email}</span>
        </p>
      </div>

      <div className="row g-4">
        <div className="col-12 col-md-6 col-lg-6">
          <div className="cms-card cms-nav-card h-100 d-flex flex-column">
            <div className="cms-card-body d-flex flex-column flex-grow-1 p-4">
              <div className="cms-icon-box mb-3">
                <FaBuilding />
              </div>
              <h2 className="h5 mb-2">Branch Management</h2>
              <p className="text-muted small mb-4 flex-grow-1">
                Create academic branches, rename departments, toggle active status, and view
                enrolled student counts.
              </p>
              <Link
                to="/admin/branches"
                className="btn btn-navy d-inline-flex align-items-center justify-content-center gap-2"
              >
                <span>Manage Branches</span>
                <FaArrowRight />
              </Link>
            </div>
          </div>
        </div>

        <div className="col-12 col-md-6 col-lg-6">
          <div className="cms-card cms-nav-card h-100 d-flex flex-column">
            <div className="cms-card-body d-flex flex-column flex-grow-1 p-4">
              <div className="cms-icon-box mb-3">
                <FaUsers />
              </div>
              <h2 className="h5 mb-2">Student Directory</h2>
              <p className="text-muted small mb-4 flex-grow-1">
                Search approved students, filter by branch or status, edit profiles, and manage
                suspensions.
              </p>
              <Link
                to="/admin/students"
                className="btn btn-navy d-inline-flex align-items-center justify-content-center gap-2"
              >
                <span>Open Directory</span>
                <FaArrowRight />
              </Link>
            </div>
          </div>
        </div>

        <div className="col-12 col-md-6 col-lg-6">
          <div className="cms-card cms-nav-card h-100 d-flex flex-column">
            <div className="cms-card-body d-flex flex-column flex-grow-1 p-4">
              <div className="cms-icon-box mb-3">
                <FaUserPlus />
              </div>
              <h2 className="h5 mb-2">Student Registrations</h2>
              <p className="text-muted small mb-4 flex-grow-1">
                Review pending student sign-ups, approve eligible applicants with roll numbers, or
                reject requests.
              </p>
              <Link
                to="/admin/students/pending"
                className="btn btn-navy d-inline-flex align-items-center justify-content-center gap-2"
              >
                <span>Review Requests</span>
                <FaArrowRight />
              </Link>
            </div>
          </div>
        </div>

        <div className="col-12 col-md-6 col-lg-6">
          <div className="cms-card cms-nav-card h-100 d-flex flex-column">
            <div className="cms-card-body d-flex flex-column flex-grow-1 p-4">
              <div className="cms-icon-box mb-3">
                <FaClipboardList />
              </div>
              <h2 className="h5 mb-2">Audit Logs</h2>
              <p className="text-muted small mb-4 flex-grow-1">
                Inspect historical student and branch activity records, filter by actor or event,
                and review field changes.
              </p>
              <Link
                to="/admin/audit-logs"
                className="btn btn-navy d-inline-flex align-items-center justify-content-center gap-2"
              >
                <span>View Audit Logs</span>
                <FaArrowRight />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </PortalLayout>
  );
}
