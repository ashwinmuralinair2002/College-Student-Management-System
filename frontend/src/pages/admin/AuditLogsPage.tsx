import axios from 'axios';
import { useCallback, useEffect, useState } from 'react';
import { FaArrowLeft, FaExclamationTriangle, FaRedo } from 'react-icons/fa';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { AuditDetailsModal } from '../../components/audit/AuditDetailsModal';
import { Pagination } from '../../components/common/Pagination';
import { PortalLayout } from '../../components/layout/PortalLayout';
import { auditLogService } from '../../services/auditLogService';
import {
  AUDIT_ACTION_LABELS,
  type AuditAction,
  type AuditLog,
} from '../../types/auditLog.types';

const PAGE_SIZE = 5;
const ACTION_ENTRIES = Object.entries(AUDIT_ACTION_LABELS) as Array<[AuditAction, string]>;
const UNAVAILABLE_MESSAGE =
  'Unable to load audit logs. The audit logging service is temporarily unavailable. Please try again.';

export function AuditLogsPage() {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [performedBy, setPerformedBy] = useState<'' | 'STUDENT' | 'ADMIN'>('');
  const [action, setAction] = useState<'' | AuditAction>('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [selectedLogId, setSelectedLogId] = useState<string | null>(null);

  const hasActiveFilters = Boolean(performedBy || action || startDate || endDate);

  const loadLogs = useCallback(async () => {
    try {
      setIsLoading(true);
      setErrorMessage(null);
      const data = await auditLogService.getAll({
        page,
        limit: PAGE_SIZE,
        ...(performedBy ? { performedBy } : {}),
        ...(action ? { action } : {}),
        ...(startDate ? { startDate } : {}),
        ...(endDate ? { endDate } : {}),
      });
      setLogs(data.logs);
      setTotalPages(data.totalPages);
      setTotal(data.total);
    } catch (error) {
      const message =
        axios.isAxiosError<{ message?: string }>(error) && error.response?.status === 503
          ? UNAVAILABLE_MESSAGE
          : UNAVAILABLE_MESSAGE;
      setErrorMessage(message);
      setLogs([]);
      toast.error(message, { toastId: 'audit-logs-load-error' });
    } finally {
      setIsLoading(false);
    }
  }, [page, performedBy, action, startDate, endDate]);

  useEffect(() => {
    void loadLogs();
  }, [loadLogs]);

  const handleResetFilters = () => {
    setPerformedBy('');
    setAction('');
    setStartDate('');
    setEndDate('');
    setPage(1);
  };

  return (
    <PortalLayout>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <h1 className="h3 mb-1">Audit Logs</h1>
          <p className="text-muted mb-0">
            View historical student and branch activity across the portal.
          </p>
        </div>
        <div className="d-flex align-items-center gap-2">
          {!isLoading && (
            <span className="badge text-bg-light border text-secondary px-3 py-2">
              Total Records: {total}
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
          <div className="row g-3 align-items-end">
            <div className="col-12 col-sm-6 col-lg-3">
              <label htmlFor="filter-performed-by" className="form-label fw-medium">
                Performed By
              </label>
              <select
                id="filter-performed-by"
                className="form-select"
                value={performedBy}
                onChange={(e) => {
                  setPerformedBy(e.target.value as '' | 'STUDENT' | 'ADMIN');
                  setPage(1);
                }}
              >
                <option value="">All</option>
                <option value="STUDENT">Student</option>
                <option value="ADMIN">Admin</option>
              </select>
            </div>

            <div className="col-12 col-sm-6 col-lg-3">
              <label htmlFor="filter-action" className="form-label fw-medium">
                Activity
              </label>
              <select
                id="filter-action"
                className="form-select"
                value={action}
                onChange={(e) => {
                  setAction(e.target.value as '' | AuditAction);
                  setPage(1);
                }}
              >
                <option value="">All Activities</option>
                {ACTION_ENTRIES.map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </div>

            <div className="col-12 col-sm-6 col-lg-2">
              <label htmlFor="filter-start-date" className="form-label fw-medium">
                Start Date
              </label>
              <input
                id="filter-start-date"
                type="date"
                className="form-control"
                value={startDate}
                onChange={(e) => {
                  setStartDate(e.target.value);
                  setPage(1);
                }}
              />
            </div>

            <div className="col-12 col-sm-6 col-lg-2">
              <label htmlFor="filter-end-date" className="form-label fw-medium">
                End Date
              </label>
              <input
                id="filter-end-date"
                type="date"
                className="form-control"
                value={endDate}
                onChange={(e) => {
                  setEndDate(e.target.value);
                  setPage(1);
                }}
              />
            </div>

            <div className="col-12 col-lg-2">
              <button
                type="button"
                className="btn btn-outline-secondary w-100"
                disabled={!hasActiveFilters}
                onClick={handleResetFilters}
              >
                Reset Filters
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="cms-card">
        <div className="cms-card-header d-flex justify-content-between align-items-center">
          <h2 className="h6 mb-0">Activity History</h2>
          <span className="small text-muted">Click a row to view full details</span>
        </div>

        {isLoading ? (
          <div className="cms-card-body text-center py-5">
            <div className="spinner-border text-primary" role="status">
              <span className="visually-hidden">Loading audit logs...</span>
            </div>
            <div className="text-muted small mt-2">Loading audit logs...</div>
          </div>
        ) : errorMessage ? (
          <div className="cms-card-body text-center py-5">
            <FaExclamationTriangle className="text-warning fs-3 mb-2" />
            <p className="text-muted mb-3">{errorMessage}</p>
            <button
              type="button"
              className="btn btn-navy d-inline-flex align-items-center gap-2"
              onClick={() => void loadLogs()}
            >
              <FaRedo />
              <span>Retry</span>
            </button>
          </div>
        ) : logs.length === 0 ? (
          <div className="cms-card-body text-center py-5">
            <p className="text-muted mb-0">
              {hasActiveFilters
                ? 'No audit records match the selected filters.'
                : 'No audit records are available yet.'}
            </p>
          </div>
        ) : (
          <>
            <div className="table-responsive">
              <table className="table cms-table table-hover mb-0">
                <thead>
                  <tr>
                    <th>Activity</th>
                    <th>Performed By</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {logs.map((log) => (
                    <tr
                      key={log.id}
                      onClick={() => setSelectedLogId(log.id)}
                      style={{ cursor: 'pointer' }}
                    >
                      <td className="fw-medium text-dark">{log.description}</td>
                      <td>
                        <span
                          className={`cms-badge ${
                            log.performedBy.role === 'ADMIN'
                              ? 'cms-badge-secondary'
                              : 'cms-badge-success'
                          }`}
                        >
                          {log.performedBy.role === 'ADMIN' ? 'Admin' : 'Student'}
                        </span>
                      </td>
                      <td className="text-muted">
                        {new Date(log.createdAt).toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <Pagination
              currentPage={page}
              totalPages={totalPages}
              onPageChange={setPage}
            />
          </>
        )}
      </div>

      <AuditDetailsModal
        logId={selectedLogId}
        onClose={() => setSelectedLogId(null)}
      />
    </PortalLayout>
  );
}
