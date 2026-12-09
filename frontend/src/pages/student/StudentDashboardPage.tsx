import { zodResolver } from '@hookform/resolvers/zod';
import axios from 'axios';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import {
  FaBuilding,
  FaCheck,
  FaCheckCircle,
  FaEdit,
  FaEnvelope,
  FaIdBadge,
  FaPhone,
  FaTimes,
  FaUser,
  FaUserGraduate,
} from 'react-icons/fa';
import { toast } from 'react-toastify';
import { PortalLayout } from '../../components/layout/PortalLayout';
import { useAuth } from '../../context/AuthContext';
import {
  normalizeIndianPhone,
  updateStudentProfileSchema,
  type UpdateStudentProfileFormValues,
} from '../../schemas/student.schema';
import { studentService } from '../../services/studentService';
import type { StudentDetail } from '../../types/student.types';

export function StudentDashboardPage() {
  const { user } = useAuth();
  const [profile, setProfile] = useState<StudentDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);

  const editForm = useForm<UpdateStudentProfileFormValues>({
    resolver: zodResolver(updateStudentProfileSchema),
    mode: 'onChange',
  });

  useEffect(() => {
    let mounted = true;
    const loadProfile = async () => {
      try {
        const data = await studentService.getMe();
        if (mounted) {
          setProfile(data);
          editForm.reset({
            fullName: data.fullName,
            email: data.email,
            phone: data.phone,
          });
        }
      } catch {
        // Error handling (including suspension) is handled by Axios interceptor
      } finally {
        if (mounted) {
          setIsLoading(false);
        }
      }
    };

    void loadProfile();
    return () => {
      mounted = false;
    };
  }, [editForm]);

  const openEditModal = () => {
    if (!profile) return;
    editForm.reset({
      fullName: profile.fullName,
      email: profile.email,
      phone: profile.phone,
    });
    setIsEditing(true);
  };

  const handleSave = async (values: UpdateStudentProfileFormValues) => {
    try {
      const updated = await studentService.updateMe({
        fullName: values.fullName.trim(),
        email: values.email.trim().toLowerCase(),
        phone: normalizeIndianPhone(values.phone),
      });
      setProfile(updated);
      setIsEditing(false);
      toast.success('Profile updated successfully');
    } catch (error) {
      if (axios.isAxiosError<{ message?: string }>(error)) {
        toast.error(error.response?.data?.message ?? 'Failed to update profile');
      } else {
        toast.error('Failed to update profile');
      }
    }
  };

  return (
    <PortalLayout>
      <div className="mb-4 pb-3 border-bottom">
        <h1 className="h3 mb-1">
          {profile ? `Welcome, ${profile.fullName}` : 'Welcome to Student Dashboard'}
        </h1>
        <p className="text-muted small mb-0">
          Signed in as <span className="fw-medium text-dark">{profile?.email ?? user?.email}</span>
        </p>
      </div>

      <div className="cms-card">
        <div className="cms-card-header d-flex flex-wrap justify-content-between align-items-center gap-2">
          <div className="d-flex align-items-center gap-2">
            <FaUserGraduate className="text-primary" />
            <h2 className="h6 mb-0">Student Details</h2>
          </div>
          {profile && (
            <button
              type="button"
              className="btn btn-navy btn-sm d-inline-flex align-items-center gap-2"
              onClick={openEditModal}
            >
              <FaEdit />
              <span>Edit Details</span>
            </button>
          )}
        </div>

        <div className="cms-card-body p-4">
          {isLoading ? (
            <div className="text-center py-4">
              <div className="spinner-border spinner-border-sm text-primary" role="status">
                <span className="visually-hidden">Loading...</span>
              </div>
            </div>
          ) : profile ? (
            <div className="row g-3">
              <div className="col-12 col-sm-6 col-lg-4">
                <div className="p-3 rounded border bg-light h-100">
                  <div className="small text-muted d-flex align-items-center gap-2 mb-1">
                    <FaUser />
                    <span>Full Name</span>
                  </div>
                  <div className="fw-semibold text-dark">{profile.fullName}</div>
                </div>
              </div>

              <div className="col-12 col-sm-6 col-lg-4">
                <div className="p-3 rounded border bg-light h-100">
                  <div className="small text-muted d-flex align-items-center gap-2 mb-1">
                    <FaEnvelope />
                    <span>Email</span>
                  </div>
                  <div className="fw-medium text-dark text-break">{profile.email}</div>
                </div>
              </div>

              <div className="col-12 col-sm-6 col-lg-4">
                <div className="p-3 rounded border bg-light h-100">
                  <div className="small text-muted d-flex align-items-center gap-2 mb-1">
                    <FaPhone />
                    <span>Phone Number</span>
                  </div>
                  <div className="fw-medium text-dark">{profile.phone}</div>
                </div>
              </div>

              <div className="col-12 col-sm-6 col-lg-4">
                <div className="p-3 rounded border bg-light h-100">
                  <div className="small text-muted d-flex align-items-center gap-2 mb-1">
                    <FaBuilding />
                    <span>Branch</span>
                  </div>
                  <div className="fw-semibold text-dark">{profile.branchName}</div>
                </div>
              </div>

              <div className="col-12 col-sm-6 col-lg-4">
                <div className="p-3 rounded border bg-light h-100">
                  <div className="small text-muted d-flex align-items-center gap-2 mb-1">
                    <FaIdBadge />
                    <span>Roll Number</span>
                  </div>
                  <div className="fw-semibold text-dark">{profile.rollNumber ?? '—'}</div>
                </div>
              </div>

              <div className="col-12 col-sm-6 col-lg-4">
                <div className="p-3 rounded border bg-light h-100">
                  <div className="small text-muted d-flex align-items-center gap-2 mb-1">
                    <FaCheckCircle />
                    <span>Account Status</span>
                  </div>
                  <div>
                    <span className="cms-badge cms-badge-success">{profile.accountStatus}</span>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <p className="text-muted mb-0">Unable to load student details.</p>
          )}
        </div>
      </div>

      {isEditing && profile && (
        <div
          className="modal fade show d-block"
          tabIndex={-1}
          role="dialog"
          aria-modal="true"
          style={{ backgroundColor: 'rgba(15, 23, 42, 0.5)' }}
        >
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <form onSubmit={editForm.handleSubmit(handleSave)} noValidate>
                <div className="modal-header">
                  <h5 className="modal-title d-flex align-items-center gap-2">
                    <FaEdit className="text-primary" />
                    <span>Edit Profile</span>
                  </h5>
                  <button
                    type="button"
                    className="btn-close"
                    aria-label="Close"
                    disabled={editForm.formState.isSubmitting}
                    onClick={() => setIsEditing(false)}
                  />
                </div>
                <div className="modal-body">
                  <div className="mb-3">
                    <label htmlFor="profile-fullName" className="form-label fw-medium">
                      Full Name
                    </label>
                    <input
                      id="profile-fullName"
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
                    <label htmlFor="profile-email" className="form-label fw-medium">
                      Email Address
                    </label>
                    <input
                      id="profile-email"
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

                  <div className="mb-0">
                    <label htmlFor="profile-phone" className="form-label fw-medium">
                      Phone Number
                    </label>
                    <input
                      id="profile-phone"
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
                </div>
                <div className="modal-footer">
                  <button
                    type="button"
                    className="btn btn-outline-secondary d-inline-flex align-items-center gap-1"
                    disabled={editForm.formState.isSubmitting}
                    onClick={() => setIsEditing(false)}
                  >
                    <FaTimes />
                    <span>Cancel</span>
                  </button>
                  <button
                    type="submit"
                    className="btn btn-success d-inline-flex align-items-center gap-1"
                    disabled={editForm.formState.isSubmitting}
                  >
                    <FaCheck />
                    <span>{editForm.formState.isSubmitting ? 'Saving...' : 'Save Changes'}</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </PortalLayout>
  );
}
