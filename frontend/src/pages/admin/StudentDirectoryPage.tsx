import axios from 'axios';
import { useCallback, useEffect, useState } from 'react';
import {
  FaArrowLeft,
  FaBan,
  FaCheckCircle,
  FaEye,
  FaSearch,
  FaTrash,
} from 'react-icons/fa';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { PortalLayout } from '../../components/layout/PortalLayout';
import {
  StudentActionModals,
  type StudentModalAction,
} from '../../components/students/StudentActionModals';
import { branchService } from '../../services/branchService';
import { studentService } from '../../services/studentService';
import type { Branch } from '../../types/branch.types';
import type { StudentDetail } from '../../types/student.types';

const PAGE_SIZE = 10;

export function StudentDirectoryPage() {
  const [students, setStudents] = useState<StudentDetail[]>([]);
  const [branches, setBranches] = useState<Branch[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchInput, setSearchInput] = useState('');
  const [appliedSearch, setAppliedSearch] = useState('');
  const [branchFilter, setBranchFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState<'' | 'ACTIVE' | 'SUSPENDED'>('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [modalAction, setModalAction] = useState<StudentModalAction>(null);

  useEffect(() => {
    let mounted = true;
    const loadBranches = async () => {
      try {
        const data = await branchService.getAll();
        if (mounted) {
          setBranches(data);
        }
      } catch {
        // Non-blocking: directory still works without branch filter options
      }
    };
    void loadBranches();
    return () => {
      mounted = false;
    };
  }, []);

  const loadDirectory = useCallback(async () => {
    try {
      setIsLoading(true);
      const result = await studentService.getDirectory({
        page,
        limit: PAGE_SIZE,
        ...(appliedSearch ? { search: appliedSearch } : {}),
        ...(branchFilter ? { branchId: branchFilter } : {}),
        ...(statusFilter ? { accountStatus: statusFilter } : {}),
      });
      setStudents(result.students);
      setTotalPages(result.totalPages);
      setTotal(result.total);
    } catch (error) {
      if (axios.isAxiosError<{ message?: string }>(error)) {
        toast.error(error.response?.data?.message ?? 'Failed to load student directory');
      } else {
        toast.error('Failed to load student directory');
      }
    } finally {
      setIsLoading(false);
    }
  }, [page, appliedSearch, branchFilter, statusFilter]);

  useEffect(() => {
    void loadDirectory();
  }, [loadDirectory]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    setAppliedSearch(searchInput.trim());
  };

  const handleResetFilters = () => {
    setSearchInput('');
    setAppliedSearch('');
    setBranchFilter('');
    setStatusFilter('');
    setPage(1);
  };

  return (
    <PortalLayout>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <h1 className="h3 mb-1">Student Directory</h1>
          <p className="text-muted mb-0">
            Search, filter, and manage approved student accounts.
          </p>
        </div>
        <div className="d-flex align-items-center gap-2">
          {!isLoading && (
            <span className="badge text-bg-light border text-secondary px-3 py-2">
              Total Students: {total}
            </span>
          )}
          <Link
            to="/admin/dashboard"
            className="btn btn-outline-secondary d-inline-flex align-items-center gap-2"
          >
            <FaArrowLeft />
            <span>Back to Dashboard</span>
          </Link>
        </div>
      </div>

      <div className="cms-card mb-4">
        <div className="cms-card-body">
          <form onSubmit={handleSearchSubmit} className="row g-3 align-items-end">
            <div className="col-12 col-md-4">
              <label htmlFor="student-search" className="form-label fw-medium">
                Search
              </label>
              <div className="input-group">
                <input
                  id="student-search"
                  type="text"
                  className="form-control"
                  placeholder="Name, email, or roll number"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                />
                <button type="submit" className="btn btn-navy">
                  <FaSearch />
                </button>
              </div>
            </div>

            <div className="col-12 col-sm-6 col-md-3">
              <label htmlFor="branch-filter" className="form-label fw-medium">
                Branch
              </label>
              <select
                id="branch-filter"
                className="form-select"
                value={branchFilter}
                onChange={(e) => {
                  setBranchFilter(e.target.value);
                  setPage(1);
                }}
              >
                <option value="">All Branches</option>
                {branches.map((branch) => (
                  <option key={branch.id} value={branch.id}>
                    {branch.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="col-12 col-sm-6 col-md-3">
              <label htmlFor="status-filter" className="form-label fw-medium">
                Account Status
              </label>
              <select
                id="status-filter"
                className="form-select"
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value as '' | 'ACTIVE' | 'SUSPENDED');
                  setPage(1);
                }}
              >
                <option value="">All Statuses</option>
                <option value="ACTIVE">ACTIVE</option>
                <option value="SUSPENDED">SUSPENDED</option>
              </select>
            </div>

            <div className="col-12 col-md-2">
              <button
                type="button"
                className="btn btn-outline-secondary w-100"
                onClick={handleResetFilters}
              >
                Reset
              </button>
            </div>
          </form>
        </div>
      </div>

      <div className="cms-card">
        <div className="cms-card-header">
          <h2 className="h6 mb-0">Approved Students</h2>
        </div>

        {isLoading ? (
          <div className="cms-card-body text-center py-5">
            <div className="spinner-border text-primary" role="status">
              <span className="visually-hidden">Loading students...</span>
            </div>
            <div className="text-muted small mt-2">Loading students...</div>
          </div>
        ) : students.length === 0 ? (
          <div className="cms-card-body text-center py-5">
            <p className="text-muted mb-0">
              No students match the current search or filter criteria.
            </p>
          </div>
        ) : (
          <>
            <div className="table-responsive">
              <table className="table cms-table table-hover mb-0">
                <thead>
                  <tr>
                    <th>Roll No.</th>
                    <th>Student Name</th>
                    <th>Email</th>
                    <th>Phone</th>
                    <th>Branch</th>
                    <th>Status</th>
                    <th className="text-end">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {students.map((student) => (
                    <tr key={student.id}>
                      <td className="fw-semibold text-dark">
                        {student.rollNumber ?? '—'}
                      </td>
                      <td className="fw-medium text-dark">{student.fullName}</td>
                      <td>{student.email}</td>
                      <td>{student.phone}</td>
                      <td>{student.branchName}</td>
                      <td>
                        <span
                          className={`cms-badge ${
                            student.accountStatus === 'ACTIVE'
                              ? 'cms-badge-success'
                              : 'cms-badge-warning'
                          }`}
                        >
                          {student.accountStatus}
                        </span>
                      </td>
                      <td className="text-end">
                        <div className="d-inline-flex flex-wrap justify-content-end gap-2">
                          <Link
                            to={`/admin/students/${student.id}`}
                            className="btn btn-sm btn-outline-primary d-inline-flex align-items-center gap-1"
                          >
                            <FaEye />
                            <span>View</span>
                          </Link>
                          {student.accountStatus === 'ACTIVE' ? (
                            <button
                              type="button"
                              className="btn btn-sm btn-outline-warning d-inline-flex align-items-center gap-1"
                              onClick={() => setModalAction({ type: 'suspend', student })}
                            >
                              <FaBan />
                              <span>Suspend</span>
                            </button>
                          ) : (
                            <button
                              type="button"
                              className="btn btn-sm btn-outline-success d-inline-flex align-items-center gap-1"
                              onClick={() => setModalAction({ type: 'reactivate', student })}
                            >
                              <FaCheckCircle />
                              <span>Reactivate</span>
                            </button>
                          )}
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-danger d-inline-flex align-items-center gap-1"
                            onClick={() => setModalAction({ type: 'delete', student })}
                          >
                            <FaTrash />
                            <span>Delete</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {totalPages > 1 && (
              <div className="cms-card-body border-top d-flex justify-content-between align-items-center">
                <span className="small text-muted">
                  Page {page} of {totalPages}
                </span>
                <div className="btn-group btn-group-sm">
                  <button
                    type="button"
                    className="btn btn-outline-secondary"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => p - 1)}
                  >
                    Previous
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline-secondary"
                    disabled={page >= totalPages}
                    onClick={() => setPage((p) => p + 1)}
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      <StudentActionModals
        action={modalAction}
        onClose={() => setModalAction(null)}
        onSuccess={loadDirectory}
      />
    </PortalLayout>
  );
}
