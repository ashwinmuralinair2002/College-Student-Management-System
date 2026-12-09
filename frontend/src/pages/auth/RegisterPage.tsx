import { zodResolver } from '@hookform/resolvers/zod';
import axios from 'axios';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { FaEye, FaEyeSlash, FaGraduationCap, FaUserPlus } from 'react-icons/fa';
import { Link, Navigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useAuth } from '../../context/AuthContext';
import { registerStudentSchema, type RegisterFormValues } from '../../schemas/auth.schema';
import { authService } from '../../services/authService';
import { branchService } from '../../services/branchService';
import type { Branch } from '../../types/branch.types';

export function RegisterPage() {
  const { user, isAuthenticated } = useAuth();
  const [branches, setBranches] = useState<Branch[]>([]);
  const [branchesLoading, setBranchesLoading] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerStudentSchema),
    mode: 'onChange',
  });

  useEffect(() => {
    let mounted = true;
    const loadBranches = async () => {
      try {
        const activeBranches = await branchService.getActive();
        if (mounted) {
          setBranches(activeBranches);
        }
      } catch {
        if (mounted) {
          toast.error('Failed to load available branches');
        }
      } finally {
        if (mounted) {
          setBranchesLoading(false);
        }
      }
    };

    void loadBranches();
    return () => {
      mounted = false;
    };
  }, []);

  if (isAuthenticated && user) {
    const target = user.role === 'ADMIN' ? '/admin/dashboard' : '/student/dashboard';
    return <Navigate to={target} replace />;
  }

  const onSubmit = async (values: RegisterFormValues) => {
    try {
      const message = await authService.register(values);
      setSuccessMessage(message);
      toast.success('Registration submitted');
      reset();
    } catch (error) {
      if (axios.isAxiosError<{ message?: string }>(error)) {
        toast.error(error.response?.data?.message ?? 'Registration failed');
      } else {
        toast.error('An unexpected error occurred');
      }
    }
  };

  return (
    <div className="login-wrapper">
      <div className="login-card" style={{ maxWidth: '520px' }}>
        <div className="login-card-banner">
          <div
            className="d-inline-flex align-items-center justify-content-center rounded-circle mb-2"
            style={{
              width: '52px',
              height: '52px',
              backgroundColor: 'rgba(255, 255, 255, 0.14)',
              fontSize: '1.5rem',
            }}
          >
            <FaGraduationCap />
          </div>
          <h1 className="h4 text-white mb-1">Student Registration</h1>
          <p className="small text-white-50 mb-0">
            Create your student account for administrator approval
          </p>
        </div>

        <div className="p-4">
          {successMessage ? (
            <div className="text-center py-3">
              <div className="alert alert-success text-start mb-4" role="alert">
                {successMessage}
              </div>
              <Link to="/login" className="btn btn-navy w-100 py-2 fw-medium">
                Return to Login
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit(onSubmit)} noValidate>
              <div className="mb-3">
                <label htmlFor="fullName" className="form-label fw-medium">
                  Full Name
                </label>
                <input
                  id="fullName"
                  type="text"
                  placeholder="Enter your full name"
                  className={`form-control ${errors.fullName ? 'is-invalid' : ''}`}
                  {...register('fullName')}
                />
                {errors.fullName && (
                  <div className="invalid-feedback">{errors.fullName.message}</div>
                )}
              </div>

              <div className="row g-3 mb-3">
                <div className="col-sm-6">
                  <label htmlFor="phone" className="form-label fw-medium">
                    Phone Number
                  </label>
                  <input
                    id="phone"
                    type="tel"
                    placeholder="e.g. +91 9876543210"
                    className={`form-control ${errors.phone ? 'is-invalid' : ''}`}
                    {...register('phone')}
                  />
                  {errors.phone && (
                    <div className="invalid-feedback">{errors.phone.message}</div>
                  )}
                </div>

                <div className="col-sm-6">
                  <label htmlFor="email" className="form-label fw-medium">
                    Email Address
                  </label>
                  <input
                    id="email"
                    type="email"
                    placeholder="name@college.edu"
                    className={`form-control ${errors.email ? 'is-invalid' : ''}`}
                    {...register('email')}
                    autoComplete="email"
                  />
                  {errors.email && (
                    <div className="invalid-feedback">{errors.email.message}</div>
                  )}
                </div>
              </div>

              <div className="mb-3">
                <label htmlFor="branchId" className="form-label fw-medium">
                  Branch
                </label>
                <select
                  id="branchId"
                  className={`form-select ${errors.branchId ? 'is-invalid' : ''}`}
                  disabled={branchesLoading}
                  defaultValue=""
                  {...register('branchId')}
                >
                  <option value="" disabled>
                    {branchesLoading ? 'Loading branches...' : 'Select your branch'}
                  </option>
                  {branches.map((branch) => (
                    <option key={branch.id} value={branch.id}>
                      {branch.name}
                    </option>
                  ))}
                </select>
                {errors.branchId && (
                  <div className="invalid-feedback">{errors.branchId.message}</div>
                )}
              </div>

              <div className="mb-3">
                <label htmlFor="password" className="form-label fw-medium">
                  Password
                </label>
                <div className="input-group has-validation">
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Minimum 8 characters"
                    className={`form-control ${errors.password ? 'is-invalid' : ''}`}
                    {...register('password')}
                    autoComplete="new-password"
                  />
                  <button
                    type="button"
                    className="btn btn-outline-secondary"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <FaEyeSlash /> : <FaEye />}
                  </button>
                  {errors.password && (
                    <div className="invalid-feedback">{errors.password.message}</div>
                  )}
                </div>
              </div>

              <div className="mb-4">
                <label htmlFor="confirmPassword" className="form-label fw-medium">
                  Confirm Password
                </label>
                <div className="input-group has-validation">
                  <input
                    id="confirmPassword"
                    type={showConfirmPassword ? 'text' : 'password'}
                    placeholder="Re-enter your password"
                    className={`form-control ${errors.confirmPassword ? 'is-invalid' : ''}`}
                    {...register('confirmPassword')}
                    autoComplete="new-password"
                  />
                  <button
                    type="button"
                    className="btn btn-outline-secondary"
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                  >
                    {showConfirmPassword ? <FaEyeSlash /> : <FaEye />}
                  </button>
                  {errors.confirmPassword && (
                    <div className="invalid-feedback">{errors.confirmPassword.message}</div>
                  )}
                </div>
              </div>

              <button
                type="submit"
                className="btn btn-navy w-100 py-2 d-flex align-items-center justify-content-center gap-2 fw-medium"
                disabled={isSubmitting || branchesLoading}
              >
                {isSubmitting ? (
                  <>
                    <span
                      className="spinner-border spinner-border-sm"
                      role="status"
                      aria-hidden="true"
                    />
                    <span>Submitting...</span>
                  </>
                ) : (
                  <>
                    <FaUserPlus />
                    <span>Register</span>
                  </>
                )}
              </button>

              <div className="text-center mt-3 small">
                Already have an account?{' '}
                <Link to="/login" className="fw-medium text-decoration-none">
                  Sign in here
                </Link>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
