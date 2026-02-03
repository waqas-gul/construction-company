import React, { useEffect } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Toaster } from "react-hot-toast";
import { useGetCurrentUserQuery } from "./store/api/authApi";
import socketService from "./services/socket";

// Pages
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Projects from "./pages/Projects";
import ProjectDetail from "./pages/ProjectDetail";
import Sites from "./pages/Sites";
import Materials from "./pages/Materials";
import Equipment from "./pages/Equipment";
import Timesheets from "./pages/Timesheets";
import Procurement from "./pages/Procurement";
import Safety from "./pages/Safety";
import Reports from "./pages/Reports";
import Settings from "./pages/Settings";



// Components
import Layout from "./components/Layout/Layout";
import ProtectedRoute from "./components/Auth/ProtectedRoute";
import LoadingSpinner from "./components/UI/LoadingSpinner";


function App() {
  const dispatch = useDispatch();
  const { isAuthenticated } = useSelector((state) => state.auth);

  // RTK Query hook for getting current user
  const {
    data: userData,
    isLoading: userLoading,
    isError: userError,
    refetch: refetchUser,
  } = useGetCurrentUserQuery(undefined, {
    skip: !localStorage.getItem("token"),
  });

  useEffect(() => {
    // Check for existing token and get user data
    const token = localStorage.getItem("token");
    if (token) {
      // RTK Query will automatically fetch the user data
      // due to the useGetCurrentUserQuery hook above
    }
  }, []);

  useEffect(() => {
    // Setup socket connection when authenticated
    if (isAuthenticated) {
      socketService.connect();
    } else {
      socketService.disconnect();
    }

    return () => {
      socketService.disconnect();
    };
  }, [isAuthenticated]);

  // Show loading spinner while checking authentication
  if (userLoading && localStorage.getItem("token")) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <LoadingSpinner size="large" />
        <p className="ml-4 text-gray-600">Loading...</p>
      </div>
    );
  }

  return (
    <div className="App">
      <Routes>
        {/* Public Routes */}
        <Route
          path="/login"
          element={isAuthenticated ? <Navigate to="/" replace /> : <Login />}
        />
        <Route
          path="/register"
          element={isAuthenticated ? <Navigate to="/" replace /> : <Register />}
        />

        {/* Protected Routes */}
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Dashboard />} />
          <Route path="projects" element={<Projects />} />
          <Route path="projects/:id" element={<ProjectDetail />} />
          <Route path="sites" element={<Sites />} />
          <Route path="materials" element={<Materials />} />
          <Route path="equipment" element={<Equipment />} />
          <Route path="timesheets" element={<Timesheets />} />
          <Route path="procurement" element={<Procurement />} />
          <Route path="safety" element={<Safety />} />
          <Route path="reports" element={<Reports />} />
          <Route path="settings" element={<Settings />} />

          
        </Route>

        {/* Catch all route */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      <Toaster
        position="top-right"
        toastOptions={{
          duration: 5000,
          style: {
            background: "#363636",
            color: "#fff",
          },
          success: {
            duration: 3000,
            iconTheme: {
              primary: "#22c55e",
              secondary: "#fff",
            },
          },
          error: {
            duration: 5000,
            iconTheme: {
              primary: "#ef4444",
              secondary: "#fff",
            },
          },
        }}
      />
    </div>
  );
}

export default App;
