// components/Projects/EmptyProjectsState.jsx
import React from "react";
import { Building, Plus } from "lucide-react";

const EmptyProjectsState = ({ hasFilters, onCreateProject, canCreate }) => {
  return (
    <div className="text-center py-16">
      <div className="bg-white rounded-2xl border border-gray-200 p-12 max-w-2xl mx-auto">
        <Building className="h-16 w-16 text-gray-400 mx-auto mb-4" />
        <h3 className="text-2xl font-bold text-gray-900 mb-2">
          {hasFilters ? "No projects found" : "No projects yet"}
        </h3>
        <p className="text-gray-600 mb-8 text-lg">
          {hasFilters
            ? "No projects match your current filters. Try adjusting your search criteria."
            : "Get started by creating your first construction project."}
        </p>
        {canCreate && !hasFilters && (
          <button
            onClick={onCreateProject}
            className="btn btn-primary btn-lg px-8 py-4 rounded-lg hover:shadow-xl transition-all duration-200 hover:scale-105"
          >
            <Plus className="h-5 w-5 mr-2" />
            Create Your First Project
          </button>
        )}
      </div>
    </div>
  );
};

export default EmptyProjectsState;
