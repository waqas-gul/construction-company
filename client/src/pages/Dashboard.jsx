import  { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  Building,
  DollarSign,
  AlertTriangle,
  RefreshCw,
  Calendar,
  Activity,
  Zap,
  Users,
 ToolCase,
  Package,
} from "lucide-react";
import {
  fetchDashboardData,
  addRealTimeUpdate,
} from "../store/slices/dashboardSlice";
import { useQuery } from "@tanstack/react-query";
import api from "../services/api";
import socketService from "../services/socket";

// Components
import KPIWidget from "../components/Dashboard/KPIWidget";
import ProgressChart from "../components/Charts/ProgressChart";
import CostChart from "../components/Charts/CostChart";
import MaterialChart from "../components/Charts/MaterialChart";
import EquipmentChart from "../components/Charts/EquipmentChart";
import RecentActivity from "../components/Dashboard/RecentActivity";
import AlertsPanel from "../components/Dashboard/AlertsPanel";
import LoadingSpinner from "../components/UI/LoadingSpinner";

const Dashboard = () => {
  const dispatch = useDispatch();
  const {
    data: dashboardData,
    loading,
    error: reduxError,
  } = useSelector((state) => state.dashboard);
  const [lastUpdated, setLastUpdated] = useState(new Date());

  // Fetch dashboard data using React Query for better caching
  const {
    data: additionalData,
    isLoading: isAdditionalLoading,
    error: queryError,
    refetch: refetchQuery,
  } = useQuery({
    queryKey: ["dashboard-stats"],
    queryFn: async () => {
      const response = await api.get("/api/dashboard");
      return response.data;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  const handleRefresh = () => {
    setLastUpdated(new Date());
    refetchQuery();
    dispatch(fetchDashboardData());
  };

  useEffect(() => {
    dispatch(fetchDashboardData());
  }, [dispatch]);

  useEffect(() => {
    // Setup real-time listeners
    socketService.on("project-updated", (data) => {
      dispatch(
        addRealTimeUpdate({
          type: "project",
          message: `Project "${data.name}" was updated`,
          projectId: data._id,
          timestamp: new Date(),
        })
      );
    });

    socketService.on("site-updated", (data) => {
      dispatch(
        addRealTimeUpdate({
          type: "site",
          message: `Site progress updated to ${data.progress}%`,
          siteId: data.siteId,
          timestamp: new Date(),
        })
      );
    });

    socketService.on("timesheet-submitted", (data) => {
      dispatch(
        addRealTimeUpdate({
          type: "timesheet",
          message: `New timesheet submitted by ${
            data.workerId?.name || "worker"
          }`,
          projectId: data.projectId,
          timestamp: new Date(),
        })
      );
    });

    return () => {
      socketService.off("project-updated");
      socketService.off("site-updated");
      socketService.off("timesheet-submitted");
    };
  }, [dispatch]);

  // Handle loading state
  if (loading || isAdditionalLoading) {
    return (
      <div className="min-h-screen bg-linear-to-br from-yellow-50 to-amber-50 flex items-center justify-center">
        <div className="text-center">
          <LoadingSpinner size="large" />
          <p className="mt-4 text-yellow-900 text-lg">
            Loading dashboard data...
          </p>
          <p className="text-sm text-yellow-700">
            Preparing your construction insights
          </p>
        </div>
      </div>
    );
  }

  // Handle error state
  const error = queryError || reduxError;
  if (error) {
    return (
      <div className="min-h-screen bg-linear-to-br from-yellow-50 to-amber-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full text-center">
          <div className="bg-white rounded-2xl shadow-lg p-8 border border-yellow-200">
            <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <AlertTriangle className="h-8 w-8 text-yellow-600" />
            </div>
            <h3 className="text-xl font-bold text-yellow-900 mb-2">
              Unable to Load Dashboard
            </h3>
            <p className="text-yellow-700 mb-6">
              {error.message ||
                "There was an error loading the dashboard data. Please try again."}
            </p>
            <button
              onClick={handleRefresh}
              className="w-full flex items-center justify-center space-x-2 px-6 py-3 bg-linear-to-r from-yellow-600 to-yellow-700 text-white rounded-xl hover:from-yellow-700 hover:to-yellow-800 transition-all duration-200 shadow-lg hover:shadow-xl"
            >
              <RefreshCw className="h-4 w-4" />
              <span>Try Again</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  const data = additionalData?.data ||
    dashboardData || {
      kpis: {
        activeProjects: 0,
        teamMembers: 0,
        budgetUtilization: 0,
        openIncidents: 0,
        totalProjects: 0,
        activeSites: 0,
        onTimePercentage: 0,
      },
      progressData: [],
      costData: [],
      materialConsumption: [],
      equipmentUtilization: [],
      recentActivities: [],
      alerts: {
        lowStock: 0,
        maintenance: 0,
        incidents: 0,
      },
      notifications: [],
    };

  const kpis = [
    {
      title: "Active Projects",
      value: data?.kpis?.activeProjects || 0,
      total: data?.kpis?.totalProjects || 0,
      icon: Building,
      color: "yellow",
      change: data?.kpis?.onTimePercentage
        ? `+${data.kpis.onTimePercentage}%`
        : "+0%",
      trend: "up",
      description: "Currently in progress",
    },
    {
      title: "Active Sites",
      value: data?.kpis?.activeSites || 0,
      icon: Activity,
      color: "yellow",
      change: "+8%",
      trend: "up",
      description: "Active work locations",
    },
    {
      title: "Budget Utilization",
      value: `${data?.kpis?.budgetUtilization || 0}%`,
      icon: DollarSign,
      color: "yellow",
      change: data?.kpis?.budgetUtilization
        ? `${data.kpis.budgetUtilization > 80 ? "-" : "+"}2%`
        : "+0%",
      trend: data?.kpis?.budgetUtilization > 80 ? "down" : "up",
      description: "Of total budget",
    },
    {
      title: "Open Incidents",
      value: data?.kpis?.openIncidents || 0,
      icon: AlertTriangle,
      color: "yellow",
      change: data?.kpis?.openIncidents > 0 ? "+3%" : "0%",
      trend: data?.kpis?.openIncidents > 0 ? "up" : "down",
      description: "Requiring attention",
    },
  ];

  const stats = [
    {
      label: "Low Stock Items",
      value: data?.alerts?.lowStock || 0,
      color: "text-yellow-600",
      bgColor: "bg-yellow-50",
      borderColor: "border-yellow-200",
      icon: Package,
    },
    {
      label: "Maintenance Due",
      value: data?.alerts?.maintenance || 0,
      color: "text-yellow-600",
      bgColor: "bg-green-50",
      borderColor: "border-yellow-200",
      icon: ToolCase ,
    },
    {
      label: "Team Members",
      value: data?.kpis?.teamMembers || 0,
      color: "text-yellow-600",
      bgColor: "bg-blue-50",
      borderColor: "border-yellow-200",
      icon: Users,
    },
  ];

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <div className="bg-white border-b border-yellow-200 shadow-yellow-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex-1">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-linear-to-br from-yellow-600 to-yellow-700 rounded-xl flex items-center justify-center">
                  <Zap className="h-5 w-5 text-white" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-yellow-900">
                    Project Dashboard
                  </h1>
                  <p className="text-yellow-600 mt-1">
                    Real-time overview of construction operations and
                    performance
                  </p>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-right">
                <div className="flex items-center gap-2 text-sm text-yellow-500">
                  <Calendar className="h-4 w-4" />
                  <span>Last updated: {lastUpdated.toLocaleTimeString()}</span>
                </div>
                <p className="text-xs text-yellow-400 mt-1">
                  Auto-refreshes every 5 minutes
                </p>
              </div>
              <button
                onClick={handleRefresh}
                className="flex items-center gap-2 px-4 py-2 text-sm bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 cursor-pointer transition-colors duration-200 shadow-sm"
              >
                <RefreshCw className="h-4 w-4" />
                Refresh
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          {stats.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <div
                key={index}
                className={`${stat.bgColor} ${stat.borderColor} border rounded-2xl p-4 text-center backdrop-blur-sm hover:shadow-md shadow-yellow-100 transition-shadow duration-200`}
              >
                <div className="flex items-center justify-center gap-2 mb-2">
                  <Icon className="h-5 w-5 text-yellow-600" />
                  <div className={`text-2xl font-bold ${stat.color}`}>
                    {stat.value}
                  </div>
                </div>
                <div className="text-sm text-yellow-900">{stat.label}</div>
              </div>
            );
          })}
        </div>

        {/* KPI Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {kpis.map((kpi, index) => (
            <KPIWidget key={index} {...kpi} />
          ))}
        </div>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-8 mb-8">
          {/* Project Progress */}
          <div className="bg-white rounded-2xl shadow-sm shadow-yellow-200 border border-yellow-200 p-6 hover:shadow-lg transition-shadow duration-300">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-yellow-900 flex items-center gap-2">
                <Activity className="h-5 w-5 text-yellow-600" />
                Project Progress Tracking
              </h3>
              <span className="text-sm text-yellow-500 bg-yellow-100 px-3 py-1 rounded-full">
                Real-time
              </span>
            </div>
            <div className="h-80">
              <ProgressChart data={data?.progressData || []} />
            </div>
          </div>

          {/* Budget vs Actual */}
          <div className="bg-white rounded-2xl shadow-sm border shadow-yellow-200 border-yellow-200 p-6 hover:shadow-lg transition-shadow duration-300">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-yellow-900 flex items-center gap-2">
                <DollarSign className="h-5 w-5 text-yellow-600" />
                Budget vs Actual Spending
              </h3>
              <span className="text-sm text-yellow-500 bg-yellow-100 px-3 py-1 rounded-full">
                This Month
              </span>
            </div>
            <div className="h-80">
              <CostChart data={data?.costData || []} />
            </div>
          </div>
        </div>

        {/* Second Row Charts */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-8 mb-8">
          {/* Material Consumption */}
          <div className="bg-white rounded-2xl shadow-sm border shadow-yellow-200 border-yellow-200 p-6 hover:shadow-lg transition-shadow duration-300">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-yellow-900 flex items-center gap-2">
                <Package className="h-5 w-5 text-yellow-600" />
                Material Consumption
              </h3>
              <span className="text-sm text-yellow-500 bg-yellow-100 px-3 py-1 rounded-full">
                Top 10 Materials
              </span>
            </div>
            <div className="h-80">
              <MaterialChart data={data?.materialConsumption || []} />
            </div>
          </div>

          {/* Equipment Utilization */}
          <div className="bg-white rounded-2xl shadow-sm border shadow-yellow-200 border-yellow-200 p-6 hover:shadow-lg transition-shadow duration-300">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-yellow-900 flex items-center gap-2">
               <ToolCase  className="h-5 w-5 text-yellow-600" />
                Equipment Utilization
              </h3>
              <span className="text-sm text-yellow-500 bg-yellow-100 px-3 py-1 rounded-full">
                By Category
              </span>
            </div>
            <div className="h-80">
              <EquipmentChart data={data?.equipmentUtilization || []} />
            </div>
          </div>
        </div>

        {/* Bottom Section */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
          {/* Recent Activity */}
          <div className="xl:col-span-2 bg-white rounded-2xl shadow-sm border shadow-yellow-200 border-yellow-200 p-6 hover:shadow-lg transition-shadow duration-300">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-yellow-900 flex items-center gap-2">
                <Activity className="h-5 w-5 text-yellow-600" />
                Recent Activity
              </h3>
              <span className="text-sm text-yellow-500 bg-yellow-100 px-3 py-1 rounded-full">
                Last 24 hours
              </span>
            </div>
            <RecentActivity activities={data?.recentActivities || []} />
          </div>

          {/* Right Sidebar */}
          <div className="space-y-6">
            {/* Alerts Panel */}
            <AlertsPanel alerts={data?.alerts} />

            {/* Real-time Updates */}
            <div className="bg-white rounded-2xl shadow-sm border shadow-yellow-200 border-yellow-200 p-6 hover:shadow-lg transition-shadow duration-300">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-yellow-900 flex items-center gap-2">
                  <Zap className="h-5 w-5 text-yellow-600" />
                  Live Updates
                </h3>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                  <span className="text-xs text-yellow-500">Live</span>
                </div>
              </div>
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {data?.notifications?.slice(0, 8).map((notification, index) => (
                  <div
                    key={index}
                    className="flex items-start gap-3 p-3 bg-yellow-50 rounded-xl border border-yellow-200 hover:border-yellow-300 transition-all duration-200"
                  >
                    <div
                      className={`shrink-0 w-3 h-3 mt-1.5 rounded-full ${
                        notification.priority === "high"
                          ? "bg-red-500 animate-pulse"
                          : "bg-yellow-500"
                      }`}
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-yellow-900 leading-tight">
                        {notification.message}
                      </p>
                      <p className="text-xs text-yellow-500 mt-1.5">
                        {new Date().toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </p>
                    </div>
                  </div>
                ))}
                {(!data?.notifications || data.notifications.length === 0) && (
                  <div className="text-center py-8 text-yellow-500">
                    <Activity className="h-8 w-8 mx-auto mb-2 opacity-50" />
                    <p className="text-sm">No recent updates</p>
                  </div>
                )}
              </div>
            </div>

            {/* Quick Stats */}
            <div className="bg-linear-to-br from-yellow-600 to-yellow-700 rounded-2xl p-6 text-white">
              <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <Zap className="h-5 w-5" />
                Performance Summary
              </h3>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-yellow-100">On-time Projects</span>
                  <span className="font-semibold">
                    {data?.kpis?.onTimePercentage || 0}%
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-yellow-100">Budget Health</span>
                  <span className="font-semibold">
                    {data?.kpis?.budgetUtilization <= 80 ? "Good" : "Watch"}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-yellow-100">Active Teams</span>
                  <span className="font-semibold">
                    {data?.kpis?.activeSites || 0}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
