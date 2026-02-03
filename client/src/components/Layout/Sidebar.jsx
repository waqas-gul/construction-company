import React from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  LayoutDashboard,
  Building,
  MapPin,
  Package,
  Truck,
  Clock,
  ShoppingCart,
  ShieldAlert,
  BarChart3,
  Settings,
  Users,
  FileText,
  Calendar,
  Bell,
  HelpCircle,
  LogOut,
  ChevronRight,
  Sparkles,
  Home,
} from "lucide-react";
import { logout } from "../../store/slices/authSlice";

const Sidebar = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { sidebarOpen } = useSelector((state) => state.ui);
  const { user } = useSelector((state) => state.auth);

  const navigation = [
    {
      name: "Dashboard",
      href: "/",
      icon: LayoutDashboard,
      badge: "New",
      badgeColor: "bg-green-100 text-green-700 border border-green-200",
    },
    {
      name: "Projects",
      href: "/projects",
      icon: Building,
      count: 8,
    },
    {
      name: "Sites",
      href: "/sites",
      icon: MapPin,
      count: 12,
    },
    {
      name: "Team",
      href: "/teams",
      icon: Users,
      count: 2,
    },
    {
      name: "Materials",
      href: "/materials",
      icon: Package,
      count: 24,
    },
    {
      name: "Equipment",
      href: "/equipment",
      icon: Truck,
      count: 15,
    },
    {
      name: "Timesheets",
      href: "/timesheets",
      icon: Clock,
    },
    {
      name: "Schedule",
      href: "/schedule",
      icon: Calendar,
    },
    {
      name: "Procurement",
      href: "/procurement",
      icon: ShoppingCart,
      badge: "Hot",
      badgeColor: "bg-orange-100 text-orange-700 border border-orange-200",
    },
    {
      name: "Safety",
      href: "/safety",
      icon: ShieldAlert,
    },
    {
      name: "Reports",
      href: "/reports",
      icon: BarChart3,
    },
    {
      name: "Documents",
      href: "/documents",
      icon: FileText,
    },
  ];

  const secondaryNavigation = [
    { name: "Notifications", href: "/notifications", icon: Bell, count: 3 },
    { name: "Help & Support", href: "/help", icon: HelpCircle },
    { name: "Settings", href: "/settings", icon: Settings },
  ];

  const handleLogout = () => {
    // Dispatch logout action
    dispatch(logout());
    // Redirect to login page
    navigate("/login");
    // Optional: Show success message
    console.log("Logged out successfully");
  };

  const canAccess = (item) => {
    if (user?.role === "worker") {
      return ["/", "/timesheets", "/schedule", "/help"].includes(item.href);
    }
    if (user?.role === "foreman") {
      return !["/procurement", "/settings", "/reports"].includes(item.href);
    }
    return true;
  };

  const getInitials = (name) => {
    return (
      name
        ?.split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase() || "U"
    );
  };

  const getRoleColor = (role) => {
    const colors = {
      manager: "bg-purple-500",
      engineer: "bg-blue-500",
      foreman: "bg-green-500",
      worker: "bg-orange-500",
      admin: "bg-red-500",
    };
    return colors[role] || "bg-gray-500";
  };

  const getRoleBadgeColor = (role) => {
    const colors = {
      manager: "bg-purple-100 text-purple-700 border-purple-200",
      engineer: "bg-blue-100 text-blue-700 border-blue-200",
      foreman: "bg-green-100 text-green-700 border-green-200",
      worker: "bg-orange-100 text-orange-700 border-orange-200",
      admin: "bg-red-100 text-red-700 border-red-200",
    };
    return colors[role] || "bg-gray-100 text-gray-700 border-gray-200";
  };

  return (
    <div
      className={`
        fixed inset-y-0 left-0 z-50 bg-white border-r  border-yellow-100 transition-all duration-300 ease-in-out
        ${sidebarOpen ? "w-72" : "w-20"}
        flex flex-col
      `}
    >
      {/* Logo Section */}
      <div className="flex items-center justify-between h-20 px-4 border-b border-yellow-100  from-white to-gray-50/50">
        {sidebarOpen ? (
          <div className="flex items-center space-x-3">
            <div className="relative">
              <div className="w-10 h-10  from-yellow-500 to-yellow-600 rounded-xl flex items-center justify-center shadow-lg shadow-yellow-500/25">
                <Building className="h-6 w-6 text-yellow-300" />
              </div>
              <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-400 rounded-full border-2 border-white"></div>
            </div>
            <div>
              <span className="text-xl font-bold text-yellow-900 block leading-tight">
                ConstructPro
              </span>
              <span className="text-xs text-yellow-500 block">
                Construction Management
              </span>
            </div>
          </div>
        ) : (
          <div className="relative mx-auto">
            <div className="w-10 h-10  from-blue-500 to-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/25">
              <Building className="h-6 w-6 text-white" />
            </div>
            <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-400 rounded-full border-2 border-white"></div>
          </div>
        )}
      </div>

      {/* Navigation Section */}
      <div className="flex-1 overflow-y-auto py-6">
        {/* Main Navigation */}
        <div className="px-3 space-y-1">
          {sidebarOpen && (
            <div className="px-3 mb-4">
              <span className="text-xs font-semibold text-yellow-900 uppercase tracking-wider">
                Main Menu
              </span>
            </div>
          )}

          <ul className="space-y-1">
            {navigation.map((item) => {
              if (!canAccess(item)) return null;

              const Icon = item.icon;
              return (
                <li key={item.name}>
                  <NavLink
                    to={item.href}
                    className={({ isActive }) =>
                      `group flex items-center  px-3 py-3 text-sm font-medium rounded-xl transition-all duration-200 relative overflow-hidden ${
                        isActive
                          ? "bg-yellow-50 text-yellow-700 shadow-sm  shadow-yellow-200 border-l-4 border-yellow-500"
                          : "text-gray-600 hover:bg-yellow-50  hover:text-yellow-900 hover:shadow-sm shadow-yellow-200"
                      } ${sidebarOpen ? "justify-start" : "justify-center"}`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        {/* Active indicator glow */}
                        {isActive && (
                          <div className="absolute inset-0 bg-linear-to-r from-blue-50/50 to-transparent"></div>
                        )}

                        <Icon
                          className={`h-5 w-5 shrink-0 ${
                            sidebarOpen ? "mr-3" : ""
                          } transition-transform group-hover:scale-110 `}
                        />

                        {sidebarOpen && (
                          <div className="flex items-center justify-between flex-1 min-w-0">
                            <span className="truncate font-medium">
                              {item.name}
                            </span>
                            <div className="flex items-center space-x-1 ml-2">
                              {item.badge && (
                                <span
                                  className={`text-xs px-1.5 py-0.5 rounded-full ${item.badgeColor} font-medium border`}
                                >
                                  {item.badge}
                                </span>
                              )}
                              {item.count && (
                                <span className="text-xs bg-yellow-100 text-yellow-600 px-1.5 py-0.5 rounded-full min-w-6 text-center border border-yellow-200">
                                  {item.count}
                                </span>
                              )}
                            </div>
                          </div>
                        )}

                        {/* Hover arrow */}
                        {sidebarOpen && (
                          <ChevronRight className="h-4 w-4 text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity ml-1" />
                        )}
                      </>
                    )}
                  </NavLink>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Secondary Navigation */}
        <div className="mt-8 px-3 space-y-1">
          {sidebarOpen && (
            <div className="px-3 mb-4">
              <span className="text-xs font-semibold text-yellow-900 uppercase tracking-wider">
                Support
              </span>
            </div>
          )}

          <ul className="space-y-1">
            {secondaryNavigation.map((item) => {
              if (!canAccess(item)) return null;

              const Icon = item.icon;
              return (
                <li key={item.name}>
                  <NavLink
                    to={item.href}
                    className={({ isActive }) =>
                      `group flex items-center px-3 py-3 text-sm font-medium rounded-xl transition-all duration-200 ${
                        isActive
                          ? "bg-yellow-100 text-yellow-900 border-l-4 border-yellow-400"
                          : "text-gray-500 hover:bg-yellow-50 hover:text-yellow-700"
                      } ${sidebarOpen ? "justify-start" : "justify-center"}`
                    }
                  >
                    <Icon className={`h-5 w-5  ${sidebarOpen ? "mr-3" : ""}`} />
                    {sidebarOpen && (
                      <div className="flex items-center justify-between flex-1">
                        <span className="truncate">{item.name}</span>
                        {item.count && (
                          <span className="text-xs bg-red-100 text-red-600 px-1.5 py-0.5 rounded-full min-w-6 text-center border border-red-200">
                            {item.count}
                          </span>
                        )}
                      </div>
                    )}
                  </NavLink>
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      {/* User Profile Section */}
      <div className="border-t border-gray-200 from-gray-50 to-white p-4">
        {sidebarOpen ? (
          <div className="flex items-center space-x-3">
            <div className="relative">
              <div
                className={`w-12 h-12 ${getRoleColor(
                  user?.role
                )} rounded-xl flex items-center justify-center text-white font-semibold text-lg shadow-lg`}
              >
                {getInitials(user?.name)}
              </div>
              <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-400 rounded-full border-2 border-white"></div>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-gray-900 truncate">
                {user?.name || "User Name"}
              </p>
              <div className="flex items-center space-x-2 mt-1">
                <span
                  className={`text-xs px-2 py-1 rounded-full ${getRoleBadgeColor(
                    user?.role
                  )} border capitalize`}
                >
                  {user?.role || "Role"}
                </span>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center justify-center w-8 h-8 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
              title="Logout"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <div className="flex flex-col items-center space-y-3">
            <div className="relative">
              <div
                className={`w-10 h-10 ${getRoleColor(
                  user?.role
                )} rounded-xl flex items-center justify-center text-white font-semibold text-sm shadow-lg`}
              >
                {getInitials(user?.name)}
              </div>
              <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-green-400 rounded-full border-2 border-white"></div>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center justify-center w-8 h-8 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
              title="Logout"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>

      {/* Bottom Status Bar */}
      {sidebarOpen && (
        <div className="px-4 py-3 from-blue-50 to-blue-100/50 border-t border-blue-200/30">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-green-400 rounded-full"></div>
              <span className="text-xs font-medium text-gray-700">
                All Systems Operational
              </span>
            </div>
            <span className="text-xs text-gray-500 bg-white px-2 py-1 rounded-full border border-gray-200">
              v2.1.0
            </span>
          </div>
        </div>
      )}
    </div>
  );
};

export default Sidebar;
