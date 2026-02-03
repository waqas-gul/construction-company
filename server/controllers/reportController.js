import Project from '../models/Project.js';
import Timesheet from '../models/Timesheet.js';
import Material from '../models/Material.js';
import Equipment from '../models/Equipment.js';
import Incident from '../models/Incident.js';

// @desc    Get project progress report
// @route   GET /api/reports/project-progress
// @access  Private
export const getProjectProgressReport = async (req, res) => {
    try {
        const { projectId } = req.query;

        const query = {};
        if (projectId) {
            query._id = projectId;
        }

        const projects = await Project.find(query)
            .populate('sites', 'name progress')
            .populate('milestones')
            .select('name code progress budget milestones sites');

        const reportData = projects.map(project => ({
            name: project.name,
            code: project.code,
            progress: project.progress,
            budget: project.budget,
            sites: project.sites,
            milestones: project.milestones
        }));

        res.json({
            success: true,
            data: reportData
        });
    } catch (error) {
        console.error('Project progress report error:', error);
        res.status(500).json({
            success: false,
            message: 'Error generating project progress report',
            error: error.message
        });
    }
};

// @desc    Get cost report
// @route   GET /api/reports/costs
// @access  Private
export const getCostReport = async (req, res) => {
    try {
        const { startDate, endDate, projectId } = req.query;

        const query = {};
        if (projectId) {
            query.projectId = projectId;
        }

        const projects = await Project.find(query).select('name code budget');

        const costData = projects.map(project => ({
            name: project.name,
            code: project.code,
            totalBudget: project.budget.total,
            spent: project.budget.spent,
            remaining: project.budget.total - project.budget.spent,
            utilization: ((project.budget.spent / project.budget.total) * 100).toFixed(2)
        }));

        res.json({
            success: true,
            data: costData
        });
    } catch (error) {
        console.error('Cost report error:', error);
        res.status(500).json({
            success: false,
            message: 'Error generating cost report',
            error: error.message
        });
    }
};

// @desc    Get timesheet report
// @route   GET /api/reports/timesheets
// @access  Private
export const getTimesheetReport = async (req, res) => {
    try {
        const { startDate, endDate, projectId } = req.query;

        const query = { status: 'approved' };

        if (startDate && endDate) {
            query.date = {
                $gte: new Date(startDate),
                $lte: new Date(endDate)
            };
        }

        if (projectId) {
            query.projectId = projectId;
        }

        const timesheets = await Timesheet.find(query)
            .populate('workerId', 'name role hourlyRate')
            .populate('projectId', 'name code')
            .populate('siteId', 'name');

        const reportData = timesheets.map(timesheet => ({
            worker: timesheet.workerId.name,
            project: timesheet.projectId.name,
            site: timesheet.siteId.name,
            date: timesheet.date,
            hours: timesheet.hours,
            overtime: timesheet.overtime,
            totalPay: timesheet.totalPay
        }));

        res.json({
            success: true,
            data: reportData
        });
    } catch (error) {
        console.error('Timesheet report error:', error);
        res.status(500).json({
            success: false,
            message: 'Error generating timesheet report',
            error: error.message
        });
    }
};

// @desc    Get material report
// @route   GET /api/reports/materials
// @access  Private
export const getMaterialReport = async (req, res) => {
    try {
        const materials = await Material.find()
            .populate('supplierId', 'name')
            .select('name sku category stockLevel reorderPoint pricePerUnit monthlyUsage');

        const reportData = materials.map(material => ({
            name: material.name,
            sku: material.sku,
            category: material.category,
            stockLevel: material.stockLevel,
            reorderPoint: material.reorderPoint,
            price: material.pricePerUnit,
            monthlyUsage: material.monthlyUsage,
            needsReorder: material.needsReorder
        }));

        res.json({
            success: true,
            data: reportData
        });
    } catch (error) {
        console.error('Material report error:', error);
        res.status(500).json({
            success: false,
            message: 'Error generating material report',
            error: error.message
        });
    }
};

// @desc    Get equipment report
// @route   GET /api/reports/equipment
// @access  Private
export const getEquipmentReport = async (req, res) => {
    try {
        const equipment = await Equipment.find()
            .populate('locationSiteId', 'name')
            .populate('currentOperator', 'name')
            .select('name type status hoursUsed utilizationRate maintenanceCost');

        const reportData = equipment.map(item => ({
            name: item.name,
            type: item.type,
            status: item.status,
            hoursUsed: item.hoursUsed,
            utilizationRate: item.utilizationRate,
            maintenanceCost: item.maintenanceCost,
            location: item.locationSiteId?.name,
            operator: item.currentOperator?.name
        }));

        res.json({
            success: true,
            data: reportData
        });
    } catch (error) {
        console.error('Equipment report error:', error);
        res.status(500).json({
            success: false,
            message: 'Error generating equipment report',
            error: error.message
        });
    }
};

// @desc    Get safety report
// @route   GET /api/reports/safety
// @access  Private
export const getSafetyReport = async (req, res) => {
    try {
        const { startDate, endDate } = req.query;

        const query = {};

        if (startDate && endDate) {
            query.date = {
                $gte: new Date(startDate),
                $lte: new Date(endDate)
            };
        }

        const incidents = await Incident.find(query)
            .populate('siteId', 'name projectId')
            .populate('projectId', 'name code')
            .select('title severity type status date costImpact');

        const reportData = incidents.map(incident => ({
            title: incident.title,
            severity: incident.severity,
            type: incident.type,
            status: incident.status,
            date: incident.date,
            costImpact: incident.costImpact,
            site: incident.siteId?.name,
            project: incident.projectId?.name
        }));

        res.json({
            success: true,
            data: reportData
        });
    } catch (error) {
        console.error('Safety report error:', error);
        res.status(500).json({
            success: false,
            message: 'Error generating safety report',
            error: error.message
        });
    }
};