import React from "react";
import {
  Edit,
  Trash2,
  Users,
  ToolCase,
  Clock,
  User,
  Building,
  MapPin,
  Calendar,
  FileText,
} from "lucide-react";

const SiteCard = ({ site, onEdit, onDelete }) => {
  const getWorkerNames = (workers) => {
    if (!workers || workers.length === 0) return "No workers assigned";
    const names = workers
      .slice(0, 3)
      .map((worker) => worker.name)
      .join(", ");
    return workers.length > 3 ? `${names} +${workers.length - 3} more` : names;
  };

  const getManagerName = (manager) => {
    return manager ? manager.name : "No manager assigned";
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "active":
        return {
          bg: "bg-green-50",
          text: "text-green-700",
          border: "border-green-200",
        };
      case "planning":
        return {
          bg: "bg-blue-50",
          text: "text-blue-700",
          border: "border-blue-200",
        };
      case "suspended":
        return {
          bg: "bg-yellow-50",
          text: "text-yellow-700",
          border: "border-yellow-200",
        };
      case "completed":
        return {
          bg: "bg-gray-50",
          text: "text-gray-700",
          border: "border-gray-200",
        };
      default:
        return {
          bg: "bg-gray-50",
          text: "text-gray-700",
          border: "border-gray-200",
        };
    }
  };

  const statusColors = getStatusColor(site.status);

  return (
    <div className="bg-white rounded-xl border border-yellow-200 p-6 hover:shadow-xl shadow-yellow-200 transition-all duration-300 hover:border-yellow-200 group">
      {/* Header with Status */}
      <div className="flex justify-between items-start mb-4">
        <div className="flex-1 min-w-0">
          <h3 className="text-xl font-bold text-yellow-700 group-hover:text-yellow-600 transition-colors truncate">
            {site.name}
          </h3>
          <div className="flex items-center mt-2 text-gray-600">
            <MapPin className="h-4 w-4 mr-2 shrink-0 text-blue-600" />
            <span className="text-sm line-clamp-2">{site.address}</span>
          </div>
        </div>
        <div
          className={`px-3 py-1 rounded-full border ${statusColors.bg} ${statusColors.text} ${statusColors.border} ml-3 shrink-0`}
        >
          <span className="text-sm font-medium capitalize">{site.status}</span>
        </div>
      </div>

      {/* Project Info */}
      {site.projectId && (
        <div className="flex items-center mb-4 p-3 bg-yellow-50 rounded-lg group-hover:bg-yellow-100 transition-colors">
          <Building className="h-5 w-5 mr-3 text-yellow-600" />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-yellow-900 truncate">
              {site.projectId.name}
            </p>
            {site.projectId.code && (
              <p className="text-xs text-yellow-500 mt-1">
                Code: {site.projectId.code}
              </p>
            )}
          </div>
        </div>
      )}

      {/* Progress from Project */}
      {site && site.progress !== undefined && (
        <div className="mb-5">
          <div className="flex justify-between text-sm text-yellow-700 mb-2">
            <span className="font-medium">Site Progress</span>
            <span className="font-semibold text-yellow-600">
              {site.progress}%
            </span>
          </div>
          <div className="w-full bg-yellow-50 rounded-full h-3 overflow-hidden">
            <div
              className="bg-linear-to-r from-yellow-500 to-yellow-600 h-3 rounded-full transition-all duration-500 ease-out shadow-sm"
              style={{ width: `${site.progress}%` }}
            ></div>
          </div>
        </div>
      )}

      {/* Team Information */}
      <div className="space-y-3 mb-4">
        <div className="flex items-center p-2 rounded-lg hover:bg-yellow-50 transition-colors group/manager">
          <User className="h-4 w-4 mr-3 text-yellow-500 group-hover/manager:text-yellow-500 transition-colors" />
          <div className="flex-1">
            <span className="text-sm font-medium text-yellow-700">Manager</span>
            <p className="text-sm text-yellow-700 mt-1">
              {getManagerName(site.managerId)}
            </p>
          </div>
        </div>

        <div className="flex items-start p-2 rounded-lg hover:bg-gray-50 transition-colors group/workers">
          <Users className="h-4 w-4 mr-3 text-yellow-500 group-hover/workers:text-primary-500 transition-colors mt-0.5 shrink-0" />
          <div className="flex-1 min-w-0">
            <span className="text-sm font-medium text-yellow-700">Workers</span>
            <p className="text-sm text-yellow-900 mt-1 line-clamp-2">
              {getWorkerNames(site.assignedWorkers)}
            </p>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="flex items-center justify-between mb-4 p-3 bg-linear-to-r from-yellow-50 to-yellow-100 rounded-lg">
        <div className="flex items-center space-x-2 group/stat">
          <Users className="h-4 w-4 text-yellow-600 group-hover/stat:text-yellow-600 transition-colors" />
          <div>
            <div className="text-lg font-bold text-yellow-900">
              {site.assignedWorkers?.length || 0}
            </div>
            <div className="text-xs text-yellow-500">Workers</div>
          </div>
        </div>
        <div className="flex items-center space-x-2 group/stat">
          <ToolCase className="h-4 w-4 text-yellow-600 group-hover/stat:text-yellow-600 transition-colors" />
          <div>
            <div className="text-lg font-bold text-yellow-900">
              {site.equipment?.length || 0}
            </div>
            <div className="text-xs text-yellow-500">Equipment</div>
          </div>
        </div>
      </div>

      {/* Notes */}
      {site.notes && (
        <div className="mb-4 p-3 bg-blue-50 rounded-lg border border-blue-100 group/notes">
          <div className="flex items-start">
            <FileText className="h-4 w-4 mr-2 text-blue-600 mt-0.5 shrink-0" />
            <p className="text-sm text-blue-800 line-clamp-3">{site.notes}</p>
          </div>
        </div>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between pt-4 border-t border-yellow-100">
        <div className="flex items-center text-xs text-yellow-500 group/date">
          <Calendar className="h-3 w-3 mr-1 group-hover/date:text-yellow-500 transition-colors" />
          <span>Created {new Date(site.createdAt).toLocaleDateString()}</span>
        </div>

        {/* Actions */}
        <div className="flex space-x-2">
          <button
            onClick={() => onEdit(site)}
            className="flex items-center space-x-2 px-4 py-2 text-sm font-medium text-yellow-600 bg-yellow-50 rounded-lg hover:bg-yellow-100 hover:text-yellow-700 hover:shadow-md transition-all duration-200 border border-yellow-200 hover:border-yellow-300 group/edit"
          >
            <Edit className="h-4 w-4 group-hover/edit:scale-110 transition-transform" />
            <span>Edit</span>
          </button>
          <button
            onClick={() => onDelete(site._id)}
            className="flex items-center space-x-2 px-4 py-2 text-sm font-medium text-red-600 bg-red-50 rounded-lg hover:bg-red-100 hover:text-red-700 hover:shadow-md transition-all duration-200 border border-red-200 hover:border-red-300 group/delete"
          >
            <Trash2 className="h-4 w-4 group-hover/delete:scale-110 transition-transform" />
            <span>Delete</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default SiteCard;
