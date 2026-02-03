import React, { useState, useRef, useEffect } from "react";
import { ChevronDown, Check, X } from "lucide-react";

const MultiSelectDropdown = ({
  label,
  options,
  selectedValues,
  onSelectionChange,
  isLoading = false,
  placeholder = "Select options...",
  error,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const toggleOption = (value) => {
    const newSelection = selectedValues.includes(value)
      ? selectedValues.filter((item) => item !== value)
      : [...selectedValues, value];
    onSelectionChange(newSelection);
  };

  const removeOption = (value, e) => {
    e.stopPropagation();
    const newSelection = selectedValues.filter((item) => item !== value);
    onSelectionChange(newSelection);
  };

  const clearAll = (e) => {
    e.stopPropagation();
    onSelectionChange([]);
  };

  const getOptionName = (value) => {
    const option = options.find((opt) => opt._id === value);
    return option ? option.name : value;
  };

  const handleDropdownToggle = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsOpen(!isOpen);
  };

  // Debug: Log selected values and options
  console.log("MultiSelectDropdown - Selected:", selectedValues);
  console.log("MultiSelectDropdown - Options:", options);

  return (
    <div className="relative" ref={dropdownRef}>
      <label className="block text-sm font-semibold text-gray-800 mb-3">
        {label}
      </label>

      <div className="relative">
        <button
          type="button"
          onClick={handleDropdownToggle}
          className={`w-full px-4 py-3 text-left border-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-yellow-500 transition-all duration-200 ${
            error
              ? "border-red-300 bg-red-50"
              : "border-yellow-200 bg-white hover:border-yellow-300"
          } ${
            isOpen ? "ring-2 ring-yellow-500 border-yellow-500 shadow-sm" : ""
          }`}
        >
          <div className="flex justify-between items-center">
            <span
              className={`${
                selectedValues.length === 0 ? "text-gray-500" : "text-gray-900"
              }`}
            >
              {selectedValues.length > 0
                ? `${selectedValues.length} worker${
                    selectedValues.length > 1 ? "s" : ""
                  } selected`
                : placeholder}
            </span>
            <div className="flex items-center space-x-2">
              {selectedValues.length > 0 && (
                <span
                  onClick={clearAll}
                  className="text-gray-400 hover:text-gray-600 p-1 rounded transition-colors cursor-pointer"
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      clearAll(e);
                    }
                  }}
                >
                  <X className="h-4 w-4" />
                </span>
              )}
              <ChevronDown
                className={`h-4 w-4 transition-transform duration-200 ${
                  isOpen ? "rotate-180 text-yellow-600" : "text-gray-400"
                }`}
              />
            </div>
          </div>
        </button>

        {isOpen && (
          <div className="absolute z-50 w-full mt-2 bg-white border-2 border-gray-200 rounded-xl shadow-lg max-h-60 overflow-y-auto">
            {isLoading ? (
              <div className="px-4 py-3 text-sm text-gray-500">
                Loading workers...
              </div>
            ) : options.length === 0 ? (
              <div className="px-4 py-3 text-sm text-gray-500">
                No workers available
              </div>
            ) : (
              options.map((option) => {
                const isSelected = selectedValues.includes(option._id);
                console.log(`Option ${option.name} is selected:`, isSelected); // Debug

                return (
                  <div
                    key={option._id}
                    onClick={() => toggleOption(option._id)}
                    className={`flex items-center px-4 py-3 cursor-pointer transition-all duration-200 border-b border-yellow-100 last:border-b-0 ${
                      isSelected
                        ? "bg-primary-50 border-l-4 border-l-primary-600"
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
                        {option.name}
                      </div>
                      {option.email && (
                        <div className="text-xs text-gray-500 mt-1">
                          {option.email}
                        </div>
                      )}
                      {option.role && (
                        <div className="text-xs text-gray-500 capitalize mt-1">
                          {option.role}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>

      {/* Selected tags */}
      {selectedValues.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {selectedValues.map((value) => (
            <span
              key={value}
              className="inline-flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium bg-yellow-100 text-yellow-800 border border-yellow-200 group hover:bg-yellow-200 transition-all duration-200"
            >
              {getOptionName(value)}
              <span
                onClick={(e) => removeOption(value, e)}
                className="hover:bg-yellow-300 rounded-full p-1 transition-colors cursor-pointer"
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    removeOption(value, e);
                  }
                }}
              >
                <X className="h-3 w-3" />
              </span>
            </span>
          ))}
        </div>
      )}

      {error && (
        <p className="text-red-500 text-xs mt-2 font-medium">{error}</p>
      )}
    </div>
  );
};

export default MultiSelectDropdown;
