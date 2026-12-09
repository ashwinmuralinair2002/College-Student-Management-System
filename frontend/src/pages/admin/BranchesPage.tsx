import { zodResolver } from '@hookform/resolvers/zod';
import axios from 'axios';
import { useCallback, useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import {
  FaArrowLeft,
  FaCheck,
  FaEdit,
  FaExclamationTriangle,
  FaPlus,
  FaPowerOff,
  FaTimes,
  FaTrash,
} from 'react-icons/fa';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { PortalLayout } from '../../components/layout/PortalLayout';
import { branchSchema, type BranchFormValues } from '../../schemas/branch.schema';
import { branchService } from '../../services/branchService';
import type { Branch } from '../../types/branch.types';

interface ConfirmActionState {
  type: 'delete' | 'deactivate';
  branch: Branch;
}

export function BranchesPage() {
  const [branches, setBranches] = useState<Branch[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [editingBranchId, setEditingBranchId] = useState<string | null>(null);
  const [confirmAction, setConfirmAction] = useState<ConfirmActionState | null>(null);
  const [isConfirmSubmitting, setIsConfirmSubmitting] = useState<boolean>(false);

  const createForm = useForm<BranchFormValues>({
    resolver: zodResolver(branchSchema),
    mode: 'onChange',
  });

  const editForm = useForm<BranchFormValues>({
    resolver: zodResolver(branchSchema),
    mode: 'onChange',
  });

  const loadBranches = useCallback(async () => {
    try {
      setIsLoading(true);
      const data = await branchService.getAll();
      setBranches(data);
    } catch {
      toast.error('Failed to load branches');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadBranches();
  }, [loadBranches]);

  const handleCreate = async (values: BranchFormValues) => {
    try {
      const created = await branchService.create(values.name);
      setBranches((prev) => [...prev, created].sort((a, b) => a.name.localeCompare(b.name)));
      createForm.reset();
      toast.success('Branch created successfully');
    } catch (error) {
      if (axios.isAxiosError<{ message?: string }>(error)) {
        toast.error(error.response?.data?.message ?? 'Failed to create branch');
      } else {
        toast.error('Failed to create branch');
      }
    }
  };

  const startEditing = (branch: Branch) => {
    setEditingBranchId(branch.id);
    editForm.reset({ name: branch.name });
  };

  const cancelEditing = () => {
    setEditingBranchId(null);
    editForm.reset();
  };

  const handleUpdate = async (values: BranchFormValues) => {
    if (!editingBranchId) return;

    try {
      const updated = await branchService.updateName(editingBranchId, values.name);
      setBranches((prev) =>
        prev
          .map((b) => (b.id === updated.id ? updated : b))
          .sort((a, b) => a.name.localeCompare(b.name)),
      );
      setEditingBranchId(null);
      toast.success('Branch updated successfully');
    } catch (error) {
      if (axios.isAxiosError<{ message?: string }>(error)) {
        toast.error(error.response?.data?.message ?? 'Failed to update branch');
      } else {
        toast.error('Failed to update branch');
      }
    }
  };

  const executeStatusChange = async (branch: Branch, nextStatus: boolean) => {
    try {
      const updated = await branchService.updateStatus(branch.id, nextStatus);
      setBranches((prev) => prev.map((b) => (b.id === updated.id ? updated : b)));
      toast.success(
        updated.isActive ? 'Branch activated successfully' : 'Branch deactivated successfully',
      );
    } catch (error) {
      if (axios.isAxiosError<{ message?: string }>(error)) {
        toast.error(error.response?.data?.message ?? 'Failed to update branch status');
      } else {
        toast.error('Failed to update branch status');
      }
    }
  };

  const handleToggleStatusClick = (branch: Branch) => {
    if (branch.isActive) {
      setConfirmAction({ type: 'deactivate', branch });
      return;
    }
    void executeStatusChange(branch, true);
  };

  const handleConfirmAction = async () => {
    if (!confirmAction) return;

    setIsConfirmSubmitting(true);
    try {
      if (confirmAction.type === 'deactivate') {
        await executeStatusChange(confirmAction.branch, false);
      } else {
        await branchService.delete(confirmAction.branch.id);
        toast.success('Branch deleted successfully');
        await loadBranches();
      }
      setConfirmAction(null);
    } catch (error) {
      if (axios.isAxiosError<{ message?: string }>(error)) {
        toast.error(error.response?.data?.message ?? 'Operation failed');
      } else {
        toast.error('Operation failed');
      }
    } finally {
      setIsConfirmSubmitting(false);
    }
  };

  return (
    <PortalLayout>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <h1 className="h3 mb-1">Branch Management</h1>
          <p className="text-muted mb-0">
            Create, rename, activate/deactivate, and safely delete academic branches.
          </p>
        </div>
        <div className="d-flex align-items-center gap-2">
          {!isLoading && (
            <span className="badge text-bg-light border text-secondary px-3 py-2">
              Total Branches: {branches.length}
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
        <div className="cms-card-header">
          <h2 className="h6 mb-0">Create New Branch</h2>
        </div>
        <div className="cms-card-body">
          <form
            onSubmit={createForm.handleSubmit(handleCreate)}
            className="row g-3 align-items-start"
            noValidate
          >
            <div className="col-12 col-md-8">
              <label htmlFor="create-branch-name" className="form-label fw-medium">
                Branch Name
              </label>
              <input
                id="create-branch-name"
                type="text"
                placeholder="e.g. Computer Science & Engineering"
                className={`form-control ${createForm.formState.errors.name ? 'is-invalid' : ''}`}
                {...createForm.register('name')}
              />
              {createForm.formState.errors.name && (
                <div className="invalid-feedback">
                  {createForm.formState.errors.name.message}
                </div>
              )}
            </div>
            <div className="col-12 col-md-4 d-md-flex align-items-end" style={{ marginTop: '2rem' }}>
              <button
                type="submit"
                className="btn btn-navy w-100 d-inline-flex align-items-center justify-content-center gap-2"
                disabled={createForm.formState.isSubmitting}
              >
                {createForm.formState.isSubmitting ? (
                  <>
                    <span
                      className="spinner-border spinner-border-sm"
                      role="status"
                      aria-hidden="true"
                    />
                    <span>Creating...</span>
                  </>
                ) : (
                  <>
                    <FaPlus />
                    <span>Create Branch</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>

      <div className="cms-card">
        <div className="cms-card-header">
          <h2 className="h6 mb-0">All Branches</h2>
        </div>

        {isLoading ? (
          <div className="cms-card-body text-center py-5">
            <div className="spinner-border text-primary" role="status">
              <span className="visually-hidden">Loading branches...</span>
            </div>
            <div className="text-muted small mt-2">Loading branches...</div>
          </div>
        ) : branches.length === 0 ? (
          <div className="cms-card-body text-center py-5">
            <p className="text-muted mb-0">
              No branches found. Use the form above to create the first academic branch.
            </p>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table cms-table table-hover mb-0">
              <thead>
                <tr>
                  <th>Branch Name</th>
                  <th>Status</th>
                  <th className="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {branches.map((branch) => (
                  <tr key={branch.id}>
                    <td>
                      {editingBranchId === branch.id ? (
                        <form
                          onSubmit={editForm.handleSubmit(handleUpdate)}
                          className="d-flex flex-wrap gap-2 align-items-start"
                          noValidate
                        >
                          <div className="flex-grow-1" style={{ minWidth: '200px' }}>
                            <input
                              type="text"
                              className={`form-control form-control-sm ${
                                editForm.formState.errors.name ? 'is-invalid' : ''
                              }`}
                              {...editForm.register('name')}
                            />
                            {editForm.formState.errors.name && (
                              <div className="invalid-feedback">
                                {editForm.formState.errors.name.message}
                              </div>
                            )}
                          </div>
                          <button
                            type="submit"
                            className="btn btn-sm btn-success d-inline-flex align-items-center gap-1"
                            disabled={editForm.formState.isSubmitting}
                          >
                            <FaCheck />
                            <span>Save</span>
                          </button>
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-secondary d-inline-flex align-items-center gap-1"
                            onClick={cancelEditing}
                          >
                            <FaTimes />
                            <span>Cancel</span>
                          </button>
                        </form>
                      ) : (
                        <span className="fw-medium text-dark">{branch.name}</span>
                      )}
                    </td>
                    <td>
                      <span
                        className={`cms-badge ${
                          branch.isActive ? 'cms-badge-success' : 'cms-badge-secondary'
                        }`}
                      >
                        {branch.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="text-end">
                      <div className="d-inline-flex flex-wrap justify-content-end gap-2">
                        {editingBranchId !== branch.id && (
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-primary d-inline-flex align-items-center gap-1"
                            onClick={() => startEditing(branch)}
                          >
                            <FaEdit />
                            <span>Edit</span>
                          </button>
                        )}
                        <button
                          type="button"
                          className={`btn btn-sm d-inline-flex align-items-center gap-1 ${
                            branch.isActive ? 'btn-outline-warning' : 'btn-outline-success'
                          }`}
                          onClick={() => handleToggleStatusClick(branch)}
                        >
                          <FaPowerOff />
                          <span>{branch.isActive ? 'Deactivate' : 'Activate'}</span>
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-danger d-inline-flex align-items-center gap-1"
                          onClick={() => setConfirmAction({ type: 'delete', branch })}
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
                  <FaExclamationTriangle className="text-danger" />
                  <span>
                    {confirmAction.type === 'delete'
                      ? 'Confirm Branch Deletion'
                      : 'Confirm Branch Deactivation'}
                  </span>
                </h5>
                <button
                  type="button"
                  className="btn-close"
                  aria-label="Close"
                  disabled={isConfirmSubmitting}
                  onClick={() => setConfirmAction(null)}
                />
              </div>
              <div className="modal-body">
                {confirmAction.type === 'delete' ? (
                  <p className="mb-0">
                    Are you sure you want to permanently delete{' '}
                    <strong>{confirmAction.branch.name}</strong>? This action cannot be undone.
                    If students are associated with this branch, deletion will be blocked.
                  </p>
                ) : (
                  <p className="mb-0">
                    Are you sure you want to deactivate{' '}
                    <strong>{confirmAction.branch.name}</strong>? Inactive branches will not be
                    available for new student registrations.
                  </p>
                )}
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  disabled={isConfirmSubmitting}
                  onClick={() => setConfirmAction(null)}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className={`btn ${
                    confirmAction.type === 'delete' ? 'btn-danger' : 'btn-warning'
                  }`}
                  disabled={isConfirmSubmitting}
                  onClick={handleConfirmAction}
                >
                  {isConfirmSubmitting
                    ? 'Processing...'
                    : confirmAction.type === 'delete'
                      ? 'Delete Permanently'
                      : 'Deactivate Branch'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </PortalLayout>
  );
}
