import axios from 'axios';
import { useCallback, useEffect, useState } from 'react';
import {
  FaArrowLeft,
  FaCheck,
  FaExclamationTriangle,
  FaTimes,
} from 'react-icons/fa';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { Pagination } from '../../components/common/Pagination';
import { PortalLayout } from '../../components/layout/PortalLayout';
import { studentService } from '../../services/studentService';
import type { PendingStudent } from '../../types/student.types';

interface ConfirmActionState {
  type: 'approve' | 'reject';
  student: PendingStudent;
}

const PAGE_SIZE = 5;

export function PendingRegistrationsPage() {
  const [students, setStudents] = useState<PendingStudent[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [confirmAction, setConfirmAction] = useState<ConfirmActionState | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const loadPendingStudents = useCallback(async () => {
    try {
      setIsLoading(true);
      const data = await studentService.getPending();
      setStudents(data);
    } catch {
      toast.error('Failed to load pending student registrations');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadPendingStudents();
  }, [loadPendingStudents]);

  const totalPages = Math.max(1, Math.ceil(students.length / PAGE_SIZE));

  useEffect(() => {
    if (page > totalPages) {
      setPage(totalPages);
    }
  }, [page, totalPages]);

  const paginatedStudents = students.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const handleConfirm = async () => {
    if (!confirmAction) return;

    setIsSubmitting(true);
    try {
      if (confirmAction.type === 'approve') {
        const result = await studentService.approve(confirmAction.student.id);
        toast.success(
          `${result.fullName} approved! Assigned Roll Number: ${result.rollNumber} (${result.branchName})`,
        );
      } else {
        await studentService.reject(confirmAction.student.id);
        toast.info(`Registration for ${confirmAction.student.fullName} rejected.`);
      }
      setConfirmAction(null);
      await loadPendingStudents();
    } catch (error) {
      if (axios.isAxiosError<{ message?: string }>(error)) {
        toast.error(error.response?.data?.message ?? 'Action failed');
      } else {
        toast.error('Action failed');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <PortalLayout>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <h1 className="h3 mb-1">Student Registrations</h1>
          <p className="text-muted mb-0">
            Review pending student registrations and assign roll numbers upon approval.
          </p>
        </div>
        <div className="d-flex align-items-center gap-2">
          {!isLoading && (
            <span className="badge text-bg-light border text-secondary px-3 py-2">
              Pending: {students.length}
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

      <div className="cms-card">
        <div className="cms-card-header">
          <h2 className="h6 mb-0">Pending Registration Requests</h2>
        </div>

        {isLoading ? (
          <div className="cms-card-body text-center py-5">
            <div className="spinner-border text-primary" role="status">
              <span className="visually-hidden">Loading pending registrations...</span>
            </div>
            <div className="text-muted small mt-2">Loading pending registrations...</div>
          </div>
        ) : students.length === 0 ? (
          <div className="cms-card-body text-center py-5">
            <p className="text-muted mb-0">
              There are no pending student registrations to review right now.
            </p>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table cms-table table-hover mb-0">
              <thead>
                <tr>
                  <th>Full Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Requested Branch</th>
                  <th>Registered On</th>
                  <th>Status</th>
                  <th className="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginatedStudents.map((student) => (
                  <tr key={student.id}>
                    <td className="fw-medium text-dark">{student.fullName}</td>
                    <td>{student.email}</td>
                    <td>{student.phone}</td>
                    <td>{student.branchName}</td>
                    <td>{new Date(student.createdAt).toLocaleDateString()}</td>
                    <td>
                      <span className="cms-badge cms-badge-warning">
                        {student.registrationStatus}
                      </span>
                    </td>
                    <td className="text-end">
                      <div className="d-inline-flex gap-2">
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-success d-inline-flex align-items-center gap-1"
                          onClick={() => setConfirmAction({ type: 'approve', student })}
                        >
                          <FaCheck />
                          <span>Approve</span>
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-danger d-inline-flex align-items-center gap-1"
                          onClick={() => setConfirmAction({ type: 'reject', student })}
                        >
                          <FaTimes />
                          <span>Reject</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {!isLoading && students.length > 0 && (
          <Pagination
            currentPage={page}
            totalPages={totalPages}
            onPageChange={setPage}
          />
        )}
      </div>

      {confirmAction && (
        <div
          className="modal fade show d-block"
          tabIndex={-1}
          role="dialog"
          aria-modal="true"
          style={{ backgroundColor: 'rgba(15, 23, 42, 0.5)' }}
        >
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title d-flex align-items-center gap-2">
                  <FaExclamationTriangle
                    className={
                      confirmAction.type === 'approve' ? 'text-success' : 'text-danger'
                    }
                  />
                  <span>
                    {confirmAction.type === 'approve'
                      ? 'Confirm Student Approval'
                      : 'Confirm Student Rejection'}
                  </span>
                </h5>
                <button
                  type="button"
                  className="btn-close"
                  aria-label="Close"
                  disabled={isSubmitting}
                  onClick={() => setConfirmAction(null)}
                />
              </div>
              <div className="modal-body">
                {confirmAction.type === 'approve' ? (
                  <p className="mb-0">
                    Approve registration for <strong>{confirmAction.student.fullName}</strong> in{' '}
                    <strong>{confirmAction.student.branchName}</strong>? A unique roll number will
                    be assigned automatically.
                  </p>
                ) : (
                  <p className="mb-0">
                    Reject registration for <strong>{confirmAction.student.fullName}</strong>? Their
                    email address (<strong>{confirmAction.student.email}</strong>) will remain
                    reserved and they will not be able to log in.
                  </p>
                )}
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  disabled={isSubmitting}
                  onClick={() => setConfirmAction(null)}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className={`btn ${
                    confirmAction.type === 'approve' ? 'btn-success' : 'btn-danger'
                  }`}
                  disabled={isSubmitting}
                  onClick={handleConfirm}
                >
                  {isSubmitting
                    ? 'Processing...'
                    : confirmAction.type === 'approve'
                      ? 'Confirm Approve'
                      : 'Confirm Reject'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </PortalLayout>
  );
}
