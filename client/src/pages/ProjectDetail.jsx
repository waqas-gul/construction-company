import React, { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  useGetProjectQuery,
  useGetProjectProgressQuery,
} from "../store/api/projectApi";
import {
  ArrowLeft,
  Building,
  Calendar,
  DollarSign,
  MapPin,
  Users,
  FileText,
  BarChart3,
  Package,
  AlertTriangle,
  Edit,
  Share2,
  Download,
  MoreVertical,
  User,
  Mail,
  Phone,
  Target,
  Clock,
  CheckCircle,
  AlertCircle,
  PlayCircle,
  PauseCircle,
  StopCircle,
  TrendingUp,
  HardHat,
  UserCog,
  Home,
  Flag,
  CreditCard,
  PhoneCall,
  AtSign,
  UserCheck,
  Hammer,
  Shield,
  FolderOpen,
} from "lucide-react";
import LoadingSpinner from "../components/UI/LoadingSpinner";

const ProjectDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  // Use RTK Query hooks
  const { data: projectResponse, isLoading, error } = useGetProjectQuery(id);

  const { data: progressResponse, isLoading: progressLoading } =
    useGetProjectProgressQuery(id, {
      skip: !id,
    });

  const [activeTab, setActiveTab] = useState("overview");

  // Extract data from response
  const project = projectResponse?.data || projectResponse;
  const progress = progressResponse?.data || progressResponse;

  // Status configuration with yellow brand colors
  const statusConfig = {
    planning: {
      color: "bg-yellow-100 text-yellow-800 border-yellow-200",
      icon: Clock,
      label: "Planning",
      bgColor: "bg-yellow-50",
      textColor: "text-yellow-700",
    },
    active: {
      color: "bg-green-100 text-green-800 border-green-200",
      icon: PlayCircle,
      label: "Active",
      bgColor: "bg-green-50",
      textColor: "text-green-700",
    },
    "on-hold": {
      color: "bg-yellow-100 text-yellow-800 border-yellow-200",
      icon: PauseCircle,
      label: "On Hold",
      bgColor: "bg-yellow-50",
      textColor: "text-yellow-700",
    },
    completed: {
      color: "bg-gray-100 text-gray-800 border-gray-200",
      icon: CheckCircle,
      label: "Completed",
      bgColor: "bg-gray-50",
      textColor: "text-gray-700",
    },
    cancelled: {
      color: "bg-red-100 text-red-800 border-red-200",
      icon: StopCircle,
      label: "Cancelled",
      bgColor: "bg-red-50",
      textColor: "text-red-700",
    },
  };

  const priorityConfig = {
    low: {
      color: "bg-green-100 text-green-800",
      label: "Low",
      icon: TrendingUp,
    },
    medium: {
      color: "bg-yellow-100 text-yellow-800",
      label: "Medium",
      icon: AlertCircle,
    },
    high: {
      color: "bg-orange-100 text-orange-800",
      label: "High",
      icon: AlertTriangle,
    },
    critical: {
      color: "bg-red-100 text-red-800",
      label: "Critical",
      icon: AlertTriangle,
    },
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: project?.budget?.currency || "USD",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const calculateDuration = (startDate, endDate) => {
    if (!startDate || !endDate) return 0;
    const start = new Date(startDate);
    const end = new Date(endDate);
    const diffTime = Math.abs(end - start);
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  const getDaysRemaining = (endDate) => {
    const today = new Date();
    const end = new Date(endDate);
    const diffTime = end - today;
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  const getProgressColor = (progress) => {
    if (progress >= 80) return "bg-green-500";
    if (progress >= 50) return "bg-yellow-500";
    if (progress >= 25) return "bg-orange-500";
    return "bg-red-500";
  };

  const getBudgetHealth = (spent, total) => {
    const percentage = (spent / total) * 100;
    if (percentage <= 70) return { status: "healthy", color: "text-green-600" };
    if (percentage <= 90)
      return { status: "warning", color: "text-yellow-600" };
    return { status: "critical", color: "text-red-600" };
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-linear-to-br from-yellow-50 to-amber-50 flex items-center justify-center">
        <LoadingSpinner size="large" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-linear-to-br from-yellow-50 to-amber-50 flex items-center justify-center">
        <div className="text-center max-w-md mx-auto p-8">
          <AlertCircle className="h-16 w-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            Project Not Found
          </h2>
          <p className="text-gray-600 mb-6">
            {error?.data?.message ||
              "The project you're looking for doesn't exist or you don't have permission to view it."}
          </p>
          <button
            onClick={() => navigate("/projects")}
            className="inline-flex items-center px-6 py-3 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 transition-colors font-medium"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Projects
          </button>
        </div>
      </div>
    );
  }

  if (!project) {
    return null;
  }

  const statusInfo = statusConfig[project.status] || statusConfig.planning;
  const priorityInfo =
    priorityConfig[project.priority] || priorityConfig.medium;
  const StatusIcon = statusInfo.icon;
  const PriorityIcon = priorityInfo.icon;
  const duration = calculateDuration(project.startDate, project.endDate);
  const daysRemaining = getDaysRemaining(project.endDate);
  const budgetProgress = project.budget?.total
    ? Math.round((project.budget.spent / project.budget.total) * 100)
    : 0;
  const budgetHealth = getBudgetHealth(
    project.budget?.spent || 0,
    project.budget?.total || 1
  );

  const tabs = [
    { id: "overview", name: "Overview", icon: BarChart3 },
    { id: "team", name: "Team", icon: Users },
    { id: "materials", name: "Materials", icon: Package },
    { id: "costs", name: "Costs", icon: DollarSign },
    { id: "documents", name: "Documents", icon: FolderOpen },
    { id: "safety", name: "Safety", icon: Shield },
  ];

  // Render different content based on active tab
  const renderTabContent = () => {
    switch (activeTab) {
      case "overview":
        return (
          <div className="space-y-8">
            {/* Project Overview Card */}
            <div className="bg-white rounded-2xl border border-yellow-200 shadow-sm p-8">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-gray-900">
                  Project Overview
                </h2>
                <div className="flex items-center space-x-2 text-sm text-gray-600">
                  <Clock className="h-4 w-4" />
                  <span>Created {formatDate(project.createdAt)}</span>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="space-y-6">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center">
                      <FileText className="h-5 w-5 mr-2 text-yellow-600" />
                      Description
                    </h3>
                    <p className="text-gray-700 leading-relaxed bg-yellow-50 p-4 rounded-lg border border-yellow-200">
                      {project.description ||
                        "No description provided for this project."}
                    </p>
                  </div>

                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center">
                      <Target className="h-5 w-5 mr-2 text-yellow-600" />
                      Project Details
                    </h3>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div className="space-y-3">
                        <div>
                          <div className="text-gray-600 mb-1">Project Type</div>
                          <div className="font-medium text-gray-900 capitalize">
                            {project.projectType?.replace("-", " ") || "N/A"}
                          </div>
                        </div>
                        <div>
                          <div className="text-gray-600 mb-1">Duration</div>
                          <div className="font-medium text-gray-900">
                            {duration} days
                          </div>
                        </div>
                      </div>
                      <div className="space-y-3">
                        <div>
                          <div className="text-gray-600 mb-1">
                            Days Remaining
                          </div>
                          <div
                            className={`font-medium ${
                              daysRemaining < 0
                                ? "text-red-600"
                                : daysRemaining < 7
                                ? "text-yellow-600"
                                : "text-green-600"
                            }`}
                          >
                            {daysRemaining < 0
                              ? `${Math.abs(daysRemaining)} days overdue`
                              : `${daysRemaining} days left`}
                          </div>
                        </div>
                        <div>
                          <div className="text-gray-600 mb-1">Last Updated</div>
                          <div className="font-medium text-gray-900">
                            {formatDate(project.updatedAt)}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-6">
                  {/* Progress Tracking */}
                  <div className="bg-linear-to-r from-yellow-50 to-amber-50 p-6 rounded-xl border border-yellow-200">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">
                      Progress Tracking
                    </h3>
                    <div className="space-y-4">
                      <div>
                        <div className="flex justify-between text-sm text-gray-600 mb-2">
                          <span>Overall Progress</span>
                          <span className="font-semibold">
                            {project.progress || 0}%
                          </span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-3">
                          <div
                            className={`h-3 rounded-full transition-all duration-1000 ${getProgressColor(
                              project.progress || 0
                            )}`}
                            style={{ width: `${project.progress || 0}%` }}
                          />
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div className="text-center p-3 bg-white rounded-lg border border-yellow-200">
                          <div className="text-2xl font-bold text-yellow-600">
                            {project.milestones?.length || 0}
                          </div>
                          <div className="text-gray-600">Milestones</div>
                        </div>
                        <div className="text-center p-3 bg-white rounded-lg border border-yellow-200">
                          <div className="text-2xl font-bold text-yellow-600">
                            {project.sites?.length || 0}
                          </div>
                          <div className="text-gray-600">Sites</div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Budget Overview */}
                  <div className="bg-linear-to-r from-yellow-50 to-amber-50 p-6 rounded-xl border border-yellow-200">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">
                      Budget Overview
                    </h3>
                    <div className="space-y-4">
                      <div className="flex justify-between items-center">
                        <span className="text-2xl font-bold text-gray-900">
                          {formatCurrency(project.budget?.total || 0)}
                        </span>
                        <span
                          className={`text-sm font-semibold ${budgetHealth.color}`}
                        >
                          {budgetHealth.status === "healthy"
                            ? "On Track"
                            : budgetHealth.status === "warning"
                            ? "Watch"
                            : "Over Budget"}
                        </span>
                      </div>
                      <div>
                        <div className="flex justify-between text-sm text-gray-600 mb-2">
                          <span>
                            Spent: {formatCurrency(project.budget?.spent || 0)}
                          </span>
                          <span>{budgetProgress}%</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div
                            className={`h-2 rounded-full transition-all duration-1000 ${
                              budgetProgress <= 70
                                ? "bg-green-500"
                                : budgetProgress <= 90
                                ? "bg-yellow-500"
                                : "bg-red-500"
                            }`}
                            style={{ width: `${budgetProgress}%` }}
                          />
                        </div>
                      </div>
                      <div className="text-sm text-gray-600">
                        Remaining:{" "}
                        {formatCurrency(
                          (project.budget?.total || 0) -
                            (project.budget?.spent || 0)
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Client & Location Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Client Information */}
              <div className="bg-white rounded-2xl border border-yellow-200 shadow-sm p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                  <User className="h-5 w-5 mr-2 text-yellow-600" />
                  Client Information
                </h3>
                <div className="space-y-4">
                  <div className="flex items-center space-x-3 p-4 bg-yellow-50 rounded-lg border border-yellow-200">
                    <Building className="h-5 w-5 text-yellow-600" />
                    <div>
                      <div className="text-lg font-semibold text-yellow-900">
                        {project.client}
                      </div>
                      <div className="text-sm text-yellow-700">
                        Client Organization
                      </div>
                    </div>
                  </div>

                  {project.clientContact && (
                    <div className="space-y-3">
                      <h4 className="text-sm font-medium text-gray-700">
                        Contact Person
                      </h4>
                      {project.clientContact.name && (
                        <div className="flex items-center space-x-3 text-sm">
                          <UserCheck className="h-4 w-4 text-gray-400" />
                          <span className="text-gray-900">
                            {project.clientContact.name}
                          </span>
                        </div>
                      )}
                      {project.clientContact.email && (
                        <div className="flex items-center space-x-3 text-sm">
                          <AtSign className="h-4 w-4 text-gray-400" />
                          <span className="text-gray-900">
                            {project.clientContact.email}
                          </span>
                        </div>
                      )}
                      {project.clientContact.phone && (
                        <div className="flex items-center space-x-3 text-sm">
                          <PhoneCall className="h-4 w-4 text-gray-400" />
                          <span className="text-gray-900">
                            {project.clientContact.phone}
                          </span>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Location Information */}
              <div className="bg-white rounded-2xl border border-yellow-200 shadow-sm p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                  <MapPin className="h-5 w-5 mr-2 text-yellow-600" />
                  Location Details
                </h3>
                <div className="space-y-4">
                  <div className="flex items-start space-x-3 p-4 bg-yellow-50 rounded-lg">
                    <Home className="h-5 w-5 text-yellow-600 mt-0.5" />
                    <div>
                      <div className="text-sm font-medium text-gray-900">
                        {project.location?.address || "Address not specified"}
                      </div>
                      <div className="text-sm text-gray-600">
                        Primary Address
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div className="space-y-2">
                      <div>
                        <div className="text-gray-600">City</div>
                        <div className="font-medium text-gray-900">
                          {project.location?.city || "N/A"}
                        </div>
                      </div>
                      <div>
                        <div className="text-gray-600">State/Province</div>
                        <div className="font-medium text-gray-900">
                          {project.location?.state || "N/A"}
                        </div>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <div>
                        <div className="text-gray-600">Country</div>
                        <div className="font-medium text-gray-900">
                          {project.location?.country || "N/A"}
                        </div>
                      </div>
                      {project.location?.coordinates && (
                        <div>
                          <div className="text-gray-600">Coordinates</div>
                          <div className="font-medium text-gray-900 text-xs">
                            {project.location.coordinates.lat},{" "}
                            {project.location.coordinates.lng}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {project.sites && project.sites.length > 0 && (
                    <div>
                      <h4 className="text-sm font-medium text-gray-700 mb-2">
                        Project Sites
                      </h4>
                      <div className="space-y-2">
                        {project.sites.map((site, index) => (
                          <div
                            key={index}
                            className="flex items-center space-x-2 text-sm p-2 bg-yellow-50 rounded"
                          >
                            <Flag className="h-3 w-3 text-yellow-600" />
                            <span className="font-medium">{site.name}</span>
                            <span className="text-gray-500">
                              - {site.location}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        );

      case "team":
        return (
          <div className="bg-white rounded-2xl border border-yellow-200 shadow-sm p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <Users className="h-5 w-5 mr-2 text-yellow-600" />
              Team Information
            </h3>
            <div className="space-y-6">
              <div>
                <h4 className="text-sm font-medium text-gray-700 mb-3">
                  Project Managers
                </h4>
                <div className="space-y-3">
                  {project.managers && project.managers.length > 0 ? (
                    project.managers.map((manager, index) => (
                      <div
                        key={index}
                        className="flex items-center space-x-3 p-4 bg-yellow-50 rounded-lg border border-yellow-200"
                      >
                        <div className="w-10 h-10 bg-yellow-100 rounded-full flex items-center justify-center">
                          <UserCog className="h-5 w-5 text-yellow-600" />
                        </div>
                        <div className="flex-1">
                          <div className="text-sm font-medium text-gray-900">
                            {typeof manager === "object"
                              ? manager.name
                              : "Manager"}
                          </div>
                          <div className="text-xs text-gray-500">
                            Project Manager
                          </div>
                        </div>
                        <div className="text-xs text-gray-500">
                          {typeof manager === "object" ? manager.email : ""}
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-sm text-gray-500 italic p-4 bg-yellow-50 rounded-lg text-center">
                      No managers assigned to this project
                    </div>
                  )}
                </div>
              </div>

              <div>
                <h4 className="text-sm font-medium text-gray-700 mb-3">
                  Workers
                </h4>
                <div className="space-y-3">
                  {project.workers && project.workers.length > 0 ? (
                    project.workers.map((worker, index) => (
                      <div
                        key={index}
                        className="flex items-center space-x-3 p-4 bg-yellow-50 rounded-lg border border-yellow-200"
                      >
                        <div className="w-10 h-10 bg-yellow-100 rounded-full flex items-center justify-center">
                          <HardHat className="h-5 w-5 text-yellow-600" />
                        </div>
                        <div className="flex-1">
                          <div className="text-sm font-medium text-gray-900">
                            {typeof worker.worker === "object"
                              ? worker.worker.name
                              : "Worker"}
                          </div>
                          <div className="text-xs text-gray-500">
                            {worker.role || "Worker"}
                          </div>
                        </div>
                        <div className="flex items-center space-x-4">
                          <div
                            className={`text-xs px-2 py-1 rounded-full ${
                              worker.isActive
                                ? "bg-green-100 text-green-800"
                                : "bg-gray-100 text-gray-800"
                            }`}
                          >
                            {worker.isActive ? "Active" : "Inactive"}
                          </div>
                          <div className="text-xs text-gray-500">
                            Since{" "}
                            {worker.startDate
                              ? formatDate(worker.startDate)
                              : "N/A"}
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-sm text-gray-500 italic p-4 bg-yellow-50 rounded-lg text-center">
                      No workers assigned to this project
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        );

      case "materials":
        return (
          <div className="bg-white rounded-2xl border border-yellow-200 shadow-sm p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <Hammer className="h-5 w-5 mr-2 text-yellow-600" />
              Materials & Equipment
            </h3>
            <div className="text-center py-12">
              <Package className="h-16 w-16 text-yellow-400 mx-auto mb-4" />
              <h4 className="text-lg font-medium text-gray-900 mb-2">
                Materials Management
              </h4>
              <p className="text-gray-600 mb-6">
                Materials and equipment information will be displayed here.
              </p>
              <button className="inline-flex items-center px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 transition-colors">
                <Package className="h-4 w-4 mr-2" />
                Manage Materials
              </button>
            </div>
          </div>
        );

      case "costs":
        return (
          <div className="bg-white rounded-2xl border border-yellow-200 shadow-sm p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <CreditCard className="h-5 w-5 mr-2 text-yellow-600" />
              Cost Breakdown
            </h3>
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="flex justify-between items-center p-4 bg-yellow-50 rounded-lg border border-yellow-200">
                    <span className="text-sm font-medium text-gray-700">
                      Total Budget
                    </span>
                    <span className="text-lg font-bold text-gray-900">
                      {formatCurrency(project.budget?.total || 0)}
                    </span>
                  </div>
                  <div className="flex justify-between items-center p-4 bg-green-50 rounded-lg border border-green-200">
                    <span className="text-sm font-medium text-green-700">
                      Amount Spent
                    </span>
                    <span className="text-lg font-bold text-green-700">
                      {formatCurrency(project.budget?.spent || 0)}
                    </span>
                  </div>
                  <div className="flex justify-between items-center p-4 bg-blue-50 rounded-lg border border-blue-200">
                    <span className="text-sm font-medium text-blue-700">
                      Remaining Budget
                    </span>
                    <span className="text-lg font-bold text-blue-700">
                      {formatCurrency(
                        (project.budget?.total || 0) -
                          (project.budget?.spent || 0)
                      )}
                    </span>
                  </div>
                  <div className="flex justify-between items-center p-4 bg-orange-50 rounded-lg border border-orange-200">
                    <span className="text-sm font-medium text-orange-700">
                      Contingency Fund
                    </span>
                    <span className="text-lg font-bold text-orange-700">
                      {formatCurrency(project.budget?.contingency || 0)}
                    </span>
                  </div>
                </div>
                <div className="space-y-4">
                  <div className="p-4 bg-linear-to-r from-yellow-50 to-amber-50 rounded-lg border border-yellow-200">
                    <h4 className="text-sm font-medium text-gray-700 mb-3">
                      Budget Utilization
                    </h4>
                    <div className="text-center">
                      <div className="text-3xl font-bold text-yellow-600 mb-2">
                        {(
                          (project.budget?.spent / project.budget?.total) *
                            100 || 0
                        ).toFixed(1)}
                        %
                      </div>
                      <div className="text-sm text-gray-600">
                        of total budget utilized
                      </div>
                    </div>
                  </div>
                  <div className="p-4 bg-yellow-50 rounded-lg border border-yellow-200">
                    <h4 className="text-sm font-medium text-gray-700 mb-2">
                      Daily Burn Rate
                    </h4>
                    <div className="text-lg font-bold text-gray-900">
                      {formatCurrency(
                        (project.budget?.spent || 0) / Math.max(duration, 1)
                      )}
                    </div>
                    <div className="text-sm text-gray-600">per day</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );

      case "documents":
        return (
          <div className="bg-white rounded-2xl border border-yellow-200 shadow-sm p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <FolderOpen className="h-5 w-5 mr-2 text-yellow-600" />
              Project Documents
            </h3>
            {project.attachments && project.attachments.length > 0 ? (
              <div className="space-y-3">
                {project.attachments.map((attachment, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-4 bg-yellow-50 rounded-lg border border-yellow-200"
                  >
                    <div className="flex items-center space-x-3">
                      <FileText className="h-5 w-5 text-yellow-600" />
                      <div>
                        <div className="text-sm font-medium text-gray-900">
                          {attachment.originalName}
                        </div>
                        <div className="text-xs text-gray-600">
                          Uploaded{" "}
                          {attachment.uploadedAt
                            ? formatDate(attachment.uploadedAt)
                            : "Unknown date"}
                        </div>
                      </div>
                    </div>
                    <a
                      href={attachment.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center px-3 py-1 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 transition-colors text-sm"
                    >
                      Download
                    </a>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <FileText className="h-16 w-16 text-yellow-400 mx-auto mb-4" />
                <h4 className="text-lg font-medium text-gray-900 mb-2">
                  No Documents
                </h4>
                <p className="text-gray-600 mb-6">
                  No documents have been uploaded for this project yet.
                </p>
                <button className="inline-flex items-center px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 transition-colors">
                  <FileText className="h-4 w-4 mr-2" />
                  Upload Document
                </button>
              </div>
            )}
          </div>
        );

      case "safety":
        return (
          <div className="bg-white rounded-2xl border border-yellow-200 shadow-sm p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <Shield className="h-5 w-5 mr-2 text-yellow-600" />
              Safety Information
            </h3>
            <div className="text-center py-12">
              <Shield className="h-16 w-16 text-yellow-400 mx-auto mb-4" />
              <h4 className="text-lg font-medium text-gray-900 mb-2">
                Safety Management
              </h4>
              <p className="text-gray-600 mb-6">
                Safety reports, incidents, and compliance information will be
                displayed here.
              </p>
              <button className="inline-flex items-center px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 transition-colors">
                <Shield className="h-4 w-4 mr-2" />
                View Safety Reports
              </button>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-linear-to-br from-yellow-50 to-amber-50">
      {/* Header */}
      <div className="bg-white border-b border-yellow-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="py-6">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center space-x-4">
                <button
                  onClick={() => navigate("/projects")}
                  className="p-2 hover:bg-yellow-100 rounded-lg transition-colors duration-200"
                >
                  <ArrowLeft className="h-5 w-5 text-yellow-600" />
                </button>
                <div className="flex items-center space-x-4">
                  <div className="p-3 bg-yellow-50 rounded-xl">
                    <Building className="h-6 w-6 text-yellow-600" />
                  </div>
                  <div>
                    <h1 className="text-2xl font-bold text-gray-900">
                      {project.name}
                    </h1>
                    <p className="text-gray-600 mt-1 flex items-center">
                      <span className="bg-yellow-100 px-2 py-1 rounded text-sm font-mono mr-2">
                        {project.code}
                      </span>
                      <span className="flex items-center text-sm">
                        <MapPin className="h-3 w-3 mr-1 text-yellow-600" />
                        {project.location?.city || "Location not specified"}
                      </span>
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex items-center space-x-3">
                <button className="flex items-center space-x-2 px-4 py-2 border border-yellow-300 text-yellow-700 rounded-lg hover:bg-yellow-50 transition-colors duration-200 font-medium">
                  <Share2 className="h-4 w-4" />
                  <span>Share</span>
                </button>
                <button className="flex items-center space-x-2 px-4 py-2 border border-yellow-300 text-yellow-700 rounded-lg hover:bg-yellow-50 transition-colors duration-200 font-medium">
                  <Download className="h-4 w-4" />
                  <span>Export</span>
                </button>
                <button
                  onClick={() => navigate(`/projects/${project._id}/edit`)}
                  className="flex items-center space-x-2 px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 transition-colors duration-200 font-medium"
                >
                  <Edit className="h-4 w-4" />
                  <span>Edit Project</span>
                </button>
                <div className="relative">
                  <button className="p-2 hover:bg-yellow-100 rounded-lg transition-colors duration-200">
                    <MoreVertical className="h-5 w-5 text-yellow-600" />
                  </button>
                </div>
              </div>
            </div>

            {/* Status Bar */}
            <div className="flex items-center justify-between p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
              <div className="flex items-center space-x-6">
                <div className="flex items-center space-x-2">
                  <StatusIcon className={`h-5 w-5 ${statusInfo.textColor}`} />
                  <span
                    className={`px-3 py-1 rounded-full text-sm font-medium ${statusInfo.color}`}
                  >
                    {statusInfo.label}
                  </span>
                </div>
                <div className="flex items-center space-x-2">
                  <PriorityIcon className="h-4 w-4 text-yellow-600" />
                  <span
                    className={`px-3 py-1 rounded-full text-sm font-medium ${priorityInfo.color}`}
                  >
                    {priorityInfo.label} Priority
                  </span>
                </div>
                <div className="flex items-center space-x-2 text-sm text-gray-600">
                  <Calendar className="h-4 w-4 text-yellow-600" />
                  <span>
                    {formatDate(project.startDate)} -{" "}
                    {formatDate(project.endDate)}
                  </span>
                </div>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold text-gray-900">
                  {project.progress || 0}%
                </div>
                <div className="text-sm text-gray-600">Complete</div>
              </div>
            </div>

            {/* Tabs */}
            <div className="mt-6">
              <nav className="flex space-x-8 border-b border-yellow-200">
                {tabs.map((tab) => {
                  const TabIcon = tab.icon;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`flex items-center space-x-2 py-4 px-1 border-b-2 font-medium text-sm transition-colors duration-200 ${
                        activeTab === tab.id
                          ? "border-yellow-500 text-yellow-600"
                          : "border-transparent text-gray-500 hover:text-yellow-700 hover:border-yellow-300"
                      }`}
                    >
                      <TabIcon className="h-4 w-4" />
                      <span>{tab.name}</span>
                    </button>
                  );
                })}
              </nav>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Main Content Area */}
          <div className="lg:col-span-3">{renderTabContent()}</div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Timeline Card */}
            <div className="bg-white rounded-2xl border border-yellow-200 shadow-sm p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <Calendar className="h-5 w-5 mr-2 text-yellow-600" />
                Project Timeline
              </h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-yellow-50 rounded-lg border border-yellow-200">
                  <div className="text-center flex-1">
                    <div className="text-sm font-medium text-yellow-900">
                      Start Date
                    </div>
                    <div className="text-lg font-semibold text-yellow-700">
                      {formatDate(project.startDate)}
                    </div>
                  </div>
                  <div className="w-8 h-0.5 bg-yellow-300 mx-2"></div>
                  <div className="text-center flex-1">
                    <div className="text-sm font-medium text-green-900">
                      End Date
                    </div>
                    <div className="text-lg font-semibold text-green-700">
                      {formatDate(project.endDate)}
                    </div>
                  </div>
                </div>
                <div className="text-center p-3 bg-yellow-50 rounded-lg">
                  <div className="text-2xl font-bold text-gray-900">
                    {duration}
                  </div>
                  <div className="text-sm text-gray-600">
                    Total Duration (Days)
                  </div>
                </div>
                <div
                  className={`text-center p-3 rounded-lg border ${
                    daysRemaining < 0
                      ? "bg-red-50 border-red-200 text-red-800"
                      : daysRemaining < 7
                      ? "bg-yellow-50 border-yellow-200 text-yellow-800"
                      : "bg-green-50 border-green-200 text-green-800"
                  }`}
                >
                  <div className="text-lg font-semibold">
                    {daysRemaining < 0
                      ? `${Math.abs(daysRemaining)} days overdue`
                      : `${daysRemaining} days remaining`}
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Stats */}
            <div className="bg-white rounded-2xl border border-yellow-200 shadow-sm p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Quick Stats
              </h3>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="text-center p-3 bg-yellow-50 rounded-lg border border-yellow-200">
                  <div className="text-xl font-bold text-yellow-600">
                    {project.managers?.length || 0}
                  </div>
                  <div className="text-gray-600">Managers</div>
                </div>
                <div className="text-center p-3 bg-yellow-50 rounded-lg border border-yellow-200">
                  <div className="text-xl font-bold text-yellow-600">
                    {project.workers?.length || 0}
                  </div>
                  <div className="text-gray-600">Workers</div>
                </div>
                <div className="text-center p-3 bg-yellow-50 rounded-lg border border-yellow-200">
                  <div className="text-xl font-bold text-yellow-600">
                    {project.milestones?.length || 0}
                  </div>
                  <div className="text-gray-600">Milestones</div>
                </div>
                <div className="text-center p-3 bg-yellow-50 rounded-lg border border-yellow-200">
                  <div className="text-xl font-bold text-yellow-600">
                    {project.attachments?.length || 0}
                  </div>
                  <div className="text-gray-600">Files</div>
                </div>
              </div>
            </div>

            {/* Project Actions */}
            <div className="bg-white rounded-2xl border border-yellow-200 shadow-sm p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Quick Actions
              </h3>
              <div className="space-y-3">
                <button
                  onClick={() => navigate(`/projects/${project._id}/edit`)}
                  className="w-full flex items-center justify-center space-x-2 px-4 py-3 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 transition-colors duration-200 font-medium"
                >
                  <Edit className="h-4 w-4" />
                  <span>Edit Project</span>
                </button>
                <button className="w-full flex items-center justify-center space-x-2 px-4 py-3 border border-yellow-300 text-yellow-700 rounded-lg hover:bg-yellow-50 transition-colors duration-200 font-medium">
                  <FileText className="h-4 w-4" />
                  <span>Generate Report</span>
                </button>
                <button className="w-full flex items-center justify-center space-x-2 px-4 py-3 border border-yellow-300 text-yellow-700 rounded-lg hover:bg-yellow-50 transition-colors duration-200 font-medium">
                  <Download className="h-4 w-4" />
                  <span>Export Data</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProjectDetail;
