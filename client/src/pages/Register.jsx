import React, { useState, useEffect, useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { Building, Mail, Lock, User, ArrowLeft, UserPlus } from "lucide-react";
import { clearError } from "../store/slices/authSlice";
import { useRegisterMutation } from "../store/api/authApi";
import LoadingSpinner from "../components/UI/LoadingSpinner";
import Swal from "sweetalert2";

const Register = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  // RTK Query hook
  const [register, { isLoading: registerLoading, error: registerError }] =
    useRegisterMutation();

  const { isAuthenticated, error: authError } = useSelector(
    (state) => state.auth
  );

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    role: "worker",
    phone: "",
    department: "",
  });

  // Create stable callback functions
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

  useEffect(() => {
    if (isAuthenticated) {
      navigate("/", { replace: true });
    }
  }, [isAuthenticated, navigate]);

  useEffect(() => {
    dispatch(clearError());
  }, [dispatch]);

  // Show SweetAlert for errors - FIXED VERSION
  useEffect(() => {
    const error = registerError || authError;
    if (error) {
      let errorMessage = "Registration failed. Please try again.";
      let isUserExists = false;

      // Handle different error formats
      if (typeof error === "string") {
        errorMessage = error;
      } else if (error.data) {
        if (error.data.message) {
          errorMessage = error.data.message;
        } else if (error.data.error) {
          errorMessage = error.data.error;
        } else if (error.data.errors) {
          errorMessage = Array.isArray(error.data.errors)
            ? error.data.errors.join(", ")
            : error.data.errors;
        } else if (typeof error.data === "string") {
          errorMessage = error.data;
        }
      } else if (error.message) {
        errorMessage = error.message;
      }

      // Check for user exists by status code OR message content
      const lowerCaseMessage = errorMessage.toLowerCase();
      isUserExists =
        error.status === 409 ||
        lowerCaseMessage.includes("already exists") ||
        lowerCaseMessage.includes("user exists") ||
        lowerCaseMessage.includes("email exists") ||
        lowerCaseMessage.includes("account exists");

      if (isUserExists) {
        // Clear email field only for user exists error
        setFormData((prev) => ({
          ...prev,
          email: "",
        }));

        showErrorAlert(
          "Email Already Registered",
          "This email address is already associated with an account. Please use a different email or try logging in.",
          {
            showCancelButton: true,
            confirmButtonText: "Try Different Email",
            cancelButtonText: "Go to Login",
          }
        ).then((result) => {
          if (result.isDismissed) {
            navigate("/login");
          }
        });
      } else if (error.status === 400) {
        showErrorAlert("Invalid Information", errorMessage);
      } else {
        showErrorAlert("Registration Failed", errorMessage);
      }
    }
  }, [registerError, authError, showErrorAlert, navigate]); // Add showErrorAlert to dependencies

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
    if (registerError || authError) {
      dispatch(clearError());
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter") {
      handleSubmit(e);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Basic client-side validation
    if (!formData.name.trim()) {
      showWarningAlert("Missing Information", "Please enter your full name.");
      return;
    }

    if (!formData.email.trim()) {
      showWarningAlert(
        "Missing Information",
        "Please enter your email address."
      );
      return;
    }

    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      showWarningAlert("Invalid Email", "Please enter a valid email address.");
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      showErrorAlert(
        "Password Mismatch",
        "Passwords do not match! Please make sure both passwords are identical."
      );
      return;
    }

    if (formData.password.length < 6) {
      showWarningAlert(
        "Weak Password",
        "Password must be at least 6 characters long for security."
      );
      return;
    }

    // Prepare data for submission
    const submitData = {
      name: formData.name.trim(),
      email: formData.email.trim().toLowerCase(),
      password: formData.password,
      role: formData.role,
      phone: formData.phone.trim(),
      department: formData.department.trim(),
    };

    try {
      const result = await register(submitData).unwrap();
      if (result.success) {
        await showSuccessAlert(
          "Registration Successful!",
          "Your account has been created successfully.",
          { confirmButtonText: "Continue to Dashboard" }
        );
      }
    } catch (error) {
      // Error is already handled in the useEffect above
    }
  };

  const handleBackToLogin = () => {
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
      <div className="max-w-4xl w-full">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center space-x-3 mb-4">
            <Building className="h-12 w-12 text-blue-600" />
            <span className="text-3xl font-bold text-gray-900">
              ConstructPro
            </span>
          </div>
          <p className="text-gray-600">Create your account</p>
        </div>

        {/* Register Form */}
        <div className="bg-white rounded-lg shadow-md p-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900">Sign up</h2>
            <button
              onClick={handleBackToLogin}
              className="flex items-center space-x-2 text-gray-600 hover:text-gray-900"
            >
              <ArrowLeft className="h-4 w-4" />
              <span className="text-sm">Back to login</span>
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Personal Information Section */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Personal Information
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="col-span-2 md:col-span-1">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Full Name *
                  </label>
                  <div className="relative">
                    <User className="h-5 w-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
                    <input
                      name="name"
                      type="text"
                      required
                      value={formData.name}
                      onChange={handleChange}
                      onKeyPress={handleKeyPress}
                      className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Enter your full name"
                      disabled={registerLoading}
                    />
                  </div>
                </div>

                <div className="col-span-2 md:col-span-1">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Email Address *
                  </label>
                  <div className="relative">
                    <Mail className="h-5 w-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
                    <input
                      name="email"
                      type="email"
                      required
                      value={formData.email}
                      onChange={handleChange}
                      onKeyPress={handleKeyPress}
                      className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Enter your email"
                      disabled={registerLoading}
                    />
                  </div>
                </div>

                <div className="col-span-2 md:col-span-1">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Phone Number
                  </label>
                  <input
                    name="phone"
                    type="tel"
                    value={formData.phone}
                    onChange={handleChange}
                    onKeyPress={handleKeyPress}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Enter your phone number"
                    disabled={registerLoading}
                  />
                </div>

                <div className="col-span-2 md:col-span-1">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Department
                  </label>
                  <input
                    name="department"
                    type="text"
                    value={formData.department}
                    onChange={handleChange}
                    onKeyPress={handleKeyPress}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Enter your department"
                    disabled={registerLoading}
                  />
                </div>
              </div>
            </div>

            {/* Account Information Section */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Account Information
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="col-span-2 md:col-span-1">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Role *
                  </label>
                  <select
                    name="role"
                    value={formData.role}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    disabled={registerLoading}
                  >
                    <option value="worker">Worker</option>
                    <option value="foreman">Foreman</option>
                    <option value="engineer">Engineer</option>
                    <option value="manager">Manager</option>
                    <option value="procurement">Procurement</option>
                    <option value="accountant">Accountant</option>
                  </select>
                </div>

                <div className="hidden md:block"></div>

                <div className="col-span-2 md:col-span-1">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Password *
                  </label>
                  <div className="relative">
                    <Lock className="h-5 w-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
                    <input
                      name="password"
                      type="password"
                      required
                      value={formData.password}
                      onChange={handleChange}
                      onKeyPress={handleKeyPress}
                      className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Enter your password (min. 6 characters)"
                      disabled={registerLoading}
                    />
                  </div>
                </div>

                <div className="col-span-2 md:col-span-1">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Confirm Password *
                  </label>
                  <div className="relative">
                    <Lock className="h-5 w-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
                    <input
                      name="confirmPassword"
                      type="password"
                      required
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      onKeyPress={handleKeyPress}
                      className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Confirm your password"
                      disabled={registerLoading}
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-4">
              <button
                type="submit"
                disabled={registerLoading}
                className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
              >
                {registerLoading ? (
                  <div className="flex items-center justify-center space-x-2">
                    <LoadingSpinner size="small" />
                    <span>Creating account...</span>
                  </div>
                ) : (
                  <>
                    <UserPlus className="h-5 w-5" />
                    <span>Create account</span>
                  </>
                )}
              </button>
            </div>
          </form>

          <div className="mt-6 relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-300" />
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-white text-gray-500">Or</span>
            </div>
          </div>

          <button
            onClick={handleBackToLogin}
            disabled={registerLoading}
            className="w-full mt-6 bg-white text-blue-600 py-3 px-4 rounded-lg font-medium border border-blue-600 hover:bg-blue-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <ArrowLeft className="h-5 w-5" />
            <span>Back to login</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default Register;
