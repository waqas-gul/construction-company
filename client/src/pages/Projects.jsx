// Projects.jsx
import React, { useEffect, useState, useMemo, useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useQueryClient } from "@tanstack/react-query";
import { useQuery } from "@tanstack/react-query";

// Components
import LoadingSpinner from "../components/UI/LoadingSpinner";
import ModernDialog from "../components/UI/ModernDialog";
import SuccessPopup from "../components/UI/SuccessPopup";
import ProjectForm from "../components/Projects/ProjectForm";
import ProjectCard from "../components/Projects/ProjectCard";
import ProjectsHeader from "../components/Projects/ProjectsHeader";
import ProjectsFilters from "../components/Projects/ProjectsFilters";
import EmptyProjectsState from "../components/Projects/EmptyProjectsState";

// Store and API
import { fetchProjects, deleteProject } from "../store/slices/projectSlice";
import api from "../services/api";

const Projects = () => {
  const dispatch = useDispatch();
  const queryClient = useQueryClient();
  const { items: projects, loading } = useSelector((state) => state.projects);
  const { user } = useSelector((state) => state.auth);

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [viewMode, setViewMode] = useState("grid");
  const [sortBy, setSortBy] = useState("newest");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [projectToDelete, setProjectToDelete] = useState(null);
  const [showSuccessPopup, setShowSuccessPopup] = useState(false);
  const [successMessage, setSuccessMessage] = useState({
    title: "",
    message: "",
  });
  const [deleteLoading, setDeleteLoading] = useState(false);

  // Fetch projects using React Query with proper caching
  const {
    data: projectsData,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: [
      "projects",
      { search: searchTerm, status: statusFilter, priority: priorityFilter },
    ],
    queryFn: async () => {
      const params = {};
      if (searchTerm) params.search = searchTerm;
      if (statusFilter !== "all") params.status = statusFilter;
      if (priorityFilter !== "all") params.priority = priorityFilter;

      const response = await api.get("/api/projects", { params });
      return response.data;
    },
    staleTime: 1000 * 60 * 5, // 5 minutes
    cacheTime: 1000 * 60 * 10, // 10 minutes
  });

  const displayedProjects = projectsData?.data || projects;

  // Filter and sort projects
  const filteredAndSortedProjects = useMemo(() => {
    if (!displayedProjects) return [];

    let filtered = [...displayedProjects];

    // Sort
    switch (sortBy) {
      case "newest":
        filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        break;
      case "oldest":
        filtered.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
        break;
      case "progress":
        filtered.sort((a, b) => b.progress - a.progress);
        break;
      case "budget":
        filtered.sort((a, b) => b.budget.total - a.budget.total);
        break;
      case "name":
        filtered.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case "endDate":
        filtered.sort((a, b) => new Date(a.endDate) - new Date(b.endDate));
        break;
      case "startDate":
        filtered.sort((a, b) => new Date(a.startDate) - new Date(b.startDate));
        break;
      default:
        break;
    }

    return filtered;
  }, [displayedProjects, sortBy]);

  const canCreateProject = ["admin", "manager"].includes(user?.role);
  const canDeleteProject = ["admin"].includes(user?.role);
  const canEditProject = ["admin", "manager"].includes(user?.role);

  // Modal handlers
  const handleCloseModal = useCallback(() => {
    setShowCreateModal(false);
    setEditingProject(null);
  }, []);

  const handleSuccess = useCallback(
    (message = null) => {
      setShowCreateModal(false);
      setEditingProject(null);

      setSuccessMessage({
        title: editingProject ? "Project Updated" : "Project Created",
        message:
          message ||
          (editingProject
            ? "Project has been updated successfully"
            : "New project has been created successfully"),
      });
      setShowSuccessPopup(true);

      // IMPORTANT: Invalidate and refetch projects query
      queryClient.invalidateQueries({ queryKey: ["projects"] });

      // Also refetch immediately to ensure fresh data
      refetch();
    },
    [queryClient, refetch, editingProject]
  );

  const handleOpenModal = useCallback(() => {
    setEditingProject(null);
    setShowCreateModal(true);
  }, []);

  const handleEditProject = useCallback((project) => {
    setEditingProject(project);
    setShowCreateModal(true);
  }, []);

  const handleDeleteProject = async (projectId) => {
    if (!canDeleteProject) {
      setSuccessMessage({
        title: "Permission Denied",
        message:
          "Your role does not have permission to delete projects. Please contact an administrator.",
        type: "error",
      });
      setShowSuccessPopup(true);
      setProjectToDelete(null);
      return;
    }

    setDeleteLoading(true);
    try {
      if (dispatch && deleteProject) {
        await dispatch(deleteProject(projectId)).unwrap();
      } else {
        // Fallback to direct API call if Redux not available
        await api.delete(`/projects/${projectId}`);
      }

      setSuccessMessage({
        title: "Project Deleted",
        message: "Project has been deleted successfully.",
        type: "success",
      });
      setShowSuccessPopup(true);

      // Invalidate and refetch projects query
      queryClient.invalidateQueries({ queryKey: ["projects"] });
      refetch();
    } catch (err) {
      console.error("❌ Failed to delete project:", err);

      setSuccessMessage({
        title: "Delete Failed",
        message: err.message || "Failed to delete project. Please try again.",
        type: "error",
      });
      setShowSuccessPopup(true);
    } finally {
      setDeleteLoading(false);
      setProjectToDelete(null);
    }
  };

  const handleArchiveProject = async (projectId) => {
    setDeleteLoading(true);
    try {
      await api.patch(`/projects/${projectId}`, { status: "archived" });

      setSuccessMessage({
        title: "Project Archived",
        message: "Project has been moved to archive successfully.",
        type: "success",
      });
      setShowSuccessPopup(true);

      // Invalidate and refetch projects query
      queryClient.invalidateQueries({ queryKey: ["projects"] });
      refetch();
    } catch (err) {
      console.error("❌ Failed to archive project:", err);

      setSuccessMessage({
        title: "Archive Failed",
        message: err.message || "Failed to archive project. Please try again.",
        type: "error",
      });
      setShowSuccessPopup(true);
    } finally {
      setDeleteLoading(false);
      setProjectToDelete(null);
    }
  };

  const hasActiveFilters =
    searchTerm || statusFilter !== "all" || priorityFilter !== "all";

  // Get user's assigned projects if they are a worker
  const userAssignedProjects = useMemo(() => {
    if (user?.role === "worker") {
      return filteredAndSortedProjects.filter(
        (project) =>
          project.workers?.some((worker) => worker.worker === user._id) ||
          project.managers?.includes(user._id)
      );
    }
    return filteredAndSortedProjects;
  }, [filteredAndSortedProjects, user]);

  const finalProjects =
    user?.role === "worker" ? userAssignedProjects : filteredAndSortedProjects;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:pl-8 py-4">
        {/* Header */}
        <ProjectsHeader
          viewMode={viewMode}
          setViewMode={setViewMode}
          onCreateProject={handleOpenModal}
          canCreate={canCreateProject}
          userRole={user?.role}
          projectCount={finalProjects.length}
        />

        {/* Filters */}
        <ProjectsFilters
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          statusFilter={statusFilter}
          setStatusFilter={setStatusFilter}
          priorityFilter={priorityFilter}
          setPriorityFilter={setPriorityFilter}
          sortBy={sortBy}
          setSortBy={setSortBy}
          userRole={user?.role}
        />

        {/* Projects Content */}
        {isLoading || loading ? (
          <div className="flex items-center justify-center h-64">
            <LoadingSpinner size="large" />
          </div>
        ) : (
          <>
            {finalProjects.length > 0 ? (
              viewMode === "grid" ? (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-2 gap-6">
                  {finalProjects.map((project) => (
                    <ProjectCard
                      key={project._id}
                      project={project}
                      onEdit={handleEditProject}
                      onDelete={setProjectToDelete}
                      onArchive={handleArchiveProject}
                      canEdit={canEditProject}
                      canDelete={canDeleteProject}
                      userRole={user?.role}
                      currentUserId={user?._id}
                    />
                  ))}
                </div>
              ) : (
                <div className="space-y-4">
                  {finalProjects.map((project) => (
                    <ProjectCard
                      key={project._id}
                      project={project}
                      onEdit={handleEditProject}
                      onDelete={setProjectToDelete}
                      onArchive={handleArchiveProject}
                      canEdit={canEditProject}
                      canDelete={canDeleteProject}
                      userRole={user?.role}
                      currentUserId={user?._id}
                      listView={true}
                    />
                  ))}
                </div>
              )
            ) : (
              <EmptyProjectsState
                hasFilters={hasActiveFilters}
                onCreateProject={handleOpenModal}
                canCreate={canCreateProject}
                userRole={user?.role}
              />
            )}
          </>
        )}

        {/* ProjectForm Modal */}
        {showCreateModal && (
          <ProjectForm
            isOpen={showCreateModal}
            onClose={handleCloseModal}
            onSuccess={handleSuccess}
            project={editingProject}
            mode={editingProject ? "edit" : "create"}
            currentUser={user}
          />
        )}

        {/* Delete Confirmation Dialog */}
        <ModernDialog
          isOpen={!!projectToDelete}
          onClose={() => setProjectToDelete(null)}
          onConfirm={() => handleDeleteProject(projectToDelete?._id)}
          title="Delete Project"
          message={`Are you sure you want to delete "${projectToDelete?.name}"? This action cannot be undone and all associated data will be permanently removed.`}
          type="delete"
          confirmText="Delete Project"
          confirmVariant="danger"
          isLoading={deleteLoading}
        />

        {/* Success/Error Popup */}
        <SuccessPopup
          isOpen={showSuccessPopup}
          onClose={() => setShowSuccessPopup(false)}
          title={successMessage.title}
          message={successMessage.message}
          type={successMessage.type || "success"}
        />
      </div>
    </div>
  );
};

export default Projects;
