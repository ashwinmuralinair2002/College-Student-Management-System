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
import { Pagination } from '../../components/common/Pagination';
import { PortalLayout } from '../../components/layout/PortalLayout';
import { branchSchema, type BranchFormValues } from '../../schemas/branch.schema';
import { branchService } from '../../services/branchService';
import type { Branch } from '../../types/branch.types';

interface ConfirmActionState {
  type: 'delete' | 'deactivate';
  branch: Branch;
}

const PAGE_SIZE = 5;

export function BranchesPage() {
  const [branches, setBranches] = useState<Branch[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [page, setPage] = useState<number>(1);
  const [showCreateModal, setShowCreateModal] = useState<boolean>(false);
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

  const totalPages = Math.max(1, Math.ceil(branches.length / PAGE_SIZE));

  useEffect(() => {
    if (page > totalPages) {
      setPage(totalPages);
    }
  }, [page, totalPages]);

  const paginatedBranches = branches.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const openCreateModal = () => {
    createForm.reset({ name: '' });
    setShowCreateModal(true);
  };

  const closeCreateModal = () => {
    setShowCreateModal(false);
    createForm.reset({ name: '' });
  };

  const handleCreate = async (values: BranchFormValues) => {
    try {
      await branchService.create(values.name);
      closeCreateModal();
      toast.success('Branch created successfully');
      await loadBranches();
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
          .map((b) => (b.id === updated.id ? { ...b, ...updated } : b))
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
      setBranches((prev) =>
        prev.map((b) => (b.id === updated.id ? { ...b, ...updated } : b)),
      );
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
        <div className="d-flex flex-wrap align-items-center gap-2">
          <button
            type="button"
            className="btn btn-navy d-inline-flex align-items-center gap-2"
            onClick={openCreateModal}
          >
            <FaPlus />
            <span>Create Branch</span>
          </button>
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
        <div className="cms-card-header d-flex justify-content-between align-items-center">
          <h2 className="h6 mb-0">All Branches</h2>
          {!isLoading && (
            <span className="badge text-bg-light border text-secondary px-3 py-1">
              Total: {branches.length}
            </span>
          )}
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
            <p className="text-muted mb-3">
              No branches found. Click &ldquo;Create Branch&rdquo; to add the first academic
              branch.
            </p>
            <button
              type="button"
              className="btn btn-navy d-inline-flex align-items-center gap-2"
              onClick={openCreateModal}
            >
              <FaPlus />
              <span>Create Branch</span>
            </button>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table cms-table table-hover mb-0">
              <thead>
                <tr>
                  <th>Branch Name</th>
                  <th>Student Count</th>
                  <th>Status</th>
                  <th className="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginatedBranches.map((branch) => (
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
                      <span className="fw-semibold text-dark">{branch.studentCount ?? 0}</span>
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
        {!isLoading && branches.length > 0 && (
          <Pagination
            currentPage={page}
            totalPages={totalPages}
            onPageChange={setPage}
          />
        )}
      </div>

      {showCreateModal && (
        <div
          className="modal fade show d-block"
          tabIndex={-1}
          role="dialog"
          aria-modal="true"
          style={{ backgroundColor: 'rgba(15, 23, 42, 0.5)' }}
        >
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <form onSubmit={createForm.handleSubmit(handleCreate)} noValidate>
                <div className="modal-header">
                  <h5 className="modal-title d-flex align-items-center gap-2">
                    <FaPlus className="text-primary" />
                    <span>Create Branch</span>
                  </h5>
                  <button
                    type="button"
                    className="btn-close"
                    aria-label="Close"
                    disabled={createForm.formState.isSubmitting}
                    onClick={closeCreateModal}
                  />
                </div>
                <div className="modal-body">
                  <label htmlFor="modal-branch-name" className="form-label fw-medium">
                    Branch Name
                  </label>
                  <input
                    id="modal-branch-name"
                    type="text"
                    placeholder="e.g. Computer Science & Engineering"
                    className={`form-control ${
                      createForm.formState.errors.name ? 'is-invalid' : ''
                    }`}
                    {...createForm.register('name')}
                  />
                  {createForm.formState.errors.name && (
                    <div className="invalid-feedback">
                      {createForm.formState.errors.name.message}
                    </div>
                  )}
                </div>
                <div className="modal-footer">
                  <button
                    type="button"
                    className="btn btn-outline-secondary"
                    disabled={createForm.formState.isSubmitting}
                    onClick={closeCreateModal}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn btn-navy"
                    disabled={createForm.formState.isSubmitting}
                  >
                    {createForm.formState.isSubmitting ? 'Creating...' : 'Create'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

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
