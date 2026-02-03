import React from "react";
import { Clock, User, Building, MapPin } from "lucide-react";

const RecentActivity = ({ activities = [] }) => {
  const getActivityIcon = (type) => {
    switch (type) {
      case "timesheet":
        return <Clock className="h-4 w-4 text-blue-500" />;
      case "project":
        return <Building className="h-4 w-4 text-green-500" />;
      case "site":
        return <MapPin className="h-4 w-4 text-purple-500" />;
      default:
        return <User className="h-4 w-4 text-gray-500" />;
    }
  };

  const formatTime = (date) => {
    return new Date(date).toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (activities.length === 0) {
    return (
      <div className="text-center py-8">
        <Clock className="h-12 w-12 text-yellow-400 mx-auto mb-4" />
        <p className="text-yellow-600">No recent activity</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {activities.map((activity, index) => (
        <div
          key={index}
          className="flex items-start space-x-3 p-3 hover:bg-gray-50 rounded-lg transition-colors"
        >
          <div className="shrink-0 mt-1">
            {getActivityIcon(activity.type)}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm text-gray-900">
              {activity.workerId?.name || "User"}{" "}
              {activity.type === "timesheet"
                ? "submitted timesheet"
                : "updated project"}
            </p>
            <div className="flex items-center space-x-2 text-xs text-gray-500 mt-1">
              <span>{activity.projectId?.name || "Project"}</span>
              <span>•</span>
              <span>{activity.siteId?.name || "Site"}</span>
              <span>•</span>
              <span>{formatTime(activity.date || activity.createdAt)}</span>
            </div>
          </div>
          <div className="text-xs text-gray-400">
            {activity.hours && `${activity.hours}h`}
          </div>
        </div>
      ))}
    </div>
  );
};

export default RecentActivity;
