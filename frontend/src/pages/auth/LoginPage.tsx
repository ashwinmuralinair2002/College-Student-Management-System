import { zodResolver } from '@hookform/resolvers/zod';
import axios from 'axios';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { FaEye, FaEyeSlash, FaGraduationCap, FaSignInAlt } from 'react-icons/fa';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useAuth } from '../../context/AuthContext';
import { loginSchema, type LoginFormValues } from '../../schemas/auth.schema';

export function LoginPage() {
  const { user, isAuthenticated, login } = useAuth();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
  });

  if (isAuthenticated && user) {
    const target = user.role === 'ADMIN' ? '/admin/dashboard' : '/student/dashboard';
    return <Navigate to={target} replace />;
  }

  const onSubmit = async (values: LoginFormValues) => {
    try {
      const loggedInUser = await login(values);
      toast.success('Login successful');
      const target = loggedInUser.role === 'ADMIN' ? '/admin/dashboard' : '/student/dashboard';
      navigate(target, { replace: true });
    } catch (error) {
      if (
        axios.isAxiosError<{
          message?: string;
          code?: string;
          details?: { suspensionReason?: string };
        }>(error)
      ) {
        if (error.response?.data?.code === 'ACCOUNT_SUSPENDED') {
          const reason = error.response.data.details?.suspensionReason ?? 'No reason provided';
          toast.error(
            <div>
              <div>
                <strong>Your account has been suspended.</strong>
              </div>
              <div className="small mt-1">Reason: {reason}</div>
            </div>,
            { autoClose: 6000 },
          );
        } else {
          toast.error(error.response?.data?.message ?? 'Invalid credentials');
        }
      } else {
        toast.error('An unexpected error occurred');
      }
    }
  };

  return (
    <div className="login-wrapper">
      <div className="login-card">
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
          <h1 className="h4 text-white mb-1">College Student Management System</h1>
          <p className="small text-white-50 mb-0">Sign in to access your portal</p>
        </div>

        <div className="p-4 p-sm-4">
          <form onSubmit={handleSubmit(onSubmit)} noValidate>
            <div className="mb-3">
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

            <div className="mb-4">
              <label htmlFor="password" className="form-label fw-medium">
                Password
              </label>
              <div className="input-group has-validation">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter your password"
                  className={`form-control ${errors.password ? 'is-invalid' : ''}`}
                  {...register('password')}
                  autoComplete="current-password"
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

            <button
              type="submit"
              className="btn btn-navy w-100 py-2 d-flex align-items-center justify-content-center gap-2 fw-medium"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <span
                    className="spinner-border spinner-border-sm"
                    role="status"
                    aria-hidden="true"
                  />
                  <span>Signing in...</span>
                </>
              ) : (
                <>
                  <FaSignInAlt />
                  <span>Sign In</span>
                </>
              )}
            </button>

            <div className="text-center mt-3 small">
              New student?{' '}
              <Link to="/register" className="fw-medium text-decoration-none">
                Register here
              </Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
