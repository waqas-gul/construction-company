// components/Projects/ProjectsHeader.jsx
import React from "react";
import { Plus } from "lucide-react";

const ProjectsHeader = ({
  viewMode,
  setViewMode,
  onCreateProject,
  canCreate,
}) => {
  return (
    <div className="mb-8">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between bg-white p-4 shadow-yellow-200 shadow-sm rounded-lg ">
        <div className="mb-4 lg:mb-0 b">
          <h1 className="text-3xl font-bold text-yellow-900">Projects</h1>
          <p className="text-yellow-600 mt-2">
            Manage and track all construction projects in one place
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <div className="flex bg-white border border-yellow-300 rounded-lg p-1">
            <button
              onClick={() => setViewMode("grid")}
              className={`p-2 rounded-md transition-colors ${
                viewMode === "grid"
                  ? "bg-primary-100 text-yellow-600"
                  : "text-yellow-600 hover:text-yellow-900"
              }`}
            >
              <div className="w-4 h-4 grid grid-cols-2 gap-0.5">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="bg-current rounded-sm" />
                ))}
              </div>
            </button>
            <button
              onClick={() => setViewMode("list")}
              className={`p-2 rounded-md transition-colors ${
                viewMode === "list"
                  ? "bg-yellow-100 text-primary-600"
                  : "text-yellow-600 hover:text-yellow-900"
              }`}
            >
              <div className="w-4 h-4 flex flex-col space-y-0.5">
                <div className="bg-current h-1 rounded-sm" />
                <div className="bg-current h-1 rounded-sm" />
                <div className="bg-current h-1 rounded-sm" />
              </div>
            </button>
          </div>

          {canCreate && (
            <button
              onClick={onCreateProject}
              className="bg-yellow-600 text-white hover:bg-yellow-700 cursor-pointer flex items-center space-x-2 px-6 py-3 rounded-lg hover:shadow-lg transition-all duration-200 hover:scale-105"
            >
              <Plus className="h-5 w-5" />
              <span className="font-medium">New Project</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProjectsHeader;
