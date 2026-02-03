import React from "react";
import { BarChart3, Download, Filter } from "lucide-react";

const Reports = () => {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Reports</h1>
          <p className="text-gray-600 mt-1">
            Generate and export construction reports
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Project Progress Report */}
        <div className="card p-6 hover:shadow-md transition-shadow duration-200">
          <div className="flex items-center space-x-3 mb-4">
            <BarChart3 className="h-8 w-8 text-blue-600" />
            <div>
              <h3 className="font-semibold text-gray-900">Project Progress</h3>
              <p className="text-sm text-gray-600">Track project milestones</p>
            </div>
          </div>
          <button className="w-full btn btn-primary flex items-center justify-center space-x-2">
            <Download className="h-4 w-4" />
            <span>Generate Report</span>
          </button>
        </div>

        {/* Cost Analysis Report */}
        <div className="card p-6 hover:shadow-md transition-shadow duration-200">
          <div className="flex items-center space-x-3 mb-4">
            <BarChart3 className="h-8 w-8 text-green-600" />
            <div>
              <h3 className="font-semibold text-gray-900">Cost Analysis</h3>
              <p className="text-sm text-gray-600">Budget vs actual costs</p>
            </div>
          </div>
          <button className="w-full btn btn-primary flex items-center justify-center space-x-2">
            <Download className="h-4 w-4" />
            <span>Generate Report</span>
          </button>
        </div>

        {/* Timesheet Summary */}
        <div className="card p-6 hover:shadow-md transition-shadow duration-200">
          <div className="flex items-center space-x-3 mb-4">
            <BarChart3 className="h-8 w-8 text-purple-600" />
            <div>
              <h3 className="font-semibold text-gray-900">Timesheet Summary</h3>
              <p className="text-sm text-gray-600">Labor hours and costs</p>
            </div>
          </div>
          <button className="w-full btn btn-primary flex items-center justify-center space-x-2">
            <Download className="h-4 w-4" />
            <span>Generate Report</span>
          </button>
        </div>

        {/* Material Usage */}
        <div className="card p-6 hover:shadow-md transition-shadow duration-200">
          <div className="flex items-center space-x-3 mb-4">
            <BarChart3 className="h-8 w-8 text-orange-600" />
            <div>
              <h3 className="font-semibold text-gray-900">Material Usage</h3>
              <p className="text-sm text-gray-600">Inventory consumption</p>
            </div>
          </div>
          <button className="w-full btn btn-primary flex items-center justify-center space-x-2">
            <Download className="h-4 w-4" />
            <span>Generate Report</span>
          </button>
        </div>

        {/* Equipment Utilization */}
        <div className="card p-6 hover:shadow-md transition-shadow duration-200">
          <div className="flex items-center space-x-3 mb-4">
            <BarChart3 className="h-8 w-8 text-red-600" />
            <div>
              <h3 className="font-semibold text-gray-900">
                Equipment Utilization
              </h3>
              <p className="text-sm text-gray-600">Fleet performance</p>
            </div>
          </div>
          <button className="w-full btn btn-primary flex items-center justify-center space-x-2">
            <Download className="h-4 w-4" />
            <span>Generate Report</span>
          </button>
        </div>

        {/* Safety Reports */}
        <div className="card p-6 hover:shadow-md transition-shadow duration-200">
          <div className="flex items-center space-x-3 mb-4">
            <BarChart3 className="h-8 w-8 text-yellow-600" />
            <div>
              <h3 className="font-semibold text-gray-900">Safety Reports</h3>
              <p className="text-sm text-gray-600">Incident analysis</p>
            </div>
          </div>
          <button className="w-full btn btn-primary flex items-center justify-center space-x-2">
            <Download className="h-4 w-4" />
            <span>Generate Report</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default Reports;
