import React from "react";
import { AlertTriangle, Package, Truck, Bell } from "lucide-react";

const AlertsPanel = ({ alerts = {} }) => {
  const alertItems = [
    {
      type: "lowStock",
      icon: Package,
      color: "text-orange-500",
      bgColor: "bg-orange-50",
      label: "Low Stock Alerts",
      count: alerts.lowStock || 0,
    },
    {
      type: "maintenance",
      icon: Truck,
      color: "text-yellow-500",
      bgColor: "bg-yellow-50",
      label: "Maintenance Due",
      count: alerts.maintenance || 0,
    },
    {
      type: "incidents",
      icon: AlertTriangle,
      color: "text-red-500",
      bgColor: "bg-red-50",
      label: "Open Incidents",
      count: alerts.incidents || 0,
    },
  ];

  return (
    <div className="card p-6">
      <h3 className="text-lg font-semibold text-yellow-900 mb-4 flex items-center">
        <Bell className="h-5 w-5 text-yellow-500 mr-2" />
        Alerts & Notifications
      </h3>
      <div className="space-y-3">
        {alertItems.map((item) => (
          <div
            key={item.type}
            className={`flex items-center justify-between p-3 rounded-lg ${
              item.bgColor
            } border border-transparent hover:border-${
              item.color.split("-")[1]
            }-200 transition-colors`}
          >
            <div className="flex items-center space-x-3">
              <item.icon className={`h-5 w-5 ${item.color}`} />
              <span className="text-sm font-medium text-gray-900">
                {item.label}
              </span>
            </div>
            {item.count > 0 ? (
              <span
                className={`px-2 py-1 text-xs font-bold rounded-full ${
                  item.color
                } ${item.bgColor} border ${item.color.replace(
                  "text",
                  "border"
                )}`}
              >
                {item.count}
              </span>
            ) : (
              <span className="text-xs text-gray-400">None</span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default AlertsPanel;
