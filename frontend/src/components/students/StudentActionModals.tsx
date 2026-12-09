import { zodResolver } from '@hookform/resolvers/zod';
import axios from 'axios';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { FaExclamationTriangle } from 'react-icons/fa';
import { toast } from 'react-toastify';
import {
  deleteStudentSchema,
  suspendStudentSchema,
  type DeleteStudentFormValues,
  type SuspendStudentFormValues,
} from '../../schemas/student.schema';
import { studentService } from '../../services/studentService';
import type { StudentDetail } from '../../types/student.types';

export type StudentModalAction =
  | { type: 'suspend'; student: StudentDetail }
  | { type: 'reactivate'; student: StudentDetail }
  | { type: 'delete'; student: StudentDetail }
  | null;

interface StudentActionModalsProps {
  action: StudentModalAction;
  onClose: () => void;
  onSuccess: (actionType: 'suspend' | 'reactivate' | 'delete') => Promise<void> | void;
}

export function StudentActionModals({ action, onClose, onSuccess }: StudentActionModalsProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const suspendForm = useForm<SuspendStudentFormValues>({
    resolver: zodResolver(suspendStudentSchema),
    mode: 'onChange',
  });

  const deleteForm = useForm<DeleteStudentFormValues>({
    resolver: zodResolver(deleteStudentSchema),
    mode: 'onChange',
  });

  useEffect(() => {
    suspendForm.reset({ reason: '' });
    deleteForm.reset();
  }, [action, suspendForm, deleteForm]);

  if (!action) {
    return null;
  }

  const handleSuspendSubmit = async (values: SuspendStudentFormValues) => {
    if (action.type !== 'suspend') return;

    setIsSubmitting(true);
    try {
      await studentService.suspend(action.student.id, values.reason);
      toast.success(`${action.student.fullName} has been suspended`);
      onClose();
      await onSuccess('suspend');
    } catch (error) {
      if (axios.isAxiosError<{ message?: string }>(error)) {
        toast.error(error.response?.data?.message ?? 'Failed to suspend student');
      } else {
        toast.error('Failed to suspend student');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReactivateConfirm = async () => {
    if (action.type !== 'reactivate') return;

    setIsSubmitting(true);
    try {
      await studentService.reactivate(action.student.id);
      toast.success(`${action.student.fullName} has been reactivated`);
      onClose();
      await onSuccess('reactivate');
    } catch (error) {
      if (axios.isAxiosError<{ message?: string }>(error)) {
        toast.error(error.response?.data?.message ?? 'Failed to reactivate student');
      } else {
        toast.error('Failed to reactivate student');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteSubmit = async (values: DeleteStudentFormValues) => {
    if (action.type !== 'delete') return;

    setIsSubmitting(true);
    try {
      await studentService.delete(action.student.id, values.confirmation);
      toast.success(`${action.student.fullName} has been deleted`);
      onClose();
      await onSuccess('delete');
    } catch (error) {
      if (axios.isAxiosError<{ message?: string }>(error)) {
        toast.error(error.response?.data?.message ?? 'Failed to delete student');
      } else {
        toast.error('Failed to delete student');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="modal fade show d-block"
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      style={{ backgroundColor: 'rgba(15, 23, 42, 0.5)' }}
    >
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content">
          {action.type === 'suspend' && (
            <form onSubmit={suspendForm.handleSubmit(handleSuspendSubmit)} noValidate>
              <div className="modal-header">
                <h5 className="modal-title d-flex align-items-center gap-2">
                  <FaExclamationTriangle className="text-warning" />
                  <span>Suspend Student Account</span>
                </h5>
                <button
                  type="button"
                  className="btn-close"
                  aria-label="Close"
                  disabled={isSubmitting}
                  onClick={onClose}
                />
              </div>
              <div className="modal-body">
                <p className="mb-3">
                  Suspend <strong>{action.student.fullName}</strong>? They will immediately lose
                  access to the portal and all active sessions will be revoked.
                </p>
                <label htmlFor="suspension-reason" className="form-label fw-medium">
                  Suspension Reason
                </label>
                <textarea
                  id="suspension-reason"
                  rows={3}
                  maxLength={500}
                  placeholder="Enter reason for suspension (max 500 characters)"
                  className={`form-control ${
                    suspendForm.formState.errors.reason ? 'is-invalid' : ''
                  }`}
                  {...suspendForm.register('reason')}
                />
                {suspendForm.formState.errors.reason && (
                  <div className="invalid-feedback">
                    {suspendForm.formState.errors.reason.message}
                  </div>
                )}
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  disabled={isSubmitting}
                  onClick={onClose}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-warning" disabled={isSubmitting}>
                  {isSubmitting ? 'Suspending...' : 'Confirm Suspend'}
                </button>
              </div>
            </form>
          )}

          {action.type === 'reactivate' && (
            <>
              <div className="modal-header">
                <h5 className="modal-title d-flex align-items-center gap-2">
                  <FaExclamationTriangle className="text-success" />
                  <span>Reactivate Student Account</span>
                </h5>
                <button
                  type="button"
                  className="btn-close"
                  aria-label="Close"
                  disabled={isSubmitting}
                  onClick={onClose}
                />
              </div>
              <div className="modal-body">
                <p className="mb-0">
                  Reactivate <strong>{action.student.fullName}</strong>? The student will regain
                  access to log in to the portal.
                </p>
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  disabled={isSubmitting}
                  onClick={onClose}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn btn-success"
                  disabled={isSubmitting}
                  onClick={handleReactivateConfirm}
                >
                  {isSubmitting ? 'Reactivating...' : 'Confirm Reactivate'}
                </button>
              </div>
            </>
          )}

          {action.type === 'delete' && (
            <form onSubmit={handleDeleteSubmit ? deleteForm.handleSubmit(handleDeleteSubmit) : undefined} noValidate>
              <div className="modal-header">
                <h5 className="modal-title d-flex align-items-center gap-2">
                  <FaExclamationTriangle className="text-danger" />
                  <span>Delete Student Account</span>
                </h5>
                <button
                  type="button"
                  className="btn-close"
                  aria-label="Close"
                  disabled={isSubmitting}
                  onClick={onClose}
                />
              </div>
              <div className="modal-body">
                <div className="alert alert-danger small mb-3" role="alert">
                  <strong>Warning:</strong> This action permanently removes{' '}
                  <strong>{action.student.fullName}</strong> from the normal admin interface. The
                  student will immediately lose access and cannot be reactivated.
                </div>
                <label htmlFor="delete-confirmation" className="form-label fw-medium">
                  Type <code>DELETE</code> to confirm
                </label>
                <input
                  id="delete-confirmation"
                  type="text"
                  placeholder="DELETE"
                  className={`form-control ${
                    deleteForm.formState.errors.confirmation ? 'is-invalid' : ''
                  }`}
                  {...deleteForm.register('confirmation')}
                />
                {deleteForm.formState.errors.confirmation && (
                  <div className="invalid-feedback">
                    {deleteForm.formState.errors.confirmation.message}
                  </div>
                )}
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  disabled={isSubmitting}
                  onClick={onClose}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-danger" disabled={isSubmitting}>
                  {isSubmitting ? 'Deleting...' : 'Delete Student'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
