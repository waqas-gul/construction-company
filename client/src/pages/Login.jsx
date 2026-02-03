import React, { useState, useEffect, useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useLocation } from "react-router-dom";
import { Building, Mail, Lock, UserPlus, LogIn } from "lucide-react";
import { clearError } from "../store/slices/authSlice";
import { useLoginMutation, useCheckAuthQuery } from "../store/api/authApi";
import LoadingSpinner from "../components/UI/LoadingSpinner";
import Swal from "sweetalert2";

const Login = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  // RTK Query hooks
  const [login, { isLoading: loginLoading, error: loginError }] =
    useLoginMutation();
  const {
    data: authData,
    isLoading: checkAuthLoading,
    isError: checkAuthError,
  } = useCheckAuthQuery(undefined, {
    skip: !localStorage.getItem("token"),
  });

  const {
    isAuthenticated,
    error: authError,
    authChecked,
  } = useSelector((state) => state.auth);

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  // Create stable SweetAlert functions
  const showSuccessAlert = useCallback((title, text, options = {}) => {
    return Swal.fire({
      title,
      text,
      icon: "success",
      confirmButtonColor: "#10b981",
      backdrop: true,
      ...options,
    });
  }, []);

  const showErrorAlert = useCallback((title, text, options = {}) => {
    return Swal.fire({
      title,
      text,
      icon: "error",
      confirmButtonColor: "#ef4444",
      backdrop: true,
      ...options,
    });
  }, []);

  const showWarningAlert = useCallback((title, text, options = {}) => {
    return Swal.fire({
      title,
      text,
      icon: "warning",
      confirmButtonColor: "#f59e0b",
      backdrop: true,
      ...options,
    });
  }, []);

  const showInfoAlert = useCallback((title, text, options = {}) => {
    return Swal.fire({
      title,
      text,
      icon: "info",
      confirmButtonColor: "#3b82f6",
      backdrop: true,
      ...options,
    });
  }, []);

  const from = location.state?.from?.pathname || "/dashboard";

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated && authChecked) {
      showInfoAlert(
        "Already Logged In",
        "You are already logged in. Redirecting to dashboard...",
        { timer: 1500, showConfirmButton: false }
      ).then(() => {
        navigate(from, { replace: true });
      });
    }
  }, [isAuthenticated, navigate, from, authChecked, showInfoAlert]);

  // Clear errors when component unmounts
  useEffect(() => {
    dispatch(clearError());
    return () => {
      dispatch(clearError());
    };
  }, [dispatch]);

  // Handle login errors with SweetAlert
  useEffect(() => {
    const error = loginError || authError;
    if (error && !isAuthenticated) {
      let errorMessage = "Login failed. Please try again.";

      if (typeof error === "string") {
        errorMessage = error;
      } else if (error.data) {
        if (error.data.message) {
          errorMessage = error.data.message;
        } else if (error.data.error) {
          errorMessage = error.data.error;
        } else if (typeof error.data === "string") {
          errorMessage = error.data;
        }
      } else if (error.message) {
        errorMessage = error.message;
      }

      // Show appropriate error alert
      if (
        errorMessage.toLowerCase().includes("invalid credentials") ||
        errorMessage.toLowerCase().includes("incorrect password") ||
        errorMessage.toLowerCase().includes("user not found")
      ) {
        showErrorAlert(
          "Login Failed",
          "Invalid email or password. Please check your credentials and try again.",
          {
            confirmButtonText: "Try Again",
            footer:
              '<a href="/forgot-password" class="text-blue-600 hover:underline">Forgot your password?</a>',
          }
        );
      } else {
        showErrorAlert("Login Failed", errorMessage);
      }
    }
  }, [loginError, authError, isAuthenticated, showErrorAlert]);

  // Handle form input changes
  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
    // Clear errors when user starts typing
    if (loginError || authError) {
      dispatch(clearError());
    }
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (isAuthenticated) {
      showInfoAlert(
        "Already Logged In",
        "You are already logged in. Redirecting to dashboard...",
        { timer: 1500, showConfirmButton: false }
      ).then(() => {
        navigate(from, { replace: true });
      });
      return;
    }

    if (!formData.email.trim() || !formData.password.trim()) {
      showWarningAlert("Missing Information", "Please fill in all fields");
      return;
    }

    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      showWarningAlert("Invalid Email", "Please enter a valid email address.");
      return;
    }

    try {
      const result = await login({
        email: formData.email.trim().toLowerCase(),
        password: formData.password,
      }).unwrap();

      if (result.success) {
        await showSuccessAlert(
          "Login Successful!",
          "Welcome back to ConstructPro.",
          {
            confirmButtonText: "Continue to Dashboard",
            timer: 2000,
            timerProgressBar: true,
          }
        );
        navigate(from, { replace: true });
      }
    } catch (error) {
      // Error is already handled in the useEffect above
    }
  };

  // Handle Enter key press
  const handleKeyPress = (e) => {
    if (e.key === "Enter") {
      handleSubmit(e);
    }
  };

  // Handle register navigation
  const handleRegister = () => {
    navigate("/register");
  };

  // Show loading while checking authentication
  if (checkAuthLoading) {
    return (
      <div className="min-h-screen  from-blue-50 to-blue-100 flex items-center justify-center p-4">
        <div className="text-center">
          <LoadingSpinner size="large" />
          <p className="mt-4 text-gray-600">Checking authentication...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen  from-blue-50 to-blue-100 flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center space-x-3 mb-4">
            <Building className="h-12 w-12 text-blue-600" />
            <span className="text-3xl font-bold text-gray-900">
              ConstructPro
            </span>
          </div>
          <p className="text-gray-600">Construction Management Dashboard</p>
        </div>

        {/* Login Form */}
        <div className="bg-white rounded-2xl shadow-lg p-8">
          <h2 className="text-2xl font-bold text-center text-gray-900 mb-8">
            Sign in to your account
          </h2>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label
                htmlFor="email"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                Email Address *
              </label>
              <div className="relative">
                <Mail className="h-5 w-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  value={formData.email}
                  onChange={handleChange}
                  onKeyPress={handleKeyPress}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                  placeholder="Enter your email"
                  disabled={isAuthenticated || loginLoading}
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="password"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                Password *
              </label>
              <div className="relative">
                <Lock className="h-5 w-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
                <input
                  id="password"
                  name="password"
                  type="password"
                  required
                  value={formData.password}
                  onChange={handleChange}
                  onKeyPress={handleKeyPress}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                  placeholder="Enter your password"
                  disabled={isAuthenticated || loginLoading}
                />
              </div>
            </div>

            {/* Forgot Password Link */}
            <div className="text-right">
              <button
                type="button"
                onClick={() => navigate("/forgot-password")}
                className="text-sm text-blue-600 hover:text-blue-800 hover:underline transition-colors"
              >
                Forgot your password?
              </button>
            </div>

            {/* Login Button */}
            <button
              type="submit"
              disabled={loginLoading || isAuthenticated}
              className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
            >
              {loginLoading ? (
                <div className="flex items-center justify-center space-x-2">
                  <LoadingSpinner size="small" />
                  <span>Signing in...</span>
                </div>
              ) : (
                <>
                  <LogIn className="h-5 w-5" />
                  <span>Sign in</span>
                </>
              )}
            </button>
          </form>

          {/* Divider */}
          <div className="mt-6 relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-300" />
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-white text-gray-500">Or</span>
            </div>
          </div>

          {/* Register Button */}
          <button
            onClick={handleRegister}
            disabled={isAuthenticated || loginLoading}
            className="w-full mt-6 bg-white text-blue-600 py-3 px-4 rounded-lg font-medium border border-blue-600 hover:bg-blue-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <UserPlus className="h-5 w-5" />
            <span>Create new account</span>
          </button>

          {/* Demo Account Hint */}
          <div className="mt-6 p-4 bg-gray-50 rounded-lg border border-gray-200">
            <p className="text-sm text-gray-600 text-center">
              <strong>Demo Account:</strong> demo@constructpro.com / demo123
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
