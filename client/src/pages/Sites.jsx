import React, { useState } from "react";
import { Plus, Search, Grid, List, Building } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import {
  useGetSitesQuery,
  useCreateSiteMutation,
  useUpdateSiteMutation,
  useDeleteSiteMutation,
} from "../store/api/siteApi";
import {
  setSearchTerm,
  setFilters,
  clearFilters,
  setViewMode,
} from "../store/slices/siteSlice";
import SiteCard from "../components/Site/SiteCard";
import SiteForm from "../components/Site/SiteForm";
import { useSweetAlert } from "../hooks/useSweetAlert";

// Main Sites Component
const Sites = () => {
  const dispatch = useDispatch();
  const { showConfirm, showSuccess } = useSweetAlert();
  const { searchTerm, filters, viewMode } = useSelector((state) => state.sites);
  const [showForm, setShowForm] = useState(false);
  const [editingSite, setEditingSite] = useState(null);

  // Use the site API
  const {
    data: sitesData,
    isLoading,
    error,
    refetch,
  } = useGetSitesQuery({
    search: searchTerm,
    status: filters.status,
    projectId: filters.projectId,
  });

  const [createSite, { isLoading: isCreating }] = useCreateSiteMutation();
  const [updateSite, { isLoading: isUpdating }] = useUpdateSiteMutation();
  const [deleteSite] = useDeleteSiteMutation();

  const sites = sitesData?.data || [];

  const handleSubmitSite = async (siteData) => {
    if (editingSite) {
      await updateSite({ id: editingSite._id, data: siteData }).unwrap();
    } else {
      await createSite(siteData).unwrap();
    }
  };

  const handleDeleteSite = async (siteId) => {
    const result = await showConfirm({
      title: "Are you sure?",
      text: "This will permanently delete the site and all its associated data.",
      icon: "warning",
      confirmButtonText: "Yes, delete it!",
      confirmButtonColor: "#EF4444",
    });

    if (result.isConfirmed) {
      try {
        await deleteSite(siteId).unwrap();
        showSuccess("Deleted!", "Site has been deleted successfully.");
      } catch (error) {
        console.error("Failed to delete site:", error);
        showError("Error", "Failed to delete site. Please try again.");
      }
    }
  };

  const handleEditSite = (site) => {
    setEditingSite(site);
    setShowForm(true);
  };

  const handleCreateSite = () => {
    setEditingSite(null);
    setShowForm(true);
  };

  const handleCloseForm = () => {
    setShowForm(false);
    setEditingSite(null);
  };

  const handleSearchChange = (e) => {
    dispatch(setSearchTerm(e.target.value));
  };

  const handleFilterChange = (filterType, value) => {
    dispatch(setFilters({ [filterType]: value }));
  };

  // Display any API errors
  const displayError = error;

  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6 ">
      {/* Header */}
      <div className="flex justify-between items-center m-6 bg-white p-4 rounded-lg shadow-sm shadow-yellow-200 ">
        <div>
          <h1 className="text-3xl font-bold text-yellow-600">
            Construction Sites
          </h1>
          <p className="text-gray-600 mt-1">
            Manage all construction sites and their teams
          </p>
        </div>
        <div className="flex items-center space-x-4">
          {/* View Mode Toggle */}
          <div className="flex border border-yellow-300 rounded-lg ">
            <button
              onClick={() => dispatch(setViewMode("grid"))}
              className={`p-3 ${
                viewMode === "grid"
                  ? "bg-yellow-100 rounded-l-lg text-yellow-600"
                  : "text-yellow-600"
              }`}
            >
              <Grid className="h-4 w-4" />
            </button>
            <button
              onClick={() => dispatch(setViewMode("list"))}
              className={`p-3 ${
                viewMode === "list"
                  ? "bg-yellow-100 rounded-r-lg text-yellow-600"
                  : "text-gray-600"
              }`}
            >
              <List className="h-4 w-4" />
            </button>
          </div>
          <button
            className="flex items-center space-x-2 px-6 py-2.5 bg-yellow-600 text-white rounded-xl hover:bg-yellow-700 hover:shadow-lg shadow-yellow-300 transform hover:-translate-y-0.5 transition-all duration-200 disabled:opacity-50 disabled:hover:transform-none disabled:hover:shadow-none font-semibold2"
            onClick={handleCreateSite}
          >
            <Plus className="h-5 w-5" />
            <span>New Site</span>
          </button>
        </div>
      </div>

      {/* Error State */}
      {displayError && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
          <div className="flex justify-between items-center">
            <span>
              Error:{" "}
              {displayError.data?.message ||
                displayError.error ||
                "Something went wrong"}
            </span>
            <button
              onClick={() => refetch()}
              className="text-red-700 hover:text-red-900 font-medium"
            >
              Retry
            </button>
          </div>
        </div>
      )}

      {/* Search and Filters */}
      <div className="card p-6">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="h-4 w-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search sites by name or address..."
                value={searchTerm}
                onChange={handleSearchChange}
                className="w-full pl-10 pr-4 py-2 border border-yellow-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
              />
            </div>
          </div>
          <div className="flex gap-4">
            <select
              value={filters.status}
              onChange={(e) => handleFilterChange("status", e.target.value)}
              className="px-3 py-2 border border-yellow-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500"
            >
              <option value="">All Status</option>
              <option value="planning">Planning</option>
              <option value="active">Active</option>
              <option value="suspended">Suspended</option>
              <option value="completed">Completed</option>
            </select>
            <button
              onClick={() => dispatch(clearFilters())}
              className="px-4 py-2 bg-yellow-50 text-gray-600 hover:text-gray-800 border border-yellow-300 rounded-lg"
            >
              Clear Filters
            </button>
          </div>
        </div>
      </div>

      {/* Sites Grid/List */}
      {sites.length > 0 ? (
        viewMode === "grid" ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 m-6">
            {sites.map((site) => (
              <SiteCard
                key={site._id}
                site={site}
                onEdit={handleEditSite}
                onDelete={handleDeleteSite}
              />
            ))}
          </div>
        ) : (
          // List view implementation (you can create a separate SiteListRow component)
          <div className="card">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left p-4">Site Details</th>
                    <th className="text-left p-4">Project</th>
                    <th className="text-left p-4">Status</th>
                    <th className="text-left p-4">Progress</th>
                    <th className="text-left p-4">Team</th>
                    <th className="text-left p-4">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {sites.map((site) => (
                    <tr
                      key={site._id}
                      className="border-b border-gray-100 hover:bg-gray-50"
                    >
                      <td className="p-4">
                        <div>
                          <h3 className="font-semibold text-gray-900">
                            {site.name}
                          </h3>
                          <p className="text-gray-600 text-sm">
                            {site.address}
                          </p>
                        </div>
                      </td>
                      <td className="p-4">
                        {site.projectId && (
                          <div className="flex items-center">
                            <Building className="h-4 w-4 mr-2 text-gray-400" />
                            <div>
                              <p className="text-sm font-medium">
                                {site.projectId.name}
                              </p>
                              {site.projectId.code && (
                                <p className="text-xs text-gray-500">
                                  {site.projectId.code}
                                </p>
                              )}
                            </div>
                          </div>
                        )}
                      </td>
                      <td className="p-4">
                        <span
                          className={`px-2 py-1 rounded-full text-xs font-medium ${
                            site.status === "active"
                              ? "bg-green-100 text-green-800"
                              : site.status === "planning"
                              ? "bg-blue-100 text-blue-800"
                              : site.status === "suspended"
                              ? "bg-yellow-100 text-yellow-800"
                              : "bg-gray-100 text-gray-800"
                          }`}
                        >
                          {site.status?.charAt(0).toUpperCase() +
                            site.status?.slice(1)}
                        </span>
                      </td>
                      <td className="p-4">
                        {site.projectId?.progress !== undefined && (
                          <div className="flex items-center space-x-2">
                            <div className="w-16 bg-gray-200 rounded-full h-2">
                              <div
                                className="bg-primary-600 h-2 rounded-full"
                                style={{ width: `${site.projectId.progress}%` }}
                              ></div>
                            </div>
                            <span className="text-sm text-gray-600">
                              {site.projectId.progress}%
                            </span>
                          </div>
                        )}
                      </td>
                      <td className="p-4">
                        <div className="text-sm text-gray-600">
                          <div>Manager: {site.managerId?.name || "None"}</div>
                          <div>
                            Workers: {site.assignedWorkers?.length || 0}
                          </div>
                        </div>
                      </td>
                      <td className="p-4">
                        <div className="flex space-x-2">
                          <button
                            onClick={() => handleEditSite(site)}
                            className="text-gray-400 hover:text-blue-600"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDeleteSite(site._id)}
                            className="text-gray-400 hover:text-red-600"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )
      ) : (
        <div className="text-center py-12">
          <Building className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            {searchTerm || filters.status ? "No sites found" : "No sites yet"}
          </h3>
          <p className="text-gray-600 mb-6">
            {searchTerm || filters.status
              ? "Try adjusting your search terms or filters"
              : "Get started by creating your first construction site"}
          </p>
          {!displayError && (
            <button className="btn btn-primary" onClick={handleCreateSite}>
              <Plus className="h-5 w-5 mr-2" />
              Create Site
            </button>
          )}
        </div>
      )}

      {/* Site Form Modal */}
      {showForm && (
        <SiteForm
          site={editingSite}
          isSubmitting={isCreating || isUpdating}
          onSubmit={handleSubmitSite}
          onClose={handleCloseForm}
        />
      )}
    </div>
  );
};

export default Sites;
