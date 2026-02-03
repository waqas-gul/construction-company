// ProjectFormSteps.jsx
import React, { useState, useEffect, useRef } from "react";

import {
  DollarSign,
  Activity,
  TrendingUp,
  X,
  ChevronDown,
  Clock,
  Check,
  BarChart3,
  Target,
} from "lucide-react";

// Import constants
import {
  PROJECT_TYPES,
  PRIORITIES,
  STATUS_OPTIONS,
  CURRENCY_OPTIONS,
} from "./constants";

// Import your API hooks
import {
  useGetManagersQuery,
  useGetWorkersQuery,
} from "../../store/api/userApi";

export const Step1 = React.memo(
  ({ formData, formErrors, onChange, onDescriptionChange, mode }) => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="space-y-2">
          <label className="block text-sm font-medium text-yellow-700">
            Project Name <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={onChange}
            required
            maxLength={100}
            className={`w-full px-4 py-3 border border-yellow-300 rounded-lg focus:ring-2 focus:outline-none focus:ring-yellow-500  focus:border-transparent transition-all duration-200 ${
              formErrors.name ? "border-red-500" : "border-yellow-300"
            }`}
            placeholder="Enter project name"
          />
          {formErrors.name && (
            <p className="text-red-500 text-sm mt-1">{formErrors.name}</p>
          )}
          <p className="text-yellow-500 text-sm mt-1">
            {formData.name.length}/100 characters
          </p>
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-yellow-700">
            Project Type <span className="text-red-500">*</span>
          </label>
          <select
            name="projectType"
            value={formData.projectType}
            onChange={onChange}
            required
            className={`w-full px-4 py-3 border border-yellow-300 focus:outline-none rounded-lg focus:ring-2  focus:ring-yellow-500 focus:border-transparent text-yellow-900 transition-all duration-200 ${
              formErrors.projectType ? "border-red-500" : "border-yellow-300"
            }`}
          >
            {PROJECT_TYPES.map((type) => (
              <option className="text-yellow-900" key={type} value={type}>
                {type
                  .split("-")
                  .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
                  .join(" ")}
              </option>
            ))}
          </select>
          {formErrors.projectType && (
            <p className="text-red-500 text-sm mt-1">
              {formErrors.projectType}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-yellow-700">
            Priority
          </label>
          <select
            name="priority"
            value={formData.priority}
            onChange={onChange}
            className="w-full px-4 py-3 border text-yellow-900 border-yellow-300 focus-outline-none   rounded-lg focus:ring-2 focus:outline-none focus:ring-yellow-500 focus:border-transparent transition-all duration-200"
          >
            {PRIORITIES.map((priority) => (
              <option
                className="text-yellow-900"
                key={priority.value}
                value={priority.value}
              >
                {priority.label}
              </option>
            ))}
          </select>
        </div>

        <div className="lg:col-span-2 space-y-2">
          <label className="block text-sm font-medium text-yellow-700">
            Project Description
          </label>
          <div className="relative">
            <textarea
              name="description"
              value={formData.description}
              onChange={onDescriptionChange}
              rows={6}
              maxLength={1000}
              className="w-full px-4 py-4 border border-yellow-300 rounded-lg 
    focus:outline-none focus:ring-2  focus:ring-yellow-500 
    focus:border-transparent transition-all duration-200 
    resize-vertical min-h-[150px] text-base leading-relaxed"
              placeholder="Describe the project scope, objectives, deliverables, and key details..."
            />

            <div className="absolute bottom-3 right-3 text-xs text-yellow-400 bg-white/90 backdrop-blur-sm px-2 py-1 rounded border border-yellow-200">
              {formData.description.length}/1000
            </div>
          </div>
          <p className="text-xs text-yellow-500 mt-1">
            Provide a comprehensive description of your project
          </p>
        </div>
      </div>
    </div>
  )
);

export const Step2 = React.memo(({ formData, formErrors, onChange }) => (
  <div className="space-y-6">
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="lg:col-span-2 space-y-2">
        <label className="block text-sm font-medium text-yellow-700">
          Client Name <span className="text-red-500">*</span>
        </label>
        <input
          type="text"
          name="client"
          value={formData.client}
          onChange={onChange}
          required
          className={`w-full px-4 py-3 border border-yellow-300 focus:outline-none  focu:outline rounded-lg focus:ring-2  focus:ring-yellow-500 focus:border-transparent transition-all duration-200 ${
            formErrors.client ? "border-red-500" : "border-yellow-300"
          }`}
          placeholder="Enter client name"
        />
        {formErrors.client && (
          <p className="text-red-500 text-sm mt-1">{formErrors.client}</p>
        )}
      </div>

      <div className="space-y-2">
        <label className="block text-sm font-medium text-yellow-700">
          Contact Email
        </label>
        <input
          type="email"
          name="clientContact.email"
          value={formData.clientContact.email}
          onChange={onChange}
          className="w-full px-4 py-3 border border-yellow-300 rounded-lg focus:ring-2 focus:outline-none focus:ring-yellow-500 focus:border-transparent transition-all duration-200"
          placeholder="contact@example.com"
        />
      </div>

      <div className="space-y-2">
        <label className="block text-sm font-medium text-yellow-700">
          Contact Phone
        </label>
        <input
          type="tel"
          name="clientContact.phone"
          value={formData.clientContact.phone}
          onChange={onChange}
          className="w-full px-4 py-3 border border-yellow-300 rounded-lg focus:ring-2 focus:outline-none focus:ring-yellow-500 focus:border-transparent transition-all duration-200"
          placeholder="Phone number"
        />
      </div>
    </div>
  </div>
));

export const Step3 = React.memo(
  ({ formData, formErrors, onChange, duration }) => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="space-y-2">
          <label className="block text-sm font-medium text-yellow-700">
            Start Date <span className="text-red-500">*</span>
          </label>
          <input
            type="date"
            name="startDate"
            value={formData.startDate}
            onChange={onChange}
            required
            className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:outline-none focus:ring-yellow-500 focus:border-transparent transition-all duration-200 ${
              formErrors.startDate ? "border-red-500" : "border-yellow-300"
            }`}
          />
          {formErrors.startDate && (
            <p className="text-red-500 text-sm mt-1">{formErrors.startDate}</p>
          )}
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-yellow-700">
            End Date <span className="text-red-500">*</span>
          </label>
          <input
            type="date"
            name="endDate"
            value={formData.endDate}
            onChange={onChange}
            required
            className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:outline-none focus:ring-yellow-500 focus:border-transparent transition-all duration-200 ${
              formErrors.endDate ? "border-red-500" : "border-yellow-300"
            }`}
          />
          {formErrors.endDate && (
            <p className="text-red-500 text-sm mt-1">{formErrors.endDate}</p>
          )}
        </div>

        {formData.startDate && formData.endDate && (
          <div className="lg:col-span-2">
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <div className="flex items-center space-x-3">
                <Clock className="h-5 w-5 text-yellow-600" />
                <div>
                  <div className="text-sm font-medium text-yellow-900">
                    Project Duration
                  </div>
                  <div className="text-lg font-bold text-yellow-700">
                    {duration} days
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
);

export const Step4 = React.memo(({ formData, formErrors, onChange, mode }) => (
  <div className="space-y-6">
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="space-y-2">
        <label className="block text-sm font-medium text-yellow-700">
          Total Budget <span className="text-red-500">*</span>
        </label>
        <div className="flex space-x-3">
          <select
            name="budget.currency"
            value={formData.budget.currency}
            onChange={onChange}
            className="w-24 px-3 py-3 border border-yellow-300 rounded-lg focus:ring-2 focus:outline-none focus:ring-yellow-500 focus:border-transparent transition-all duration-200"
          >
            {CURRENCY_OPTIONS.map((currency) => (
              <option key={currency.value} value={currency.value}>
                {currency.value}
              </option>
            ))}
          </select>
          <div className="relative flex-1">
            <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-yellow-400" />
            <input
              type="number"
              name="budget.total"
              value={formData.budget.total}
              onChange={onChange}
              required
              min="0"
              step="0.01"
              className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:outline-none focus:ring-yellow-500 focus:border-transparent transition-all duration-200 ${
                formErrors.budget ? "border-red-500" : "border-yellow-300"
              }`}
              placeholder="0.00"
            />
          </div>
        </div>
        {formErrors.budget && (
          <p className="text-red-500 text-sm mt-1">{formErrors.budget}</p>
        )}
      </div>

      <div className="space-y-2">
        <label className="block text-sm font-medium text-yellow-700">
          Contingency Budget
        </label>
        <div className="relative">
          <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-yellow-400" />
          <input
            type="number"
            name="budget.contingency"
            value={formData.budget.contingency}
            onChange={onChange}
            min="0"
            step="0.01"
            className="w-full pl-10 pr-4 py-3 border border-yellow-300 rounded-lg focus:ring-2 focus:outline-none focus:ring-yellow-500 focus:border-transparent transition-all duration-200"
            placeholder="0.00"
          />
        </div>
      </div>

      {mode === "edit" && (
        <div className="space-y-2">
          <label className="block text-sm font-medium text-yellow-700">
            Amount Spent
          </label>
          <div className="relative">
            <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-yellow-400" />
            <input
              type="number"
              name="budget.spent"
              value={formData.budget.spent}
              onChange={onChange}
              min="0"
              step="0.01"
              className="w-full pl-10 pr-4 py-3 border border-yellow-300 rounded-lg focus:ring-2 focus:outline-none focus:ring-yellow-500 focus:border-transparent transition-all duration-200"
              placeholder="0.00"
            />
          </div>
        </div>
      )}

      {formData.budget.total && (
        <div className="lg:col-span-2">
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <BarChart3 className="h-5 w-5 text-green-600" />
                <div>
                  <div className="text-sm font-medium text-green-900">
                    Total Budget Allocation
                  </div>
                  <div className="text-lg font-bold text-green-700">
                    {formData.budget.currency}{" "}
                    {parseFloat(formData.budget.total || 0).toLocaleString()}
                  </div>
                </div>
              </div>
              {formData.budget.contingency && (
                <div className="text-right">
                  <div className="text-sm text-green-700">
                    + {formData.budget.currency}{" "}
                    {parseFloat(
                      formData.budget.contingency || 0
                    ).toLocaleString()}{" "}
                    contingency
                  </div>
                </div>
              )}
              {mode === "edit" && formData.budget.spent && (
                <div className="text-right">
                  <div className="text-sm text-orange-700">
                    - {formData.budget.currency}{" "}
                    {parseFloat(formData.budget.spent || 0).toLocaleString()}{" "}
                    spent
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  </div>
));

export const Step5 = React.memo(({ formData, formErrors, onChange }) => (
  <div className="space-y-6">
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="lg:col-span-2 space-y-2">
        <label className="block text-sm font-medium text-yellow-700">
          Address
        </label>
        <input
          type="text"
          name="location.address"
          value={formData.location.address}
          onChange={onChange}
          className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:outline-none focus:ring-yellow-500 focus:border-transparent transition-all duration-200 ${
            formErrors.address ? "border-red-500" : "border-yellow-300"
          }`}
          placeholder="Street address"
        />
        {formErrors.address && (
          <p className="text-red-500 text-sm mt-1">{formErrors.address}</p>
        )}
      </div>

      <div className="space-y-2">
        <label className="block text-sm font-medium text-yellow-700">
          City
        </label>
        <input
          type="text"
          name="location.city"
          value={formData.location.city}
          onChange={onChange}
          className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:outline-none focus:ring-yellow-500 focus:border-transparent transition-all duration-200 ${
            formErrors.city ? "border-red-500" : "border-yellow-300"
          }`}
          placeholder="City"
        />
        {formErrors.city && (
          <p className="text-red-500 text-sm mt-1">{formErrors.city}</p>
        )}
      </div>

      <div className="space-y-2">
        <label className="block text-sm font-medium text-yellow-700">
          State/Province
        </label>
        <input
          type="text"
          name="location.state"
          value={formData.location.state}
          onChange={onChange}
          className="w-full px-4 py-3 border border-yellow-300 rounded-lg focus:ring-2 focus:outline-none focus:ring-yellow-500 focus:border-transparent transition-all duration-200"
          placeholder="State"
        />
      </div>

      <div className="space-y-2">
        <label className="block text-sm font-medium text-yellow-700">
          Country
        </label>
        <input
          type="text"
          name="location.country"
          value={formData.location.country}
          onChange={onChange}
          className="w-full px-4 py-3 border border-yellow-300 rounded-lg focus:ring-2 focus:outline-none focus:ring-yellow-500 focus:border-transparent transition-all duration-200"
          placeholder="Country"
        />
      </div>

      <div className="lg:col-span-2 grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="block text-sm font-medium text-yellow-700">
            Latitude
          </label>
          <input
            type="number"
            name="location.coordinates.lat"
            value={formData.location.coordinates.lat}
            onChange={onChange}
            min="-90"
            max="90"
            step="0.000001"
            className="w-full px-4 py-3 border border-yellow-300 rounded-lg focus:ring-2 focus:outline-none focus:ring-yellow-500 focus:border-transparent transition-all duration-200"
            placeholder="40.7128"
          />
        </div>
        <div className="space-y-2">
          <label className="block text-sm font-medium text-yellow-700">
            Longitude
          </label>
          <input
            type="number"
            name="location.coordinates.lng"
            value={formData.location.coordinates.lng}
            onChange={onChange}
            min="-180"
            max="180"
            step="0.000001"
            className="w-full px-4 py-3 border border-yellow-300 rounded-lg focus:ring-2 focus:outline-none focus:ring-yellow-500 focus:border-transparent transition-all duration-200"
            placeholder="-74.0060"
          />
        </div>
      </div>
    </div>
  </div>
));

export const Step6 = React.memo(({ formData, onChange }) => {
  const [isManagersOpen, setIsManagersOpen] = useState(false);
  const [isWorkersOpen, setIsWorkersOpen] = useState(false);
  const managersDropdownRef = useRef(null);
  const workersDropdownRef = useRef(null);

  // Fetch managers and workers from API
  const { data: managersData, isLoading: managersLoading } =
    useGetManagersQuery();
  const { data: workersData, isLoading: workersLoading } = useGetWorkersQuery();

  const managers = managersData?.data || [];
  const workers = workersData?.data || [];

  // FIXED: Ensure managersList is always an array of IDs (strings)
  const managersList = React.useMemo(() => {
    if (!formData.managers || !Array.isArray(formData.managers)) {
      return [];
    }

    // Extract IDs from manager objects or use string IDs directly
    const processedManagers = formData.managers
      .map((manager) => {
        if (typeof manager === "object" && manager._id) {
          return String(manager._id); // Extract ID from object
        } else if (typeof manager === "string") {
          return String(manager); // Already an ID string
        }
        return null;
      })
      .filter(Boolean); // Remove null values

    return processedManagers;
  }, [formData.managers]);

  // FIXED: Ensure workersList has proper structure
  const workersList = React.useMemo(() => {
    if (!formData.workers || !Array.isArray(formData.workers)) {
      return [];
    }

    const processedWorkers = formData.workers
      .map((worker) => {
        if (!worker) return null;

        let workerId;
        let role = "";
        let startDate = new Date().toISOString().split("T")[0];
        let isActive = true;

        if (typeof worker === "object") {
          // Handle worker object with worker property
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
          isActive = worker.isActive !== undefined ? worker.isActive : true;
        } else if (typeof worker === "string") {
          // Handle simple worker ID
          workerId = worker;
        }

        if (!workerId) return null;

        return {
          worker: String(workerId),
          role: role,
          startDate: startDate,
          isActive: isActive,
        };
      })
      .filter(Boolean); // Remove null values

    return processedWorkers;
  }, [formData.workers]);

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        managersDropdownRef.current &&
        !managersDropdownRef.current.contains(event.target)
      ) {
        setIsManagersOpen(false);
      }
      if (
        workersDropdownRef.current &&
        !workersDropdownRef.current.contains(event.target)
      ) {
        setIsWorkersOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // Prepare options
  const managerOptions = managers.map((manager) => ({
    _id: manager._id,
    name:
      manager.name ||
      `${manager.firstName || ""} ${manager.lastName || ""}`.trim() ||
      manager.email ||
      "Unknown Manager",
    email: manager.email,
    role: manager.role || "manager",
  }));

  const workerOptions = workers.map((worker) => ({
    _id: worker._id,
    name:
      worker.name ||
      `${worker.firstName || ""} ${worker.lastName || ""}`.trim() ||
      worker.email ||
      "Unknown Worker",
    email: worker.email,
    role: worker.role || "worker",
  }));

  // Handler functions
  const toggleManager = (managerId) => {
    const newManagers = managersList.includes(managerId)
      ? managersList.filter((id) => id !== managerId)
      : [...managersList, managerId];

    onChange({
      target: { name: "managers", value: newManagers },
    });
  };

  const toggleWorker = (workerId) => {
    const workerExists = workersList.find((w) => w.worker === workerId);
    let newWorkers;

    if (workerExists) {
      // Remove worker
      newWorkers = workersList.filter((w) => w.worker !== workerId);
    } else {
      // Add worker
      newWorkers = [
        ...workersList,
        {
          worker: workerId,
          startDate: new Date().toISOString().split("T")[0],
          isActive: true,
          role: "",
        },
      ];
    }

    onChange({
      target: { name: "workers", value: newWorkers },
    });
  };

  const removeManager = (managerId, e) => {
    e.stopPropagation();
    const newManagers = managersList.filter((id) => id !== managerId);
    onChange({
      target: { name: "managers", value: newManagers },
    });
  };

  const removeWorker = (workerId, e) => {
    e.stopPropagation();
    const newWorkers = workersList.filter((w) => w.worker !== workerId);
    onChange({
      target: { name: "workers", value: newWorkers },
    });
  };

  const clearAllManagers = (e) => {
    e.stopPropagation();
    onChange({
      target: { name: "managers", value: [] },
    });
  };

  const clearAllWorkers = (e) => {
    e.stopPropagation();
    onChange({
      target: { name: "workers", value: [] },
    });
  };

  // Get manager/worker names
  const getManagerName = (managerId) => {
    const manager = managers.find((m) => m._id === managerId);
    if (!manager) return `Manager ${managerId}`;

    return (
      manager.name ||
      `${manager.firstName || ""} ${manager.lastName || ""}`.trim() ||
      manager.email ||
      managerId
    );
  };

  const getWorkerName = (workerId) => {
    const worker = workers.find((w) => w._id === workerId);
    if (!worker) return `Worker ${workerId}`;

    return (
      worker.name ||
      `${worker.firstName || ""} ${worker.lastName || ""}`.trim() ||
      worker.email ||
      workerId
    );
  };

  const handleManagersToggle = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsManagersOpen(!isManagersOpen);
    setIsWorkersOpen(false);
  };

  const handleWorkersToggle = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsWorkersOpen(!isWorkersOpen);
    setIsManagersOpen(false);
  };

  const selectedWorkerIds = workersList.map((worker) => worker.worker);

  return (
    <div className="space-y-8">
      {/* Managers Dropdown */}
      <div className="relative" ref={managersDropdownRef}>
        <label className="block text-sm font-semibold text-yellow-800 mb-3">
          Project Managers
        </label>

        <div className="relative">
          <button
            type="button"
            onClick={handleManagersToggle}
            className={`w-full px-4 py-3 text-left border-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-yellow-500 transition-all duration-200 ${
              isManagersOpen
                ? "ring-2 ring-yellow-500 border-yellow-500 shadow-sm"
                : "border-yellow-200 bg-white hover:border-yellow-300"
            }`}
          >
            <div className="flex justify-between items-center">
              <span
                className={
                  managersList.length === 0 ? "text-gray-500" : "text-gray-900"
                }
              >
                {managersList.length > 0
                  ? `${managersList.length} manager${
                      managersList.length > 1 ? "s" : ""
                    } selected`
                  : "Select managers..."}
              </span>
              <div className="flex items-center space-x-2">
                {managersList.length > 0 && (
                  <span
                    onClick={clearAllManagers}
                    className="text-gray-400 hover:text-gray-600 p-1 rounded transition-colors cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </span>
                )}
                <ChevronDown
                  className={`h-4 w-4 transition-transform duration-200 ${
                    isManagersOpen
                      ? "rotate-180 text-yellow-600"
                      : "text-gray-400"
                  }`}
                />
              </div>
            </div>
          </button>

          {isManagersOpen && (
            <div className="absolute z-50 w-full mt-2 bg-white border-2 border-gray-200 rounded-xl shadow-lg max-h-60 overflow-y-auto">
              {managersLoading ? (
                <div className="px-4 py-3 text-sm text-gray-500">
                  Loading managers...
                </div>
              ) : managerOptions.length === 0 ? (
                <div className="px-4 py-3 text-sm text-gray-500">
                  No managers available
                </div>
              ) : (
                managerOptions.map((manager) => {
                  const isSelected = managersList.includes(manager._id);
                  return (
                    <div
                      key={manager._id}
                      onClick={() => toggleManager(manager._id)}
                      className={`flex items-center px-4 py-3 cursor-pointer transition-all duration-200 border-b border-yellow-100 last:border-b-0 ${
                        isSelected
                          ? "bg-yellow-50 border-l-4 border-l-yellow-600"
                          : "hover:bg-yellow-50 border-l-4 border-l-transparent"
                      }`}
                    >
                      <div
                        className={`w-5 h-5 border-2 rounded flex items-center justify-center transition-all duration-200 mr-3 ${
                          isSelected
                            ? "bg-yellow-600 border-yellow-600"
                            : "border-yellow-300"
                        }`}
                      >
                        {isSelected && <Check className="h-3 w-3 text-white" />}
                      </div>
                      <div className="flex-1">
                        <div className="text-sm font-medium text-gray-900">
                          {manager.name}
                        </div>
                        <div className="text-xs text-gray-500 mt-1">
                          {manager.email}
                        </div>
                        <div className="text-xs text-gray-500 capitalize mt-1">
                          {manager.role}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}
        </div>

        {/* Selected Managers Tags */}
        {managersList.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            {managersList.map((managerId) => (
              <span
                key={managerId}
                className="inline-flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium bg-yellow-100 text-yellow-800 border border-yellow-200 group hover:bg-yellow-200 transition-all duration-200"
              >
                {getManagerName(managerId)}
                <span
                  onClick={(e) => removeManager(managerId, e)}
                  className="hover:bg-yellow-300 rounded-full p-1 transition-colors cursor-pointer"
                >
                  <X className="h-3 w-3" />
                </span>
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Workers Dropdown */}
      <div className="relative" ref={workersDropdownRef}>
        <label className="block text-sm font-semibold text-yellow-800 mb-3">
          Project Workers
        </label>

        <div className="relative">
          <button
            type="button"
            onClick={handleWorkersToggle}
            className={`w-full px-4 py-3 text-left border-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-yellow-500 transition-all duration-200 ${
              isWorkersOpen
                ? "ring-2 ring-yellow-500 border-yellow-500 shadow-sm"
                : "border-yellow-200 bg-white hover:border-yellow-300"
            }`}
          >
            <div className="flex justify-between items-center">
              <span
                className={
                  selectedWorkerIds.length === 0
                    ? "text-gray-500"
                    : "text-gray-900"
                }
              >
                {selectedWorkerIds.length > 0
                  ? `${selectedWorkerIds.length} worker${
                      selectedWorkerIds.length > 1 ? "s" : ""
                    } selected`
                  : "Select workers..."}
              </span>
              <div className="flex items-center space-x-2">
                {selectedWorkerIds.length > 0 && (
                  <span
                    onClick={clearAllWorkers}
                    className="text-gray-400 hover:text-gray-600 p-1 rounded transition-colors cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </span>
                )}
                <ChevronDown
                  className={`h-4 w-4 transition-transform duration-200 ${
                    isWorkersOpen
                      ? "rotate-180 text-yellow-600"
                      : "text-gray-400"
                  }`}
                />
              </div>
            </div>
          </button>

          {isWorkersOpen && (
            <div className="absolute z-50 w-full mt-2 bg-white border-2 border-gray-200 rounded-xl shadow-lg max-h-60 overflow-y-auto">
              {workersLoading ? (
                <div className="px-4 py-3 text-sm text-gray-500">
                  Loading workers...
                </div>
              ) : workerOptions.length === 0 ? (
                <div className="px-4 py-3 text-sm text-gray-500">
                  No workers available
                </div>
              ) : (
                workerOptions.map((worker) => {
                  const isSelected = selectedWorkerIds.includes(worker._id);
                  return (
                    <div
                      key={worker._id}
                      onClick={() => toggleWorker(worker._id)}
                      className={`flex items-center px-4 py-3 cursor-pointer transition-all duration-200 border-b border-yellow-100 last:border-b-0 ${
                        isSelected
                          ? "bg-green-50 border-l-4 border-l-green-600"
                          : "hover:bg-green-50 border-l-4 border-l-transparent"
                      }`}
                    >
                      <div
                        className={`w-5 h-5 border-2 rounded flex items-center justify-center transition-all duration-200 mr-3 ${
                          isSelected
                            ? "bg-green-600 border-green-600"
                            : "border-green-300"
                        }`}
                      >
                        {isSelected && <Check className="h-3 w-3 text-white" />}
                      </div>
                      <div className="flex-1">
                        <div className="text-sm font-medium text-gray-900">
                          {worker.name}
                        </div>
                        <div className="text-xs text-gray-500 mt-1">
                          {worker.email}
                        </div>
                        <div className="text-xs text-gray-500 capitalize mt-1">
                          {worker.role}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}
        </div>

        {/* Selected Workers Tags */}
        {selectedWorkerIds.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            {workersList.map((worker) => (
              <span
                key={worker.worker}
                className="inline-flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium bg-green-100 text-green-800 border border-green-200 group hover:bg-green-200 transition-all duration-200"
              >
                {getWorkerName(worker.worker)}
                <span
                  onClick={(e) => removeWorker(worker.worker, e)}
                  className="hover:bg-green-300 rounded-full p-1 transition-colors cursor-pointer"
                >
                  <X className="h-3 w-3" />
                </span>
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
});

export const Step7 = React.memo(({ formData, onChange, mode }) => {
  const handleProgressChange = (e) => {
    const value = Math.min(100, Math.max(0, parseInt(e.target.value) || 0));
    onChange({
      target: {
        name: "progress",
        value: value,
      },
    });
  };

  const handleProgressClick = (value) => {
    onChange({
      target: {
        name: "progress",
        value: value,
      },
    });
  };

  const getStatusColor = (status) => {
    const statusOption = STATUS_OPTIONS.find((s) => s.value === status);
    return statusOption ? statusOption.color : "text-yellow-600";
  };

  const getStatusBgColor = (status) => {
    const statusOption = STATUS_OPTIONS.find((s) => s.value === status);
    return statusOption ? statusOption.bgColor : "bg-yellow-100";
  };

  return (
    <div className="space-y-6">
      {/* Status Section */}
      <div className="space-y-4">
        <div className="flex items-center space-x-2">
          <Activity className="h-5 w-5 text-yellow-600" />
          <h3 className="text-lg font-semibold text-yellow-900">
            Project Status
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {STATUS_OPTIONS.map((status) => (
            <div
              key={status.value}
              className={`p-4 border-2 rounded-lg cursor-pointer transition-all duration-200 ${
                formData.status === status.value
                  ? `border-yellow-500 ${status.bgColor}`
                  : "border-yellow-200 hover:border-yellow-300"
              }`}
              onClick={() =>
                onChange({
                  target: { name: "status", value: status.value },
                })
              }
            >
              <div className="flex items-center space-x-3">
                <div
                  className={`w-3 h-3 rounded-full ${status.bgColor} border-2 ${
                    formData.status === status.value
                      ? "border-yellow-500"
                      : "border-yellow-300"
                  }`}
                ></div>
                <div>
                  <div className={`font-medium ${status.color}`}>
                    {status.label}
                  </div>
                  <div className="text-sm text-yellow-500">
                    {formData.status === status.value
                      ? "Selected"
                      : "Click to select"}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {formData.status && (
          <div
            className={`p-4 rounded-lg ${getStatusBgColor(formData.status)}`}
          >
            <div className="flex items-center space-x-2">
              <div className={`font-medium ${getStatusColor(formData.status)}`}>
                Current Status:{" "}
                {STATUS_OPTIONS.find((s) => s.value === formData.status)?.label}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Progress Section */}
      <div className="space-y-4">
        <div className="flex items-center space-x-2">
          <TrendingUp className="h-5 w-5 text-yellow-600" />
          <h3 className="text-lg font-semibold text-yellow-900">
            Project Progress
          </h3>
        </div>

        <div className="space-y-4">
          {/* Progress Input */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-yellow-700">
              Progress Percentage
            </label>
            <div className="flex items-center space-x-4">
              <input
                type="range"
                min="0"
                max="100"
                value={formData.progress}
                onChange={handleProgressChange}
                className="flex-1 h-2 bg-yellow-200 rounded-lg appearance-none cursor-pointer slider"
              />
              <div className="w-20">
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={formData.progress}
                  onChange={handleProgressChange}
                  className="w-full px-3 py-2 border border-yellow-300 rounded-lg text-center"
                />
              </div>
              <span className="text-lg font-semibold text-yellow-700 w-12">
                {formData.progress}%
              </span>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="space-y-2">
            <div className="flex justify-between text-sm text-yellow-600">
              <span>Progress</span>
              <span>{formData.progress}%</span>
            </div>
            <div className="w-full bg-yellow-200 rounded-full h-4">
              <div
                className="h-4 rounded-full  from-yellow-500 to-green-500 transition-all duration-500 ease-out"
                style={{ width: `${formData.progress}%` }}
              ></div>
            </div>
          </div>

          {/* Quick Progress Buttons */}
          <div className="flex flex-wrap gap-2">
            {[0, 25, 50, 75, 100].map((value) => (
              <button
                key={value}
                onClick={() => handleProgressClick(value)}
                className={`px-3 py-2 text-sm rounded-lg transition-colors ${
                  formData.progress === value
                    ? "bg-yellow-600 text-white"
                    : "bg-yellow-100 text-yellow-700 hover:bg-yellow-200"
                }`}
              >
                {value}%
              </button>
            ))}
          </div>

          {/* Progress Status Messages */}
          {formData.progress === 0 && (
            <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
              <div className="text-sm text-yellow-700">
                🎯 Project is just starting. Set your initial milestones to
                track progress.
              </div>
            </div>
          )}
          {formData.progress > 0 && formData.progress < 100 && (
            <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
              <div className="text-sm text-green-700">
                📈 Project is {formData.progress}% complete. Keep up the good
                work!
              </div>
            </div>
          )}
          {formData.progress === 100 && (
            <div className="p-3 bg-purple-50 border border-purple-200 rounded-lg">
              <div className="text-sm text-purple-700">
                ✅ Project is 100% complete! Consider updating the status to
                "Completed".
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Status-Progress Relationship Info */}
      <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
        <div className="text-sm text-yellow-700">
          <strong>Note:</strong> When progress reaches 100%, it's recommended to
          set the status to "Completed". Similarly, if the project is "On Hold"
          or "Cancelled", progress typically stops.
        </div>
      </div>
    </div>
  );
});

export const Step8 = React.memo(({ formData, duration, mode }) => {
  const getStatusColor = (status) => {
    const statusOption = STATUS_OPTIONS.find((s) => s.value === status);
    return statusOption ? statusOption.color : "text-yellow-600";
  };

  const getStatusBgColor = (status) => {
    const statusOption = STATUS_OPTIONS.find((s) => s.value === status);
    return statusOption ? statusOption.bgColor : "bg-yellow-100";
  };

  const calculateProgressColor = (progress) => {
    if (progress < 25) return "text-red-600";
    if (progress < 50) return "text-orange-600";
    if (progress < 75) return "text-yellow-600";
    return "text-green-600";
  };

  const calculateProgressBg = (progress) => {
    if (progress < 25) return "bg-red-100";
    if (progress < 50) return "bg-orange-100";
    if (progress < 75) return "bg-yellow-100";
    return "bg-green-100";
  };

  // Fetch managers and workers for display
  const { data: managersData } = useGetManagersQuery();
  const { data: workersData } = useGetWorkersQuery();

  const managers = managersData?.data || [];
  const workers = workersData?.data || [];

  const getManagerName = (managerId) => {
    const manager = managers.find((m) => m._id === managerId);
    return manager ? `${manager.firstName} ${manager.lastName}` : managerId;
  };

  const getWorkerName = (workerId) => {
    const worker = workers.find((w) => w._id === workerId);
    return worker ? `${worker.firstName} ${worker.lastName}` : workerId;
  };

  return (
    <div className="space-y-6">
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6">
        <div className="flex items-center space-x-3 mb-4">
          <Target className="h-6 w-6 text-yellow-600" />
          <h3 className="text-lg font-semibold text-yellow-900">
            {mode === "edit" ? "Project Update Summary" : "Project Summary"}
          </h3>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium text-yellow-700">
                Project Name
              </label>
              <p className="text-lg font-semibold text-yellow-900">
                {formData.name}
              </p>
            </div>
            <div>
              <label className="text-sm font-medium text-yellow-700">
                Client
              </label>
              <p className="text-lg font-semibold text-yellow-900">
                {formData.client}
              </p>
            </div>
            <div>
              <label className="text-sm font-medium text-yellow-700">
                Duration
              </label>
              <p className="text-lg font-semibold text-yellow-900">
                {duration} days
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium text-yellow-700">
                Total Budget
              </label>
              <p className="text-lg font-semibold text-yellow-900">
                {formData.budget.currency}{" "}
                {parseFloat(formData.budget.total || 0).toLocaleString()}
              </p>
            </div>
            <div>
              <label className="text-sm font-medium text-yellow-700">
                Status
              </label>
              <span
                className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${getStatusBgColor(
                  formData.status
                )} ${getStatusColor(formData.status)}`}
              >
                {STATUS_OPTIONS.find((s) => s.value === formData.status)?.label}
              </span>
            </div>
            <div>
              <label className="text-sm font-medium text-yellow-700">
                Progress
              </label>
              <div className="flex items-center space-x-3">
                <div className="flex-1 bg-yellow-200 rounded-full h-2">
                  <div
                    className={`h-2 rounded-full transition-all duration-500 ${calculateProgressBg(
                      formData.progress
                    )}`}
                    style={{ width: `${formData.progress}%` }}
                  ></div>
                </div>
                <span
                  className={`text-lg font-semibold ${calculateProgressColor(
                    formData.progress
                  )}`}
                >
                  {formData.progress}%
                </span>
              </div>
            </div>
            <div>
              <label className="text-sm font-medium text-yellow-700">
                Priority
              </label>
              <p className="text-lg font-semibold text-yellow-900 capitalize">
                {formData.priority}
              </p>
            </div>
            <div>
              <label className="text-sm font-medium text-yellow-700">
                Project Type
              </label>
              <p className="text-lg font-semibold text-yellow-900">
                {formData.projectType
                  .split("-")
                  .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
                  .join(" ")}
              </p>
            </div>
          </div>
        </div>

        {/* Progress & Status Summary */}
        <div className="mt-6 pt-6 border-t border-yellow-200">
          <h4 className="text-md font-semibold text-yellow-800 mb-3">
            Progress & Status Overview
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div
              className={`p-4 rounded-lg ${getStatusBgColor(formData.status)}`}
            >
              <div className="flex items-center space-x-2">
                <Activity className="h-5 w-5" />
                <div>
                  <div className="text-sm font-medium text-yellow-700">
                    Current Status
                  </div>
                  <div
                    className={`text-lg font-bold ${getStatusColor(
                      formData.status
                    )}`}
                  >
                    {
                      STATUS_OPTIONS.find((s) => s.value === formData.status)
                        ?.label
                    }
                  </div>
                </div>
              </div>
            </div>
            <div
              className={`p-4 rounded-lg ${calculateProgressBg(
                formData.progress
              )}`}
            >
              <div className="flex items-center space-x-2">
                <TrendingUp className="h-5 w-5" />
                <div>
                  <div className="text-sm font-medium text-yellow-700">
                    Progress
                  </div>
                  <div
                    className={`text-lg font-bold ${calculateProgressColor(
                      formData.progress
                    )}`}
                  >
                    {formData.progress}% Complete
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {formData.managers.length > 0 && (
          <div className="mt-6 pt-6 border-t border-yellow-200">
            <label className="text-sm font-medium text-yellow-700">
              Project Managers ({formData.managers.length})
            </label>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mt-2">
              {formData.managers.map((managerId, index) => (
                <div
                  key={managerId}
                  className="p-2 bg-white border border-yellow-100 rounded"
                >
                  <div className="font-medium">{getManagerName(managerId)}</div>
                  <div className="text-sm text-yellow-600">Manager</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {formData.workers.length > 0 && (
          <div className="mt-6 pt-6 border-t border-yellow-200">
            <label className="text-sm font-medium text-yellow-700">
              Project Workers ({formData.workers.length})
            </label>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mt-2">
              {formData.workers.map((worker, index) => (
                <div
                  key={index}
                  className="p-2 bg-white border border-yellow-100 rounded"
                >
                  <div className="font-medium">
                    {getWorkerName(worker.worker)}
                  </div>
                  <div className="text-sm text-yellow-600">{worker.role}</div>
                  <div className="text-xs text-yellow-500">
                    Start: {worker.startDate}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {formData.description && (
          <div className="mt-6 pt-6 border-t border-yellow-200">
            <label className="text-sm font-medium text-yellow-700">
              Description Preview
            </label>
            <div className="max-h-40 overflow-y-auto mt-2 bg-white p-3 rounded border border-yellow-100">
              <p className="text-sm text-yellow-900 whitespace-pre-wrap">
                {formData.description}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
});
