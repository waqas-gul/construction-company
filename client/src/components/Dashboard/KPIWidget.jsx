import React from "react";
import { TrendingUp, TrendingDown } from "lucide-react";

const KPIWidget = ({ title, value, icon: Icon, color, change, trend }) => {
  const colorClasses = {
    blue: "bg-blue-50 text-blue-600",
    green: "bg-green-50 text-green-600",
    purple: "bg-purple-50 text-purple-600",
    red: "bg-red-50 text-red-600",
  };

  const trendColors = {
    up: "text-green-600",
    down: "text-red-600",
  };

  return (
    <div className="card p-6 shadow-yellow-200 bg-yellow-50 hover:shadow-md transition-shadow duration-200">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-yellow-600">{title}</p>
          <p className="text-2xl font-bold text-yellow-900 mt-1">{value}</p>
          <div
            className={`flex items-center mt-2 text-sm ${trendColors[trend]}`}
          >
            {trend === "up" ? (
              <TrendingUp className="h-4 w-4 mr-1" />
            ) : (
              <TrendingDown className="h-4 w-4 mr-1" />
            )}
            <span>{change}</span>
            <span className="text-yellow-500 ml-1">from last month</span>
          </div>
        </div>
        <div className={`p-3 rounded-lg ${colorClasses[color]}`}>
          <Icon className="h-6 w-6" />
        </div>
      </div>
    </div>
  );
};

export default KPIWidget;
