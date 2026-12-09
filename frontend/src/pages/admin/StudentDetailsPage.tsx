import { zodResolver } from '@hookform/resolvers/zod';
import axios from 'axios';
import { useCallback, useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import {
  FaArrowLeft,
  FaBan,
  FaCheck,
  FaCheckCircle,
  FaEdit,
  FaTimes,
  FaTrash,
} from 'react-icons/fa';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { PortalLayout } from '../../components/layout/PortalLayout';
import {
  StudentActionModals,
  type StudentModalAction,
} from '../../components/students/StudentActionModals';
import {
  normalizeIndianPhone,
  updateStudentProfileSchema,
  type UpdateStudentProfileFormValues,
} from '../../schemas/student.schema';
import { studentService } from '../../services/studentService';
import type { StudentDetail } from '../../types/student.types';

export function StudentDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [student, setStudent] = useState<StudentDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [modalAction, setModalAction] = useState<StudentModalAction>(null);

  const editForm = useForm<UpdateStudentProfileFormValues>({
    resolver: zodResolver(updateStudentProfileSchema),
    mode: 'onChange',
  });

  const loadStudent = useCallback(async () => {
    if (!id) return;
    try {
      setIsLoading(true);
      const data = await studentService.getById(id);
      setStudent(data);
      editForm.reset({
        fullName: data.fullName,
        email: data.email,
        phone: data.phone,
      });
    } catch (error) {
      if (axios.isAxiosError<{ message?: string }>(error)) {
        toast.error(error.response?.data?.message ?? 'Failed to load student details');
      } else {
        toast.error('Failed to load student details');
      }
      setStudent(null);
    } finally {
      setIsLoading(false);
    }
  }, [id, editForm]);

  useEffect(() => {
    void loadStudent();
  }, [loadStudent]);

  const handleEditSubmit = async (values: UpdateStudentProfileFormValues) => {
    if (!student) return;

    try {
      const updated = await studentService.updateByAdmin(student.id, {
        fullName: values.fullName.trim(),
        email: values.email.trim().toLowerCase(),
        phone: normalizeIndianPhone(values.phone),
      });
      setStudent(updated);
      setIsEditing(false);
      toast.success('Student details updated successfully');
    } catch (error) {
      if (axios.isAxiosError<{ message?: string }>(error)) {
        toast.error(error.response?.data?.message ?? 'Failed to update student');
      } else {
        toast.error('Failed to update student');
      }
    }
  };

  const handleActionSuccess = async (actionType: 'suspend' | 'reactivate' | 'delete') => {
    if (actionType === 'delete') {
      navigate('/admin/students', { replace: true });
      return;
    }
    await loadStudent();
  };

  return (
    <PortalLayout>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <h1 className="h3 mb-1">Student Details</h1>
          <p className="text-muted mb-0">
            View and manage individual student information and account status.
          </p>
        </div>
        <Link
          to="/admin/students"
          className="btn btn-outline-secondary d-inline-flex align-items-center gap-2"
        >
          <FaArrowLeft />
          <span>Back to Directory</span>
        </Link>
      </div>

      {isLoading ? (
        <div className="cms-card">
          <div className="cms-card-body text-center py-5">
            <div className="spinner-border text-primary" role="status">
              <span className="visually-hidden">Loading student...</span>
            </div>
          </div>
        </div>
      ) : !student ? (
        <div className="cms-card">
          <div className="cms-card-body text-center py-5">
            <p className="text-muted mb-3">Student not found or has been deleted.</p>
            <Link to="/admin/students" className="btn btn-navy">
              Return to Directory
            </Link>
          </div>
        </div>
      ) : (
        <div className="row g-4">
          <div className="col-12 col-lg-8">
            <div className="cms-card">
              <div className="cms-card-header d-flex justify-content-between align-items-center">
                <h2 className="h6 mb-0">Student Profile</h2>
                {!isEditing && (
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-primary d-inline-flex align-items-center gap-1"
                    onClick={() => {
                      editForm.reset({
                        fullName: student.fullName,
                        email: student.email,
                        phone: student.phone,
                      });
                      setIsEditing(true);
                    }}
                  >
                    <FaEdit />
                    <span>Edit Details</span>
                  </button>
                )}
              </div>

              <div className="cms-card-body">
                {isEditing ? (
                  <form onSubmit={editForm.handleSubmit(handleEditSubmit)} noValidate>
                    <div className="mb-3">
                      <label htmlFor="edit-fullName" className="form-label fw-medium">
                        Full Name
                      </label>
                      <input
                        id="edit-fullName"
                        type="text"
                        className={`form-control ${
                          editForm.formState.errors.fullName ? 'is-invalid' : ''
                        }`}
                        {...editForm.register('fullName')}
                      />
                      {editForm.formState.errors.fullName && (
                        <div className="invalid-feedback">
                          {editForm.formState.errors.fullName.message}
                        </div>
                      )}
                    </div>

                    <div className="mb-3">
                      <label htmlFor="edit-email" className="form-label fw-medium">
                        Email Address
                      </label>
                      <input
                        id="edit-email"
                        type="email"
                        className={`form-control ${
                          editForm.formState.errors.email ? 'is-invalid' : ''
                        }`}
                        {...editForm.register('email')}
                      />
                      {editForm.formState.errors.email && (
                        <div className="invalid-feedback">
                          {editForm.formState.errors.email.message}
                        </div>
                      )}
                    </div>

                    <div className="mb-4">
                      <label htmlFor="edit-phone" className="form-label fw-medium">
                        Phone Number
                      </label>
                      <input
                        id="edit-phone"
                        type="tel"
                        className={`form-control ${
                          editForm.formState.errors.phone ? 'is-invalid' : ''
                        }`}
                        {...editForm.register('phone')}
                      />
                      {editForm.formState.errors.phone && (
                        <div className="invalid-feedback">
                          {editForm.formState.errors.phone.message}
                        </div>
                      )}
                    </div>

                    <div className="d-flex gap-2">
                      <button
                        type="submit"
                        className="btn btn-success d-inline-flex align-items-center gap-1"
                        disabled={editForm.formState.isSubmitting}
                      >
                        <FaCheck />
                        <span>
                          {editForm.formState.isSubmitting ? 'Saving...' : 'Save Changes'}
                        </span>
                      </button>
                      <button
                        type="button"
                        className="btn btn-outline-secondary d-inline-flex align-items-center gap-1"
                        disabled={editForm.formState.isSubmitting}
                        onClick={() => setIsEditing(false)}
                      >
                        <FaTimes />
                        <span>Cancel</span>
                      </button>
                    </div>
                  </form>
                ) : (
                  <dl className="row mb-0">
                    <dt className="col-sm-4 text-muted fw-normal">Full Name</dt>
                    <dd className="col-sm-8 fw-medium text-dark">{student.fullName}</dd>

                    <dt className="col-sm-4 text-muted fw-normal">Email</dt>
                    <dd className="col-sm-8">{student.email}</dd>

                    <dt className="col-sm-4 text-muted fw-normal">Phone</dt>
                    <dd className="col-sm-8">{student.phone}</dd>

                    <dt className="col-sm-4 text-muted fw-normal">Branch</dt>
                    <dd className="col-sm-8">{student.branchName}</dd>

                    <dt className="col-sm-4 text-muted fw-normal">Roll Number</dt>
                    <dd className="col-sm-8 fw-semibold">{student.rollNumber ?? '—'}</dd>

                    <dt className="col-sm-4 text-muted fw-normal">Registration Date</dt>
                    <dd className="col-sm-8">
                      {new Date(student.createdAt).toLocaleDateString()}
                    </dd>

                    <dt className="col-sm-4 text-muted fw-normal mb-0">Account Status</dt>
                    <dd className="col-sm-8 mb-0">
                      <span
                        className={`cms-badge ${
                          student.accountStatus === 'ACTIVE'
                            ? 'cms-badge-success'
                            : 'cms-badge-warning'
                        }`}
                      >
                        {student.accountStatus}
                      </span>
                    </dd>
                  </dl>
                )}

                {student.accountStatus === 'SUSPENDED' && student.suspensionReason && (
                  <div className="alert alert-warning mt-4 mb-0" role="alert">
                    <div className="fw-semibold mb-1">Suspension Reason</div>
                    <div>{student.suspensionReason}</div>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="col-12 col-lg-4">
            <div className="cms-card">
              <div className="cms-card-header">
                <h2 className="h6 mb-0">Account Actions</h2>
              </div>
              <div className="cms-card-body d-flex flex-column gap-2">
                {student.accountStatus === 'ACTIVE' ? (
                  <button
                    type="button"
                    className="btn btn-outline-warning w-100 d-inline-flex align-items-center justify-content-center gap-2"
                    onClick={() => setModalAction({ type: 'suspend', student })}
                  >
                    <FaBan />
                    <span>Suspend Account</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    className="btn btn-outline-success w-100 d-inline-flex align-items-center justify-content-center gap-2"
                    onClick={() => setModalAction({ type: 'reactivate', student })}
                  >
                    <FaCheckCircle />
                    <span>Reactivate Account</span>
                  </button>
                )}

                <button
                  type="button"
                  className="btn btn-outline-danger w-100 d-inline-flex align-items-center justify-content-center gap-2"
                  onClick={() => setModalAction({ type: 'delete', student })}
                >
                  <FaTrash />
                  <span>Delete Account</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <StudentActionModals
        action={modalAction}
        onClose={() => setModalAction(null)}
        onSuccess={handleActionSuccess}
      />
    </PortalLayout>
  );
}
