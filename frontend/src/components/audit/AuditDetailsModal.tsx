import axios from 'axios';
import { useEffect, useState } from 'react';
import { FaClipboardList } from 'react-icons/fa';
import { toast } from 'react-toastify';
import { auditLogService } from '../../services/auditLogService';
import type { AuditLog } from '../../types/auditLog.types';

interface AuditDetailsModalProps {
  logId: string | null;
  onClose: () => void;
}

const FIELD_LABELS: Record<string, string> = {
  name: 'Name',
  email: 'Email',
  phone: 'Phone Number',
  registrationStatus: 'Registration Status',
  accountStatus: 'Account Status',
  rollNumber: 'Roll Number',
  isActive: 'Active Status',
};

const METADATA_LABELS: Record<string, string> = {
  suspensionReason: 'Suspension Reason',
  branchName: 'Branch',
  registrationStatus: 'Initial Registration Status',
  deletedAt: 'Deleted At',
};

function formatDisplayValue(value: unknown): string {
  if (value === null || value === undefined) {
    return '—';
  }
  if (typeof value === 'boolean') {
    return value ? 'Active' : 'Inactive';
  }
  return String(value);
}

export function AuditDetailsModal({ logId, onClose }: AuditDetailsModalProps) {
  const [log, setLog] = useState<AuditLog | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!logId) {
      setLog(null);
      return;
    }

    let mounted = true;
    const loadDetail = async () => {
      try {
        setIsLoading(true);
        const data = await auditLogService.getById(logId);
        if (mounted) {
          setLog(data);
        }
      } catch (error) {
        if (mounted) {
          if (axios.isAxiosError<{ message?: string }>(error)) {
            toast.error(error.response?.data?.message ?? 'Failed to load audit details');
          } else {
            toast.error('Failed to load audit details');
          }
          onClose();
        }
      } finally {
        if (mounted) {
          setIsLoading(false);
        }
      }
    };

    void loadDetail();
    return () => {
      mounted = false;
    };
  }, [logId, onClose]);

  if (!logId) {
    return null;
  }

  const changeEntries = log ? Object.entries(log.changes ?? {}) : [];
  const metadataEntries = log ? Object.entries(log.metadata ?? {}) : [];

  return (
    <div
      className="modal fade show d-block"
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      style={{ backgroundColor: 'rgba(15, 23, 42, 0.5)' }}
    >
      <div className="modal-dialog modal-dialog-centered modal-lg">
        <div className="modal-content">
          <div className="modal-header">
            <h5 className="modal-title d-flex align-items-center gap-2">
              <FaClipboardList className="text-primary" />
              <span>Audit Event Details</span>
            </h5>
            <button
              type="button"
              className="btn-close"
              aria-label="Close"
              onClick={onClose}
            />
          </div>

          <div className="modal-body">
            {isLoading || !log ? (
              <div className="text-center py-5">
                <div className="spinner-border text-primary" role="status">
                  <span className="visually-hidden">Loading details...</span>
                </div>
                <div className="text-muted small mt-2">Loading event details...</div>
              </div>
            ) : (
              <>
                <dl className="row mb-3">
                  <dt className="col-sm-4 text-muted fw-normal">Activity</dt>
                  <dd className="col-sm-8 fw-semibold text-dark">{log.description}</dd>

                  <dt className="col-sm-4 text-muted fw-normal">Performed By</dt>
                  <dd className="col-sm-8">
                    <span
                      className={`cms-badge ${
                        log.performedBy.role === 'ADMIN'
                          ? 'cms-badge-secondary'
                          : 'cms-badge-success'
                      }`}
                    >
                      {log.performedBy.role === 'ADMIN' ? 'Admin' : 'Student'}
                    </span>
                  </dd>

                  {log.performedBy.name && (
                    <>
                      <dt className="col-sm-4 text-muted fw-normal">Actor Name</dt>
                      <dd className="col-sm-8">{log.performedBy.name}</dd>
                    </>
                  )}

                  <dt className="col-sm-4 text-muted fw-normal">Target Entity</dt>
                  <dd className="col-sm-8">
                    {log.target.name}{' '}
                    <span className="text-muted small">
                      ({log.target.type === 'STUDENT' ? 'Student' : 'Branch'})
                    </span>
                  </dd>

                  <dt className="col-sm-4 text-muted fw-normal mb-0">Date &amp; Time</dt>
                  <dd className="col-sm-8 mb-0">
                    {new Date(log.createdAt).toLocaleString()}
                  </dd>
                </dl>

                {changeEntries.length > 0 && (
                  <div className="mt-4">
                    <h6 className="fw-semibold mb-2">Changed Information</h6>
                    <div className="table-responsive">
                      <table className="table table-sm table-bordered cms-table mb-0">
                        <thead>
                          <tr>
                            <th>Field</th>
                            <th>Old Value</th>
                            <th>New Value</th>
                          </tr>
                        </thead>
                        <tbody>
                          {changeEntries.map(([field, diff]) => (
                            <tr key={field}>
                              <td className="fw-medium">
                                {FIELD_LABELS[field] ?? field}
                              </td>
                              <td className="text-muted">
                                {formatDisplayValue(diff.oldValue)}
                              </td>
                              <td className="fw-medium text-dark">
                                {formatDisplayValue(diff.newValue)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {metadataEntries.length > 0 && (
                  <div className="mt-4">
                    <h6 className="fw-semibold mb-2">Additional Context</h6>
                    <div className="p-3 rounded border bg-light">
                      <dl className="row mb-0 small">
                        {metadataEntries.map(([key, value]) => (
                          <div key={key} className="row mb-1 last:mb-0">
                            <dt className="col-sm-4 text-muted fw-normal">
                              {METADATA_LABELS[key] ?? key}
                            </dt>
                            <dd className="col-sm-8 mb-0 text-dark">
                              {key === 'deletedAt' && typeof value === 'string'
                                ? new Date(value).toLocaleString()
                                : formatDisplayValue(value)}
                            </dd>
                          </div>
                        ))}
                      </dl>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-outline-secondary" onClick={onClose}>
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
