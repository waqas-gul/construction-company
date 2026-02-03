import Project from '../models/Project.js';
import Site from '../models/Site.js';
import Timesheet from '../models/Timesheet.js';
import Material from '../models/Material.js';
import Equipment from '../models/Equipment.js';
import Incident from '../models/Incident.js';
import Invoice from '../models/Invoice.js';

// @desc    Get dashboard data
// @route   GET /api/dashboard
// @access  Private
export const getDashboardData = async (req, res) => {
    try {
        const userId = req.user.id;
        const userRole = req.user.role;

        // Base query for role-based data filtering
        let projectQuery = {};
        let siteQuery = {};

        if (userRole === 'manager') {
            projectQuery.manager = userId;
        } else if (['engineer', 'foreman', 'worker'].includes(userRole)) {
            console.log('🔵 3b. Worker role - fetching assigned sites...');
            try {
                const userSites = await Site.find({ assignedWorkers: userId }).select('projectId');

                const projectIds = [...new Set(userSites.map(site => site.projectId.toString()))];

                projectQuery._id = { $in: projectIds };
                siteQuery.assignedWorkers = userId;
            } catch (siteError) {
                console.error('🔴 3e. Error fetching user sites:', siteError);
                throw siteError;
            }
        }



        // Get counts

        let activeProjects, totalProjects, activeSites, openIncidents;

        try {
            activeProjects = await Project.countDocuments({
                ...projectQuery,
                status: 'active'
            });

        } catch (error) {
            console.error('🔴 6b. Error counting active projects:', error);
            activeProjects = 0;
        }


        try {
            totalProjects = await Project.countDocuments(projectQuery);

        } catch (error) {
            console.error('🔴 7b. Error counting total projects:', error);
            totalProjects = 0;
        }


        try {
            activeSites = await Site.countDocuments({
                ...siteQuery,
                status: 'active'
            });

        } catch (error) {
            console.error('🔴 8b. Error counting active sites:', error);
            activeSites = 0;
        }


        try {
            openIncidents = await Incident.countDocuments({
                status: { $in: ['open', 'under-investigation'] }
            });

        } catch (error) {
            console.error('🔴 9b. Error counting incidents:', error);
            openIncidents = 0;
        }


        let projects = [];
        try {
            projects = await Project.find(projectQuery)
                .select('name progress budget milestones startDate endDate')
                .populate('sites', 'progress');

        } catch (error) {
            console.error('🔴 10c. Error fetching projects:', error);
            projects = [];
        }


        let totalBudget = 0;
        let spentBudget = 0;
        let budgetUtilization = 0;
        let onTimeProjects = 0;
        let onTimePercentage = 0;

        try {
            totalBudget = projects.reduce((sum, project) => sum + (project.budget?.total || 0), 0);
            spentBudget = projects.reduce((sum, project) => sum + (project.budget?.spent || 0), 0);
            budgetUtilization = totalBudget > 0 ? (spentBudget / totalBudget * 100).toFixed(2) : 0;


            onTimeProjects = projects.filter(project => {
                if (!project.startDate || !project.endDate) return false;
                const today = new Date();
                const expectedProgress = calculateExpectedProgress(project.startDate, project.endDate, today);
                return project.progress >= expectedProgress;
            }).length;

            onTimePercentage = totalProjects > 0 ? (onTimeProjects / totalProjects * 100).toFixed(2) : 0;

        } catch (error) {
            console.error('🔴 11c. Error calculating KPIs:', error);
        }


        let recentTimesheets = [];
        try {
            const projectIds = projects.map(p => p._id);


            if (projectIds.length > 0) {
                recentTimesheets = await Timesheet.find({ projectId: { $in: projectIds } })
                    .populate('workerId', 'name')
                    .populate('projectId', 'name')
                    .populate('siteId', 'name')
                    .sort({ createdAt: -1 })
                    .limit(10);
            } else {
                console.log('🔵 12c. No project IDs, skipping timesheets');
            }
        } catch (error) {
            console.error('🔴 12d. Error fetching timesheets:', error);
            recentTimesheets = [];
        }

        // Get material alerts - FIXED VERSION

        let lowStockMaterials = [];
        try {

            lowStockMaterials = await Material.aggregate([
                {
                    $match: {
                        $expr: {
                            $lte: [
                                '$stockLevel',
                                { $multiply: ['$reorderPoint', 1.2] }
                            ]
                        }
                    }
                },
                {
                    $project: {
                        name: 1,
                        stockLevel: 1,
                        reorderPoint: 1
                    }
                }
            ]);

        } catch (error) {

            lowStockMaterials = [];
        }

        // Get equipment maintenance alerts

        let maintenanceAlerts = [];
        try {
            maintenanceAlerts = await Equipment.find({
                $or: [
                    { nextMaintenance: { $lte: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) } },
                    { status: 'maintenance' }
                ]
            }).select('name nextMaintenance status');

        } catch (error) {

            maintenanceAlerts = [];
        }

        // Get project progress data for charts

        let progressData = [];
        try {
            progressData = projects.map(project => {
                const planned = project.startDate && project.endDate ?
                    calculateExpectedProgress(project.startDate, project.endDate, new Date()) : 0;
                return {
                    name: project.name,
                    planned: planned,
                    actual: project.progress || 0,
                    budget: budgetUtilization
                };
            });

        } catch (error) {
            console.error('🔴 15b. Error preparing progress data:', error);
            progressData = [];
        }

        // Get cost data for charts
        let costData = [];
        try {
            costData = projects.map(project => ({
                name: project.name,
                budget: project.budget?.total || 0,
                spent: project.budget?.spent || 0,
                remaining: (project.budget?.total || 0) - (project.budget?.spent || 0)
            }));

        } catch (error) {
            console.error('🔴 16b. Error preparing cost data:', error);
            costData = [];
        }

        // Get material consumption data

        let materials = [];
        try {
            materials = await Material.aggregate([
                {
                    $lookup: {
                        from: 'usagehistories',
                        localField: 'usageHistory',
                        foreignField: '_id',
                        as: 'usageData'
                    }
                },
                {
                    $project: {
                        name: 1,
                        monthlyUsage: 1,
                        stockLevel: 1,
                        usageData: 1
                    }
                },
                { $sort: { monthlyUsage: -1 } },
                { $limit: 10 }
            ]);
        } catch (error) {
            console.error('🔴 17b. Error fetching material consumption:', error);
            console.error('🔴 17c. Full error details:', error.message);
            materials = [];
        }

        // Get equipment utilization

        let equipment = [];
        try {
            equipment = await Equipment.aggregate([
                {
                    $group: {
                        _id: '$type',
                        count: { $sum: 1 },
                        totalHours: { $sum: '$hoursUsed' },
                        avgUtilization: { $avg: '$utilizationRate' }
                    }
                }
            ]);

        } catch (error) {
            console.error('🔴 18b. Error fetching equipment utilization:', error);
            console.error('🔴 18c. Full error details:', error.message);
            equipment = [];
        }


        const responseData = {
            kpis: {
                activeProjects,
                totalProjects,
                activeSites,
                openIncidents,
                budgetUtilization: parseFloat(budgetUtilization),
                onTimePercentage: parseFloat(onTimePercentage),
                teamMembers: 0 // You might want to add user count here
            },
            progressData,
            costData,
            materialConsumption: materials,
            equipmentUtilization: equipment,
            recentActivities: recentTimesheets,
            alerts: {
                lowStock: lowStockMaterials.length,
                maintenance: maintenanceAlerts.length,
                incidents: openIncidents
            },
            notifications: [
                ...lowStockMaterials.map(material => ({
                    type: 'material',
                    message: `Low stock alert: ${material.name} (${material.stockLevel} remaining)`,
                    priority: 'high'
                })),
                ...maintenanceAlerts.map(equipment => ({
                    type: 'equipment',
                    message: `Maintenance due: ${equipment.name}`,
                    priority: equipment.status === 'maintenance' ? 'high' : 'medium'
                }))
            ]
        };


        res.json({
            success: true,
            data: responseData
        });

    } catch (error) {


        res.status(500).json({
            success: false,
            message: 'Error fetching dashboard data',
            error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
        });
    }
};

// Helper function to calculate expected progress
const calculateExpectedProgress = (startDate, endDate, currentDate) => {
    try {
        const start = new Date(startDate);
        const end = new Date(endDate);
        const current = new Date(currentDate);

        const totalDuration = end - start;
        const elapsedDuration = current - start;

        if (elapsedDuration <= 0) return 0;
        if (elapsedDuration >= totalDuration) return 100;

        return Math.min(100, Math.max(0, (elapsedDuration / totalDuration) * 100));
    } catch (error) {
        console.error('🔴 Error in calculateExpectedProgress:', error);
        return 0;
    }
};