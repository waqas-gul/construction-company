// components/Projects/ProjectCard.jsx
import React from "react";
import { Link } from "react-router-dom";
import {
  Calendar,
  Users,
  MapPin,
  Edit,
  Trash2,
  Eye,
  Clock,
  TrendingUp,
  CheckCircle,
  AlertTriangle,
  X,
  DollarSign,
  Target,
  User,
} from "lucide-react";

const ProjectCard = React.memo(({ project, onEdit, onDelete, canEdit }) => {
  const getStatusConfig = (status) => {
    const configs = {
      planning: {
        color: "bg-blue-500",
        gradient: "from-blue-500 to-blue-600",
        text: "text-blue-700",
        bg: "bg-blue-50",
        icon: Clock,
      },
      active: {
        color: "bg-green-500",
        gradient: "from-green-500 to-green-600",
        text: "text-green-700",
        bg: "bg-green-50",
        icon: TrendingUp,
      },
      "on-hold": {
        color: "bg-yellow-500",
        gradient: "from-yellow-500 to-yellow-600",
        text: "text-yellow-700",
        bg: "bg-yellow-50",
        icon: AlertTriangle,
      },
      completed: {
        color: "bg-gray-500",
        gradient: "from-gray-500 to-gray-600",
        text: "text-gray-700",
        bg: "bg-gray-50",
        icon: CheckCircle,
      },
      cancelled: {
        color: "bg-red-500",
        gradient: "from-red-500 to-red-600",
        text: "text-red-700",
        bg: "bg-red-50",
        icon: X,
      },
    };
    return configs[status] || configs.planning;
  };

  const getPriorityConfig = (priority) => {
    const configs = {
      high: {
        color: "bg-red-100 text-red-800 border-red-200",
        dot: "bg-red-400",
      },
      medium: {
        color: "bg-yellow-100 text-yellow-800 border-yellow-200",
        dot: "bg-yellow-400",
      },
      low: {
        color: "bg-blue-100 text-blue-800 border-blue-200",
        dot: "bg-blue-400",
      },
    };
    return configs[priority] || configs.low;
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const calculateBudgetProgress = (project) => {
    return Math.round((project.budget.spent / project.budget.total) * 100);
  };

  const statusConfig = getStatusConfig(project.status);
  const priorityConfig = getPriorityConfig(project.priority);
  const StatusIcon = statusConfig.icon;
  const budgetProgress = calculateBudgetProgress(project);

  return (
    <div className="group relative">
      {/* Card Container */}
      <div className="bg-white rounded-2xl border shadow-yellow-200 border-yellow-100 hover:border-yellow-200 hover:shadow-2xl transition-all duration-500 overflow-hidden group-hover:shadow-xl transform group-hover:-translate-y-2">
        {/* Header with Gradient */}
        <div
          className={`relative h-32 bg-linear-to-r ${statusConfig.gradient}`}
        >
          {/* Pattern Overlay */}
          <div className="absolute inset-0 bg-black/10"></div>

          {/* Status Badge */}
          <div className="absolute top-4 left-4">
            <div
              className={`flex items-center space-x-2 px-3 py-1.5 rounded-full backdrop-blur-sm bg-yellow-100/50`}
            >
              <StatusIcon className="h-4 w-4 text-white" />
              <span className="text-white text-sm font-medium capitalize">
                {project.status.replace("-", " ")}
              </span>
            </div>
          </div>

          {/* Priority Badge */}
          <div className="absolute top-4 right-4">
            <div
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-full border ${priorityConfig.color}`}
            >
              <div className={`w-2 h-2 rounded-full ${priorityConfig.dot}`} />
              <span className="text-xs font-semibold capitalize">
                {project.priority}
              </span>
            </div>
          </div>

          {/* Project Code */}
          <div className="absolute bottom-4 left-4">
            <span className="text-yellow-300/90 text-sm font-medium bg-yellow-300/10 px-2 py-1 rounded">
              {project.code}
            </span>
          </div>
        </div>

        {/* Content */}
        <div className="p-6">
          {/* Project Title and Client */}
          <div className="mb-4">
            <h3 className="text-xl font-bold text-yellow-900 mb-2 line-clamp-2 group-hover:text-yellow-600 transition-colors">
              {project.name}
            </h3>
            <div className="flex items-center space-x-2 text-yellow-600">
              <User className="h-4 w-4" />
              <span className="text-sm font-medium">{project.client}</span>
            </div>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-2 gap-4 mb-6">
            <div className="text-center p-3 bg-yellow-50 rounded-lg">
              <div className="flex items-center justify-center space-x-1 mb-1">
                <Target className="h-4 w-4 text-yellow-600" />
                <span className="text-sm font-semibold text-yellow-900">
                  {project.progress || 0}%
                </span>
              </div>
              <span className="text-xs text-yellow-500">Progress</span>
            </div>
            <div className="text-center p-3 bg-yellow-50 rounded-lg">
              <div className="flex items-center justify-center space-x-1 mb-1">
                <DollarSign className="h-4 w-4 text-green-600" />
                <span className="text-sm font-semibold text-yellow-900">
                  {budgetProgress}%
                </span>
              </div>
              <span className="text-xs text-yellow-500">Budget</span>
            </div>
            <div className="text-center p-3 bg-yellow-50 rounded-lg">
              <div className="flex items-center justify-center space-x-1 mb-1">
                <Users className="h-4 w-4 text-blue-600" />
                <span className="text-sm font-semibold text-yellow-900">
                  {project.team?.length || 0}
                </span>
              </div>
              <span className="text-xs text-yellow-500">Team</span>
            </div>
            <div className="text-center p-3 bg-yellow-50 rounded-lg">
              <div className="flex items-center justify-center space-x-1 mb-1">
                <MapPin className="h-4 w-4 text-orange-600" />
                <span className="text-sm font-semibold text-yellow-900 truncate">
                  {project.location?.city?.substring(0, 3) || "N/A"}
                </span>
              </div>
              <span className="text-xs text-yellow-500">Location</span>
            </div>
          </div>

          {/* Progress Bars */}
          <div className="space-y-4">
            {/* Project Progress */}
            <div>
              <div className="flex justify-between text-sm text-yellow-600 mb-2">
                <span>Project Progress</span>
                <span className="font-semibold">{project.progress || 0}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2.5 overflow-hidden">
                <div
                  className={`h-2.5 rounded-full transition-all duration-1000 ease-out ${
                    (project.progress || 0) >= 90
                      ? "bg-linear-to-r from-green-500 to-green-600"
                      : (project.progress || 0) >= 70
                      ? "bg-linear-to-r from-primary-500 to-primary-600"
                      : (project.progress || 0) >= 50
                      ? "bg-linear-to-r from-yellow-500 to-yellow-600"
                      : "bg-linear-to-r from-red-500 to-red-600"
                  }`}
                  style={{ width: `${project.progress || 0}%` }}
                />
              </div>
            </div>

            {/* Budget Progress */}
            <div>
              <div className="flex justify-between text-sm text-yellow-600 mb-2">
                <span>Budget Usage</span>
                <span className="font-semibold">{budgetProgress}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2.5 overflow-hidden">
                <div
                  className={`h-2.5 rounded-full transition-all duration-1000 ease-out ${
                    budgetProgress <= 80
                      ? "bg-linear-to-r from-green-500 to-green-600"
                      : budgetProgress <= 95
                      ? "bg-linear-to-r from-yellow-500 to-yellow-600"
                      : "bg-linear-to-r from-red-500 to-red-600"
                  }`}
                  style={{ width: `${budgetProgress}%` }}
                />
              </div>
              <div className="flex justify-between text-xs text-yellow-500 mt-2">
                <span>Spent: {formatCurrency(project.budget?.spent || 0)}</span>
                <span>Total: {formatCurrency(project.budget?.total || 0)}</span>
              </div>
            </div>
          </div>

          {/* Timeline */}
          <div className="mt-6 pt-4 border-t border-yellow-100">
            <div className="flex items-center justify-between text-sm text-yellow-600">
              <div className="flex items-center space-x-2">
                <Calendar className="h-4 w-4 text-yellow-400" />
                <span className="font-medium">
                  {project.startDate
                    ? new Date(project.startDate).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                      })
                    : "N/A"}
                </span>
              </div>
              <div className="flex-1 h-px bg-yellow-200 mx-3"></div>
              <div className="flex items-center space-x-2">
                <Calendar className="h-4 w-4 text-yellow-400" />
                <span className="font-medium">
                  {project.endDate
                    ? new Date(project.endDate).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                      })
                    : "N/A"}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Enhanced Action Buttons */}
        <div className="px-6 py-4 bg-linear-to-r from-yellow-50 to-yellow-100 border-t border-yellow-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-1 text-yellow-500">
              <span className="text-xs">Last updated:</span>
              <span className="text-xs font-medium">
                {project.updatedAt
                  ? new Date(project.updatedAt).toLocaleDateString()
                  : "Recently"}
              </span>
            </div>

            <div className="flex items-center space-x-2">
              {/* View Button */}
              <Link
                to={`/projects/${project._id}`}
                className="flex items-center space-x-2 px-4 py-2.5 bg-white text-yellow-700 rounded-xl border border-yellow-300 hover:border-yellow-300 hover:text-yellow-600 hover:bg-yellow-50 shadow-yellow-200 hover:shadow-lg transition-all duration-300 hover:scale-105 group/btn"
              >
                <Eye className="h-4 w-4 transition-transform group-hover/btn:scale-110" />
                <span className="font-semibold text-sm">View</span>
              </Link>

              {canEdit && (
                <>
                  {/* Edit Button */}
                  <button
                    onClick={() => onEdit(project)}
                    className="flex items-center space-x-2 px-4 py-2.5 bg-white hover:bg-blue-50 shadow-blue-200 text-blue-600 rounded-xl border border-blue-200 hover:border-blue-300 hover:text-blue-700 hover:shadow-lg transition-all duration-300 hover:scale-105 group/btn"
                  >
                    <Edit className="h-4 w-4 transition-transform group-hover/btn:scale-110" />
                    <span className="font-semibold text-sm">Edit</span>
                  </button>

                  {/* Delete Button */}
                  <button
                    onClick={() => onDelete(project)}
                    className="flex items-center space-x-2 px-4 py-2.5 shadow-red-200 hover:bg-red-50 bg-white text-red-600 rounded-xl border border-red-200 hover:border-red-300 hover:text-red-700 hover:shadow-lg transition-all duration-300 hover:scale-105 group/btn"
                  >
                    <Trash2 className="h-4 w-4 transition-transform group-hover/btn:scale-110" />
                    <span className="font-semibold text-sm">Delete</span>
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Glow Effect */}
      <div
        className={`absolute inset-0 rounded-2xl bg-linear-to-r ${statusConfig.gradient} opacity-0 group-hover:opacity-5 blur-xl transition-opacity duration-500 -z-10`}
      ></div>
    </div>
  );
});

export default ProjectCard;
