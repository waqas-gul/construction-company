import React, { useState, useEffect } from "react";
import {
  Building,
  MapPin,
  Users,
  X,
  ChevronLeft,
  ChevronRight,
  CheckCircle,
  AlertCircle,
  FileText,
} from "lucide-react";
import MultiSelectDropdown from "./MultiSelectDropdown";
import { useGetProjectsQuery } from "../../store/api/projectApi";
import {
  useGetManagersQuery,
  useGetWorkersQuery,
} from "../../store/api/userApi";
import { useSweetAlert } from "../../hooks/useSweetAlert";

const SiteForm = ({ site, isSubmitting, onSubmit, onClose }) => {
  const { showSuccess, showError } = useSweetAlert();
  const [activeSection, setActiveSection] = useState("basic");
  const [formData, setFormData] = useState({
    name: "",
    projectId: "",
    address: "",
    geo: { lat: 0, lng: 0 },
    managerId: "",
    status: "planning",
    progress: 0,
    assignedWorkers: [],
    equipment: [],
    materials: [],
    documents: [],
    dailyLogs: [],
    notes: "",
    isActive: true,
  });

  const [formErrors, setFormErrors] = useState({});
  const [selectedProject, setSelectedProject] = useState(null);
  const [submitError, setSubmitError] = useState("");

  // Fetch data for dropdowns
  const { data: projectsData, isLoading: projectsLoading } =
    useGetProjectsQuery();
  const { data: managersData, isLoading: managersLoading } =
    useGetManagersQuery();
  const { data: workersData, isLoading: workersLoading } = useGetWorkersQuery();

  const projects = projectsData?.data || [];
  const managers = managersData?.data || [];
  const workers = workersData?.data || [];

  const sections = [
    { id: "basic", label: "Basic Info", icon: Building },
    { id: "location", label: "Location", icon: MapPin },
    { id: "progress", label: "Progress", icon: CheckCircle },
    { id: "team", label: "Team", icon: Users },
    { id: "additional", label: "Additional", icon: FileText },
  ];

  // Auto-fill form when editing
  useEffect(() => {
    if (site) {
      const project = projects.find((p) => p._id === site.projectId?._id);
      setFormData({
        name: site.name || "",
        projectId: site.projectId?._id || "",
        address: site.address || "",
        geo: site.geo || { lat: 0, lng: 0 },
        managerId: site.managerId?._id || "",
        status: site.status || "planning",
        progress: site.progress || 0,
        assignedWorkers:
          site.assignedWorkers?.map((worker) => worker._id) || [],
        equipment: site.equipment?.map((eq) => eq._id) || [],
        materials: site.materials || [],
        documents: site.documents || [],
        dailyLogs: site.dailyLogs || [],
        notes: site.notes || "",
        isActive: site.isActive !== undefined ? site.isActive : true,
      });
      setSelectedProject(project);
    }
  }, [site, projects]);

  // Update selected project when project selection changes
  useEffect(() => {
    if (formData.projectId) {
      const project = projects.find((p) => p._id === formData.projectId);
      setSelectedProject(project);
    } else {
      setSelectedProject(null);
    }
  }, [formData.projectId, projects]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    if (formErrors[name]) {
      setFormErrors((prev) => ({
        ...prev,
        [name]: "",
      }));
    }
  };

  const handleGeoChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      geo: {
        ...prev.geo,
        [field]: parseFloat(value) || 0,
      },
    }));
    if (formErrors[field]) {
      setFormErrors((prev) => ({
        ...prev,
        [field]: "",
      }));
    }
  };

  const handleArrayChange = (field, values) => {
    setFormData((prev) => ({
      ...prev,
      [field]: values,
    }));
  };

  const handleNumberChange = (name, value) => {
    setFormData((prev) => ({
      ...prev,
      [name]: parseFloat(value) || 0,
    }));
  };

  const nextSection = () => {
    const errors = validateCurrentSection();
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    const currentIndex = sections.findIndex((s) => s.id === activeSection);
    if (currentIndex < sections.length - 1) {
      setActiveSection(sections[currentIndex + 1].id);
      setFormErrors({});
      setSubmitError("");
    }
  };

  const prevSection = () => {
    const currentIndex = sections.findIndex((s) => s.id === activeSection);
    if (currentIndex > 0) {
      setActiveSection(sections[currentIndex - 1].id);
      setSubmitError("");
    }
  };

  const validateCurrentSection = () => {
    const errors = {};

    if (activeSection === "basic") {
      if (!formData.name.trim()) errors.name = "Site name is required";
      if (!formData.projectId) errors.projectId = "Please select a project";
    }

    if (activeSection === "location") {
      if (!formData.address.trim()) errors.address = "Address is required";
      if (!formData.geo.lat && formData.geo.lat !== 0)
        errors.lat = "Latitude is required";
      if (!formData.geo.lng && formData.geo.lng !== 0)
        errors.lng = "Longitude is required";
    }

    if (activeSection === "progress") {
      if (formData.progress < 0 || formData.progress > 100) {
        errors.progress = "Progress must be between 0 and 100";
      }
    }

    return errors;
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();

    // If not on last section, move to next section
    if (!isLastSection) {
      nextSection();
      return;
    }

    // Only submit when on the last section
    await handleSubmit();
  };

  const handleSubmit = async () => {
    setSubmitError("");

    // Validate all sections before final submit
    const errors = {};
    if (!formData.name.trim()) errors.name = "Site name is required";
    if (!formData.projectId) errors.projectId = "Please select a project";
    if (!formData.address.trim()) errors.address = "Address is required";
    if (!formData.geo.lat && formData.geo.lat !== 0)
      errors.lat = "Latitude is required";
    if (!formData.geo.lng && formData.geo.lng !== 0)
      errors.lng = "Longitude is required";
    if (formData.progress < 0 || formData.progress > 100) {
      errors.progress = "Progress must be between 0 and 100";
    }

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      // Go to the first section with error
      if (errors.name || errors.projectId) {
        setActiveSection("basic");
      } else if (errors.address || errors.lat || errors.lng) {
        setActiveSection("location");
      } else if (errors.progress) {
        setActiveSection("progress");
      }
      return;
    }

    // Prepare data for submission - ensure proper data types
    const submitData = {
      name: formData.name.trim(),
      projectId: formData.projectId,
      address: formData.address.trim(),
      geo: {
        lat: formData.geo.lat,
        lng: formData.geo.lng,
      },
      status: formData.status,
      progress: formData.progress,
      assignedWorkers: formData.assignedWorkers,
      equipment: formData.equipment,
      materials: formData.materials,
      documents: formData.documents,
      dailyLogs: formData.dailyLogs,
      isActive: formData.isActive,
    };

    // Only include optional fields if they have values
    if (formData.managerId) {
      submitData.managerId = formData.managerId;
    }

    if (formData.notes && formData.notes.trim()) {
      submitData.notes = formData.notes.trim();
    }

    console.log("Submitting site data:", submitData);

    // Submit on last section
    try {
      await onSubmit(submitData);
      onClose();
      showSuccess(
        site ? "Site Updated!" : "Site Created!",
        site
          ? "Site has been updated successfully."
          : "Site has been created successfully."
      );
    } catch (error) {
      console.error("Failed to submit site - Full error:", error);

      let errorMessage = "Failed to submit site. Please try again.";
      let errorDetails = "";

      if (error.data) {
        console.error("Error data:", error.data);

        if (error.data.message) {
          errorMessage = error.data.message;
        } else if (error.data.error) {
          errorMessage = error.data.error;
        } else if (typeof error.data === "string") {
          errorMessage = error.data;
        }

        // Show validation errors if available
        if (error.data.errors) {
          errorDetails = Object.values(error.data.errors).join(", ");
        }
      } else if (error.error) {
        errorMessage = error.error;
      } else if (error.status === 500) {
        errorMessage =
          "Server error. Please check your server logs for more details.";
      }

      const fullErrorMessage = errorDetails
        ? `${errorMessage}: ${errorDetails}`
        : errorMessage;
      setSubmitError(fullErrorMessage);
      showError("Error", fullErrorMessage);
    }
  };

  // Helper function to render project location information safely
  const renderProjectLocation = (project) => {
    if (!project) return null;

    const locationInfo = [];

    if (project.location) {
      if (typeof project.location === "string") {
        locationInfo.push(
          <p key="location" className="text-sm text-blue-800 mb-2">
            <span className="font-medium">Location:</span> {project.location}
          </p>
        );
      } else if (typeof project.location === "object") {
        const locationString = Object.values(project.location)
          .filter((value) => value && typeof value === "string")
          .join(", ");

        if (locationString) {
          locationInfo.push(
            <p key="location" className="text-sm text-blue-800 mb-2">
              <span className="font-medium">Location:</span> {locationString}
            </p>
          );
        }
      }
    }

    if (project.coordinates) {
      const { lat, lng } = project.coordinates;
      if (lat !== undefined && lng !== undefined) {
        locationInfo.push(
          <p key="coordinates" className="text-sm text-blue-800">
            <span className="font-medium">Coordinates:</span> {lat}, {lng}
          </p>
        );
      }
    }

    if (project.geo) {
      const { lat, lng } = project.geo;
      if (lat !== undefined && lng !== undefined) {
        locationInfo.push(
          <p key="geo" className="text-sm text-blue-800">
            <span className="font-medium">Coordinates:</span> {lat}, {lng}
          </p>
        );
      }
    }

    return locationInfo.length > 0 ? locationInfo : null;
  };

  const currentSectionIndex = sections.findIndex((s) => s.id === activeSection);
  const isLastSection = currentSectionIndex === sections.length - 1;

  return (
    <div className="fixed inset-0 bg-yellow-50 bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-xl">
        {/* Header */}
        <div className="flex justify-between items-center p-6 border-b border-gray-100 bg-white rounded-t-2xl sticky top-0 z-10">
          <div>
            <h2 className="text-2xl font-bold text-yellow-600">
              {site ? "Edit Site" : "Create New Site"}
            </h2>
            <p className="text-yerllow-600 mt-1">
              {site
                ? "Update site information"
                : "Add a new construction site to your project"}
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-yellow-400 hover:text-yellow-600 transition-colors p-2 hover:bg-yellow-100 rounded-lg"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        <div className="p-6">
          {formErrors.general && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm mb-6">
              {formErrors.general}
            </div>
          )}

          {submitError && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm mb-6 flex items-start space-x-2">
              <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
              <div>
                <p className="font-medium">Submission Error</p>
                <p className="mt-1">{submitError}</p>
                <p className="text-xs mt-2 text-red-600">
                  Please check the browser console for more details.
                </p>
              </div>
            </div>
          )}

          {/* Progress Steps */}
          <div className="flex items-center justify-between mb-8 px-4 ">
            {sections.map((section, index) => {
              const Icon = section.icon;
              const isCompleted = index < currentSectionIndex;
              const isActive = activeSection === section.id;

              return (
                <div
                  key={section.id}
                  className="flex flex-col items-center flex-1 "
                >
                  <div
                    className={`flex items-center justify-center w-12 h-12 rounded-full border-2 transition-all duration-300 ${
                      isActive
                        ? "bg-yellow-500 border-yellow-600 text-white shadow-lg"
                        : isCompleted
                        ? "bg-yellow-100 border-yellow-300 text-yellow-600"
                        : "bg-white border-yellow-300 text-yellow-400"
                    }`}
                  >
                    {isCompleted ? (
                      <CheckCircle className="h-6 w-6" />
                    ) : (
                      <Icon className="h-5 w-5" />
                    )}
                  </div>
                  <span
                    className={`text-sm font-medium mt-3 transition-colors text-center ${
                      isActive || isCompleted
                        ? "text-primary-600"
                        : "text-yellow-500"
                    }`}
                  >
                    {section.label}
                  </span>
                </div>
              );
            })}
          </div>

          <form onSubmit={handleFormSubmit}>
            <div className="space-y-6">
              {/* Basic Information Section */}
              {activeSection === "basic" && (
                <div className="space-y-6">
                  <div>
                    <label className="block text-sm font-semibold text-gray-800 mb-3">
                      Site Name *
                    </label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      required
                      className={`w-full px-4 py-3 border-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-yellow-500 transition-all duration-200 ${
                        formErrors.name
                          ? "border-red-300 bg-red-50 focus:border-red-500"
                          : "border-yellow-200 bg-white hover:border-yellow-300 focus:border-yellow-500"
                      }`}
                      placeholder="Enter site name"
                    />
                    {formErrors.name && (
                      <p className="text-red-500 text-sm mt-2 font-medium">
                        {formErrors.name}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-800 mb-3">
                      Select Project *
                    </label>
                    <select
                      name="projectId"
                      value={formData.projectId}
                      onChange={handleInputChange}
                      required
                      className={`w-full px-4 py-3 border-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-yellow-500 transition-all duration-200 ${
                        formErrors.projectId
                          ? "border-red-300 bg-red-50 focus:border-red-500"
                          : "border-yellow-200 bg-white hover:border-yellow-300 focus:border-yellow-500"
                      }`}
                    >
                      <option value="">Choose a Project</option>
                      {projectsLoading ? (
                        <option disabled>Loading projects...</option>
                      ) : (
                        projects.map((project) => (
                          <option key={project._id} value={project._id}>
                            {project.name} {project.code && `(${project.code})`}
                          </option>
                        ))
                      )}
                    </select>
                    {formErrors.projectId && (
                      <p className="text-red-500 text-sm mt-2 font-medium">
                        {formErrors.projectId}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-800 mb-3">
                      Status
                    </label>
                    <select
                      name="status"
                      value={formData.status}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border-2 border-yellow-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 transition-all duration-200 bg-white hover:border-yellow-300"
                    >
                      <option value="planning">Planning</option>
                      <option value="active">Active</option>
                      <option value="suspended">Suspended</option>
                      <option value="completed">Completed</option>
                    </select>
                  </div>
                </div>
              )}

              {/* Location Section */}
              {activeSection === "location" && (
                <div className="space-y-6">
                  <div>
                    <label className="block text-sm font-semibold text-gray-800 mb-3">
                      Site Address *
                    </label>
                    <textarea
                      name="address"
                      value={formData.address}
                      onChange={handleInputChange}
                      required
                      rows={4}
                      className={`w-full px-4 py-3 border-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-yellow-500 transition-all duration-200 resize-none ${
                        formErrors.address
                          ? "border-red-300 bg-red-50 focus:border-red-500"
                          : "border-yellow-200 bg-white hover:border-yellow-300 focus:border-yellow-500"
                      }`}
                      placeholder="Enter full site address"
                    />
                    {formErrors.address && (
                      <p className="text-red-500 text-sm mt-2 font-medium">
                        {formErrors.address}
                      </p>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-800 mb-3">
                        Latitude *
                      </label>
                      <input
                        type="number"
                        step="any"
                        value={formData.geo.lat}
                        onChange={(e) => handleGeoChange("lat", e.target.value)}
                        className={`w-full px-4 py-3 border-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-yellow-500 transition-all duration-200 ${
                          formErrors.lat
                            ? "border-red-300 bg-red-50 focus:border-red-500"
                            : "border-yellow-200 bg-white hover:border-yellow-300 focus:border-yellow-500"
                        }`}
                        placeholder="e.g., 40.7128"
                      />
                      {formErrors.lat && (
                        <p className="text-red-500 text-sm mt-2 font-medium">
                          {formErrors.lat}
                        </p>
                      )}
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-800 mb-3">
                        Longitude *
                      </label>
                      <input
                        type="number"
                        step="any"
                        value={formData.geo.lng}
                        onChange={(e) => handleGeoChange("lng", e.target.value)}
                        className={`w-full px-4 py-3 border-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-yellow-500 transition-all duration-200 ${
                          formErrors.lng
                            ? "border-red-300 bg-red-50 focus:border-red-500"
                            : "border-yellow-200 bg-white hover:border-yellow-300 focus:border-yellow-500"
                        }`}
                        placeholder="e.g., -74.0060"
                      />
                      {formErrors.lng && (
                        <p className="text-red-500 text-sm mt-2 font-medium">
                          {formErrors.lng}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="bg-linear-to-r from-blue-50 to-indigo-50 p-4 rounded-xl border-2 border-blue-100">
                    <div className="flex items-start space-x-3">
                      <MapPin className="h-5 w-5 text-blue-600 mt-0.5 shrink-0" />
                      <div className="flex-1">
                        <h4 className="text-sm font-semibold text-blue-900 mb-2">
                          Coordinates Preview
                        </h4>
                        <p className="text-sm text-blue-800 font-mono">
                          {formData.geo.lat || 0}, {formData.geo.lng || 0}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Project Location Info */}
                  {selectedProject && (
                    <div className="bg-linear-to-r from-green-50 to-emerald-50 p-4 rounded-xl border-2 border-green-100">
                      <div className="flex items-start space-x-3">
                        <Building className="h-5 w-5 text-green-600 mt-0.5 shrink-0" />
                        <div className="flex-1">
                          <h4 className="text-sm font-semibold text-green-900 mb-2">
                            Project Location Information
                          </h4>
                          {renderProjectLocation(selectedProject)}
                          {!renderProjectLocation(selectedProject) && (
                            <p className="text-sm text-green-800">
                              No location information available for this
                              project.
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Progress Section */}
              {activeSection === "progress" && (
                <div className="space-y-6">
                  <div>
                    <label className="block text-sm font-semibold text-gray-800 mb-3">
                      Progress (%)
                    </label>
                    <input
                      type="number"
                      name="progress"
                      value={formData.progress}
                      onChange={(e) =>
                        handleNumberChange("progress", e.target.value)
                      }
                      min="0"
                      max="100"
                      step="1"
                      className={`w-full px-4 py-3 border-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-yellow-500 transition-all duration-200 ${
                        formErrors.progress
                          ? "border-red-300 bg-red-50 focus:border-red-500"
                          : "border-yellow-200 bg-white hover:border-yellow-300 focus:border-yellow-500"
                      }`}
                      placeholder="0-100"
                    />
                    {formErrors.progress && (
                      <p className="text-red-500 text-sm mt-2 font-medium">
                        {formErrors.progress}
                      </p>
                    )}
                  </div>

                  <div className="bg-linear-to-r from-yellow-50 to-yellow-100 p-4 rounded-xl border-2 border-yellow-200">
                    <div className="flex items-center space-x-3">
                      <CheckCircle className="h-5 w-5 text-yellow-600 shrink-0" />
                      <div className="flex-1">
                        <h4 className="text-sm font-semibold text-yellow-600 mb-2">
                          Progress Visualization
                        </h4>
                        <div className="w-full bg-yellow-200 rounded-full h-3">
                          <div
                            className="bg-yellow-600 h-3 rounded-full transition-all duration-500"
                            style={{ width: `${formData.progress}%` }}
                          ></div>
                        </div>
                        <p className="text-sm text-yellow-800 mt-2 text-center">
                          {formData.progress}% Complete
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Team Section */}
              {activeSection === "team" && (
                <div className="space-y-6">
                  <div>
                    <label className="block text-sm font-semibold text-gray-800 mb-3">
                      Site Manager
                    </label>
                    <select
                      name="managerId"
                      value={formData.managerId}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border-2 border-yellow-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 transition-all duration-200 bg-white hover:border-yellow-300"
                    >
                      <option value="">Select a Manager (Optional)</option>
                      {managersLoading ? (
                        <option disabled>Loading managers...</option>
                      ) : (
                        managers.map((manager) => (
                          <option key={manager._id} value={manager._id}>
                            {manager.name} ({manager.email})
                          </option>
                        ))
                      )}
                    </select>
                    {managers.length === 0 && !managersLoading && (
                      <p className="text-yellow-500 text-sm mt-2 bg-gray-50 p-3 rounded-lg border border-yellow-200">
                        No managers available
                      </p>
                    )}
                  </div>

                  <MultiSelectDropdown
                    label="Assigned Workers"
                    options={workers}
                    selectedValues={formData.assignedWorkers}
                    onSelectionChange={(values) =>
                      handleArrayChange("assignedWorkers", values)
                    }
                    isLoading={workersLoading}
                    placeholder="Select workers for this site..."
                  />

                  <div className="bg-linear-to-r from-yellow-50 to-amber-50 p-4 rounded-xl border-2 border-orange-100">
                    <div className="flex items-center space-x-3">
                      <Users className="h-5 w-5 text-yellow-600 shrink-0" />
                      <div className="flex-1">
                        <h4 className="text-sm font-semibold text-orange-900 mb-2">
                          Team Summary
                        </h4>
                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <div>
                            <span className="font-medium">Manager:</span>
                            <p className="text-orange-800">
                              {formData.managerId ? "Assigned" : "Not assigned"}
                            </p>
                          </div>
                          <div>
                            <span className="font-medium">Workers:</span>
                            <p className="text-orange-800">
                              {formData.assignedWorkers.length} assigned
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Additional Information Section */}
              {activeSection === "additional" && (
                <div className="space-y-6">
                  <div>
                    <label className="block text-sm font-semibold text-gray-800 mb-3">
                      Notes
                    </label>
                    <textarea
                      name="notes"
                      value={formData.notes}
                      onChange={handleInputChange}
                      rows={4}
                      className="w-full px-4 py-3 border-2 border-yellow-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 transition-all duration-200 bg-white hover:border-yellow-300 resize-none"
                      placeholder="Additional notes about the site..."
                    />
                  </div>

                  <div className="bg-linear-to-r from-yellow-50 to-yellow-100 p-4 rounded-xl border-2 border-yellow-200">
                    <div className="flex items-center space-x-3">
                      <FileText className="h-5 w-5 text-gray-600 shrink-0" />
                      <div className="flex-1">
                        <h4 className="text-sm font-semibold text-gray-900 mb-2">
                          Site Summary
                        </h4>
                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <div>
                            <span className="font-medium">Status:</span>
                            <p className="text-gray-700 capitalize">
                              {formData.status}
                            </p>
                          </div>
                          <div>
                            <span className="font-medium">Progress:</span>
                            <p className="text-gray-700">
                              {formData.progress}%
                            </p>
                          </div>
                          <div>
                            <span className="font-medium">Active:</span>
                            <p className="text-gray-700">
                              {formData.isActive ? "Yes" : "No"}
                            </p>
                          </div>
                          <div>
                            <span className="font-medium">Workers:</span>
                            <p className="text-gray-700">
                              {formData.assignedWorkers.length}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Footer Actions */}
            <div className="flex justify-between items-center pt-8 mt-8 border-t border-yellow-100">
              <div className="flex items-center space-x-2">
                {sections.map((section, index) => (
                  <button
                    key={section.id}
                    type="button"
                    onClick={() => setActiveSection(section.id)}
                    className={`w-2 h-2 rounded-full transition-all duration-300 ${
                      activeSection === section.id
                        ? "bg-yellow-600 w-6"
                        : index <= currentSectionIndex
                        ? "bg-yellow-300"
                        : "bg-gray-300"
                    }`}
                  />
                ))}
              </div>

              <div className="flex space-x-3">
                {currentSectionIndex > 0 && (
                  <button
                    type="button"
                    onClick={prevSection}
                    className="flex items-center space-x-2 px-5 py-2.5 text-yellow-500 bg-white border-2 border-yellow-200 rounded-xl hover:bg-yellow-50 hover:border-yellow-300 hover:shadow-md transition-all duration-200 font-medium shadow-yellow-300 "
                  >
                    <ChevronLeft className="h-4 w-4" />
                    <span>Back</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={onClose}
                  className="px-5 py-2.5 text-yellow-500 bg-white border-2 border-yellow-200 rounded-xl hover:bg-yellow-50 hover:border-ywllow-300 hover:shadow-md shadow-yellow-300 transition-all duration-200 font-medium"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={isSubmitting || projects.length === 0}
                  className="flex items-center space-x-2 px-6 py-2.5 bg-yellow-600 text-white rounded-xl hover:bg-yellow-700 hover:shadow-lg shadow-yellow-300 transform hover:-translate-y-0.5 transition-all duration-200 disabled:opacity-50 disabled:hover:transform-none disabled:hover:shadow-none font-semibold"
                >
                  {isLastSection ? (
                    <>
                      <span>
                        {isSubmitting
                          ? "Submitting..."
                          : site
                          ? "Update Site"
                          : "Create Site"}
                      </span>
                      <CheckCircle className="h-4 w-4" />
                    </>
                  ) : (
                    <>
                      <span>Next</span>
                      <ChevronRight className="h-4 w-4" />
                    </>
                  )}
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default SiteForm;
