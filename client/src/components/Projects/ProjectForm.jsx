// ProjectForm.jsx
import React, {
  useState,
  useRef,
  useEffect,
  useCallback,
  useMemo,
} from "react";
import {
  useCreateProjectMutation,
  useUpdateProjectMutation,
} from "../../store/api/projectApi";
import {
  X,
  Edit,
  Plus,
  Save,
  ArrowLeft,
  ArrowRight,
  CheckCircle,
} from "lucide-react";

// Import components and constants
import {
  Step1,
  Step2,
  Step3,
  Step4,
  Step5,
  Step6,
  Step7,
  Step8,
} from "./ProjectFormSteps";
import { STEPS, INITIAL_FORM_DATA } from "./constants";
import { useSelector } from "react-redux";

// Main ProjectForm Component
const ProjectForm = ({ onClose, onSuccess, project, mode = "create" }) => {
  const [createProject, { isLoading: isCreating }] = useCreateProjectMutation();
  const [updateProject, { isLoading: isUpdating }] = useUpdateProjectMutation();

  const isLoading = isCreating || isUpdating;

  const currentUser = useSelector((state) => state.auth.user);

  const [currentStep, setCurrentStep] = useState(1);
  const [completedSteps, setCompletedSteps] = useState(new Set());
  const [formErrors, setFormErrors] = useState({});
  const [formData, setFormData] = useState({
    ...INITIAL_FORM_DATA,
    // Auto-assign current user as manager if they are a manager/admin
    managers:
      currentUser?.role === "manager" || currentUser?.role === "admin"
        ? [currentUser._id]
        : [],
  });
  const formContainerRef = useRef(null);

  // FIXED: Initialize form data when project prop changes (for edit mode)
  useEffect(() => {
    if (mode === "edit" && project) {
      // FIXED: Extract only manager IDs from manager objects
      const managers = Array.isArray(project.managers)
        ? project.managers
            .map((manager) =>
              typeof manager === "object" ? manager._id : manager
            )
            .filter(Boolean)
        : [];

      // FIXED: Ensure workers have proper structure
      const workers = Array.isArray(project.workers)
        ? project.workers.map((worker) => ({
            worker: worker.worker?._id || worker.worker || "",
            role: worker.role || "",
            startDate: worker.startDate
              ? worker.startDate.split("T")[0]
              : new Date().toISOString().split("T")[0],
            isActive: worker.isActive !== undefined ? worker.isActive : true,
          }))
        : [];

      setFormData({
        name: project.name || "",
        description: project.description || "",
        client: project.client || "",
        clientContact: {
          email: project.clientContact?.email || "",
          phone: project.clientContact?.phone || "",
        },
        startDate: project.startDate ? project.startDate.split("T")[0] : "",
        endDate: project.endDate ? project.endDate.split("T")[0] : "",
        budget: {
          total: project.budget?.total?.toString() || "",
          spent: project.budget?.spent?.toString() || "0",
          contingency: project.budget?.contingency?.toString() || "0",
          currency: project.budget?.currency || "USD",
        },
        location: {
          address: project.location?.address || "",
          city: project.location?.city || "",
          state: project.location?.state || "",
          country: project.location?.country || "",
          coordinates: {
            lat: project.location?.coordinates?.lat || "",
            lng: project.location?.coordinates?.lng || "",
          },
        },
        projectType: project.projectType || "other",
        priority: project.priority || "medium",
        status: project.status || "planning",
        progress: project.progress || 0,
        // FIXED: Use processed arrays
        managers: managers,
        workers: workers,
        sites: project.sites || [],
        milestones: project.milestones || [],
        attachments: project.attachments || [],
        isActive: project.isActive !== undefined ? project.isActive : true,
      });
    }
  }, [project, mode, currentUser]);

  // Calculate duration
  const duration = useMemo(() => {
    if (formData.startDate && formData.endDate) {
      const start = new Date(formData.startDate);
      const end = new Date(formData.endDate);
      const diffTime = Math.abs(end - start);
      return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    }
    return 0;
  }, [formData.startDate, formData.endDate]);

  // Validation function
  const validateStep = useCallback(
    (step) => {
      const errors = {};

      switch (step) {
        case 1:
          if (!formData.name.trim()) errors.name = "Project name is required";
          if (formData.name.length > 100)
            errors.name = "Project name cannot exceed 100 characters";
          if (!formData.projectType.trim())
            errors.projectType = "Project type is required";
          break;
        case 2:
          if (!formData.client.trim())
            errors.client = "Client name is required";
          break;
        case 3:
          if (!formData.startDate) errors.startDate = "Start date is required";
          if (!formData.endDate) errors.endDate = "End date is required";
          if (
            formData.startDate &&
            formData.endDate &&
            new Date(formData.startDate) >= new Date(formData.endDate)
          ) {
            errors.endDate = "End date must be after start date";
          }
          break;
        case 4:
          if (
            !formData.budget.total ||
            parseFloat(formData.budget.total) <= 0
          ) {
            errors.budget = "Total budget must be greater than 0";
          }
          break;
        case 7:
          if (formData.progress < 0 || formData.progress > 100) {
            errors.progress = "Progress must be between 0 and 100";
          }
          if (!formData.status) {
            errors.status = "Status is required";
          }
          break;
        default:
          break;
      }

      return errors;
    },
    [formData]
  );

  // Handlers
  const handleChange = useCallback(
    (e) => {
      const { name, value } = e.target;

      setFormData((prev) => {
        if (name.includes(".")) {
          const parts = name.split(".");
          if (parts.length === 2) {
            const [parent, child] = parts;
            return {
              ...prev,
              [parent]: {
                ...prev[parent],
                [child]: value,
              },
            };
          } else if (parts.length === 3) {
            const [parent, child, subChild] = parts;
            return {
              ...prev,
              [parent]: {
                ...prev[parent],
                [child]: {
                  ...prev[parent][child],
                  [subChild]: value,
                },
              },
            };
          }
        }

        // Handle array fields
        if (name === "managers" || name === "workers") {
          return {
            ...prev,
            [name]: value,
          };
        }

        return {
          ...prev,
          [name]: value,
        };
      });

      // Clear errors for the changed field
      const fieldName = name.includes(".") ? name.split(".")[1] : name;
      if (formErrors[fieldName]) {
        setFormErrors((prev) => ({
          ...prev,
          [fieldName]: "",
        }));
      }
    },
    [formErrors]
  );

  const handleDescriptionChange = useCallback((e) => {
    setFormData((prev) => ({
      ...prev,
      description: e.target.value,
    }));
  }, []);

  const handleNext = useCallback(() => {
    const errors = validateStep(currentStep);
    if (Object.keys(errors).length === 0) {
      setCompletedSteps((prev) => new Set(prev).add(currentStep));
      setCurrentStep((prev) => Math.min(prev + 1, STEPS.length));
    } else {
      setFormErrors(errors);
    }
  }, [currentStep, validateStep]);

  const handlePrevious = useCallback(() => {
    setCurrentStep((prev) => Math.max(prev - 1, 1));
  }, []);

  const handleSubmit = useCallback(
    async (e) => {
      e.preventDefault();

      const errors = validateStep(currentStep);
      if (Object.keys(errors).length > 0) {
        setFormErrors(errors);
        return;
      }

      try {
        // FIXED: Helper function to ensure managers are always IDs
        const ensureManagerIds = (managers) => {
          if (!managers || !Array.isArray(managers)) return [];

          return managers
            .map((manager) => {
              if (typeof manager === "object" && manager._id) {
                return manager._id;
              }
              return manager;
            })
            .filter(
              (managerId) => managerId && /^[0-9a-fA-F]{24}$/.test(managerId)
            );
        };

        // FIXED: Helper function to ensure workers have proper structure
        const ensureWorkerStructure = (workers) => {
          if (!workers || !Array.isArray(workers)) return [];

          return workers
            .map((worker) => {
              if (!worker) return null;

              let workerId;
              let role = "";
              let startDate = new Date().toISOString().split("T")[0];
              let isActive = true;

              if (typeof worker === "object") {
                if (worker.worker) {
                  workerId =
                    typeof worker.worker === "object"
                      ? worker.worker._id
                      : worker.worker;
                } else if (worker._id) {
                  workerId = worker._id;
                }

                role = worker.role || "";
                startDate = worker.startDate || startDate;
                isActive =
                  worker.isActive !== undefined ? worker.isActive : true;
              } else if (typeof worker === "string") {
                workerId = worker;
              }

              if (!workerId || !/^[0-9a-fA-F]{24}$/.test(workerId)) {
                return null;
              }

              return {
                worker: workerId,
                role: role.trim() || "worker",
                startDate: startDate,
                isActive: isActive,
              };
            })
            .filter(Boolean);
        };

        // Prepare the project data with proper validation
        const projectData = {
          name: formData.name.trim(),
          description: formData.description.trim(),
          client: formData.client.trim(),
          clientContact: {
            email: formData.clientContact.email.trim(),
            phone: formData.clientContact.phone.trim(),
          },
          startDate: formData.startDate,
          endDate: formData.endDate,
          budget: {
            total: parseFloat(formData.budget.total) || 0,
            spent: parseFloat(formData.budget.spent) || 0,
            contingency: parseFloat(formData.budget.contingency) || 0,
            currency: formData.budget.currency,
          },
          location: {
            address: formData.location.address.trim(),
            city: formData.location.city.trim(),
            state: formData.location.state.trim(),
            country: formData.location.country.trim(),
            coordinates:
              formData.location.coordinates.lat ||
              formData.location.coordinates.lng
                ? {
                    lat: formData.location.coordinates.lat
                      ? parseFloat(formData.location.coordinates.lat)
                      : undefined,
                    lng: formData.location.coordinates.lng
                      ? parseFloat(formData.location.coordinates.lng)
                      : undefined,
                  }
                : undefined,
          },
          projectType: formData.projectType,
          priority: formData.priority,
          status: formData.status,
          progress: (() => {
            const progress = formData.progress;
            if (progress === undefined || progress === null) return 0;
            const num = Number(progress);
            return isNaN(num) ? 0 : Math.max(0, Math.min(100, num));
          })(),

          // FIXED: Use helper functions to ensure correct data structure
          managers: ensureManagerIds(formData.managers),
          workers: ensureWorkerStructure(formData.workers),

          sites: formData.sites || [],
          milestones: formData.milestones || [],
          attachments: formData.attachments || [],
          isActive: formData.isActive,
          updatedAt: new Date().toISOString(),
        };

        let result;
        if (mode === "create") {
          projectData.createdAt = new Date().toISOString();
          projectData.createdBy = currentUser?._id;
          result = await createProject(projectData).unwrap();
        } else {
          projectData.updatedBy = currentUser?._id;
          result = await updateProject({
            id: project._id,
            data: projectData,
          }).unwrap();
        }

        onSuccess(
          mode === "create"
            ? "Project created successfully!"
            : "Project updated successfully!"
        );
        onClose();
      } catch (error) {
        console.error(`❌ Failed to ${mode} project:`, error);

        let errorMessage = `Failed to ${mode} project. Please try again.`;

        if (error.data) {
          console.error("Server error details:", error.data);

          if (error.data.errors) {
            const validationErrors = Object.values(error.data.errors).map(
              (err) => err.message
            );
            errorMessage = `Validation errors: ${validationErrors.join(", ")}`;
          } else if (error.data.message) {
            errorMessage = error.data.message;
          }
        }

        alert(`Error: ${errorMessage}`);
      }
    },
    [
      formData,
      currentStep,
      validateStep,
      createProject,
      updateProject,
      onSuccess,
      onClose,
      mode,
      project,
      currentUser,
    ]
  );

  // Auto-scroll to top when step changes
  useEffect(() => {
    if (formContainerRef.current) {
      formContainerRef.current.scrollTop = 0;
    }
  }, [currentStep]);

  // Step Indicator Component
  const StepIndicator = useMemo(() => {
    const StepIndicatorComponent = () => (
      <div className="bg-white border-b border-yellow-200 p-6 shrink-0">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4 overflow-x-auto">
            {STEPS.map((step, index) => {
              const StepIcon = step.icon;
              const isActive = currentStep === step.id;
              const isCompleted = completedSteps.has(step.id);

              return (
                <React.Fragment key={step.id}>
                  <div className="flex items-center shrink-0">
                    <div
                      className={`flex items-center justify-center w-10 h-10 rounded-full border-2 transition-all duration-300 ${
                        isActive
                          ? "border-yellow-600 bg-yellow-600 text-white"
                          : isCompleted
                          ? "border-green-500 bg-green-500 text-white"
                          : "border-yellow-300 bg-white text-yellow-500"
                      }`}
                    >
                      {isCompleted && !isActive ? (
                        <CheckCircle className="h-5 w-5" />
                      ) : (
                        <StepIcon className="h-5 w-5" />
                      )}
                    </div>
                    <div className="ml-3 hidden sm:block">
                      <div
                        className={`text-xs font-medium ${
                          isActive
                            ? "text-yellow-600"
                            : isCompleted
                            ? "text-green-600"
                            : "text-yellow-500"
                        }`}
                      >
                        STEP {step.id}
                      </div>
                      <div className="text-sm font-semibold text-yellow-900">
                        {step.title}
                      </div>
                    </div>
                  </div>
                  {index < STEPS.length - 1 && (
                    <div
                      className={`h-0.5 w-8 mx-2 shrink-0 ${
                        completedSteps.has(step.id + 1)
                          ? "bg-green-500"
                          : "bg-yellow-300"
                      }`}
                    />
                  )}
                </React.Fragment>
              );
            })}
          </div>
          <div className="hidden lg:block shrink-0  ml-4 ">
            <div className="text-sm text-yellow-500">Progress</div>
            <div className="text-lg font-semibold text-yellow-900">
              {currentStep} of {STEPS.length}
            </div>
          </div>
        </div>
      </div>
    );
    return StepIndicatorComponent;
  }, [currentStep, completedSteps]);

  // Render step content
  const renderStepContent = useCallback(() => {
    const stepProps = {
      formData,
      formErrors,
      onChange: handleChange,
      onDescriptionChange: handleDescriptionChange,
      duration,
      mode,
    };

    switch (currentStep) {
      case 1:
        return <Step1 {...stepProps} />;
      case 2:
        return <Step2 {...stepProps} />;
      case 3:
        return <Step3 {...stepProps} />;
      case 4:
        return <Step4 {...stepProps} />;
      case 5:
        return <Step5 {...stepProps} />;
      case 6:
        return <Step6 {...stepProps} />;
      case 7:
        return <Step7 {...stepProps} />;
      case 8:
        return <Step8 formData={formData} duration={duration} mode={mode} />;
      default:
        return <Step1 {...stepProps} />;
    }
  }, [
    currentStep,
    formData,
    formErrors,
    handleChange,
    handleDescriptionChange,
    duration,
    mode,
  ]);

  const isCurrentStepValid =
    Object.keys(validateStep(currentStep)).length === 0;

  return (
    <div className="fixed inset-0 bg-yellow-50 bg-opacity-60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl shadow-2xl max-w-6xl w-full max-h-[95vh] flex flex-col">
        {/* Header */}
        <div className="bg-white rounded-2xl border-b border-yellow-200 p-6 shrink-0">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="p-3 bg-yellow-50 rounded-xl">
                {mode === "create" ? (
                  <Plus className="h-6 w-6 text-yellow-600" />
                ) : (
                  <Edit className="h-6 w-6 text-yellow-600" />
                )}
              </div>
              <div>
                <h2 className="text-2xl font-bold text-yellow-900">
                  {mode === "create" ? "Create New Project" : "Edit Project"}
                </h2>
                <p className="text-yellow-600 mt-1">
                  Step {currentStep} of {STEPS.length}:{" "}
                  {STEPS[currentStep - 1]?.title}
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-yellow-100 rounded-lg transition-all duration-200"
            >
              <X className="h-5 w-5 text-yellow-500" />
            </button>
          </div>
        </div>

        {/* Step Indicator */}
        <StepIndicator />

        {/* Scrollable Form Container */}
        <div ref={formContainerRef} className="flex-1 overflow-y-auto">
          <div className="p-6 bg-yellow-50 min-h-full">
            <div className="bg-white rounded-xl shadow-sm border border-yellow-200 p-6">
              {renderStepContent()}
            </div>
          </div>
        </div>

        {/* Navigation Buttons */}
        <div className="border-t rounded-2xl border-yellow-200 bg-white p-6 shrink-0">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              {currentStep > 1 && (
                <button
                  onClick={handlePrevious}
                  className="flex items-center space-x-2 px-6 py-3 border border-yellow-300 text-yellow-700 rounded-lg hover:bg-yellow-50 cursor-pointer transition-all duration-200 font-medium"
                >
                  <ArrowLeft className="h-4 w-4" />
                  <span>Previous</span>
                </button>
              )}
              <button
                onClick={onClose}
                className="px-6 py-3 border border-yellow-300 text-yellow-700 rounded-lg hover:bg-yellow-50 cursor-pointer transition-all duration-200 font-medium"
              >
                Cancel
              </button>
            </div>

            <div className="flex items-center space-x-3">
              {currentStep < STEPS.length && (
                <button
                  onClick={handleNext}
                  disabled={!isCurrentStepValid}
                  className="flex items-center space-x-2 px-6 py-3 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 cursor-pointer transition-all duration-200 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <span>Next</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              )}

              {currentStep === STEPS.length && (
                <button
                  onClick={handleSubmit}
                  disabled={isLoading}
                  className="flex items-center space-x-2 px-8 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-all duration-200 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isLoading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>
                        {mode === "create" ? "Creating..." : "Updating..."}
                      </span>
                    </>
                  ) : (
                    <>
                      <Save className="h-4 w-4" />
                      <span>
                        {mode === "create"
                          ? "Create Project"
                          : "Update Project"}
                      </span>
                    </>
                  )}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default React.memo(ProjectForm);
