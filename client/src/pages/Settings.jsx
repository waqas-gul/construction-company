import React from "react";
import {
  Settings as SettingsIcon,
  User,
  Shield,
  Bell,
  Database,
} from "lucide-react";

const Settings = () => {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Settings</h1>
          <p className="text-gray-600 mt-1">
            Manage application settings and preferences
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Sidebar */}
        <div className="lg:col-span-1">
          <nav className="space-y-1">
            <button className="w-full flex items-center space-x-3 px-3 py-2 text-sm font-medium rounded-lg bg-primary-50 text-primary-700 border-r-2 border-primary-700">
              <User className="h-4 w-4" />
              <span>Profile</span>
            </button>
            <button className="w-full flex items-center space-x-3 px-3 py-2 text-sm font-medium rounded-lg text-gray-600 hover:bg-gray-50 hover:text-gray-900">
              <Shield className="h-4 w-4" />
              <span>Security</span>
            </button>
            <button className="w-full flex items-center space-x-3 px-3 py-2 text-sm font-medium rounded-lg text-gray-600 hover:bg-gray-50 hover:text-gray-900">
              <Bell className="h-4 w-4" />
              <span>Notifications</span>
            </button>
            <button className="w-full flex items-center space-x-3 px-3 py-2 text-sm font-medium rounded-lg text-gray-600 hover:bg-gray-50 hover:text-gray-900">
              <Database className="h-4 w-4" />
              <span>Data Management</span>
            </button>
          </nav>
        </div>

        {/* Main Content */}
        <div className="lg:col-span-3">
          <div className="card p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-6">
              Profile Settings
            </h2>

            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    First Name
                  </label>
                  <input type="text" className="input" placeholder="John" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Last Name
                  </label>
                  <input type="text" className="input" placeholder="Doe" />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email Address
                </label>
                <input
                  type="email"
                  className="input"
                  placeholder="john.doe@example.com"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Phone Number
                </label>
                <input
                  type="tel"
                  className="input"
                  placeholder="+1 (555) 123-4567"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Department
                </label>
                <select className="input">
                  <option>Project Management</option>
                  <option>Site Engineering</option>
                  <option>Procurement</option>
                  <option>Safety</option>
                  <option>Accounting</option>
                </select>
              </div>

              <div className="flex justify-end">
                <button className="btn btn-primary">Save Changes</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;
