import Project from '../models/Project.js';
import Site from '../models/Site.js';
import Timesheet from '../models/Timesheet.js';
import CloudinaryService from '../services/cloudinary.js';
import { validationResult } from 'express-validator';
import { io } from '../server.js';

// @desc    Get all projects
// @route   GET /api/projects
// @access  Private
export const getProjects = async (req, res) => {
    try {
        const {
            status,
            page = 1,
            limit = 10,
            search,
            sortBy = 'createdAt',
            sortOrder = 'desc'
        } = req.query;

        const query = { isActive: true };

        if (status && status !== 'all') {
            query.status = status;
        }

        if (search) {
            query.$or = [
                { name: { $regex: search, $options: 'i' } },
                { client: { $regex: search, $options: 'i' } }
            ];
        }

        if (req.user.role === 'manager') {
            query.managers = req.user.id;
        } else if (['engineer', 'foreman', 'worker'].includes(req.user.role)) {
            const userProjects = await Project.find({
                $or: [
                    { managers: req.user.id },
                    { 'workers.worker': req.user.id }
                ]
            }).select('_id');
            const projectIds = userProjects.map(project => project._id.toString());
            query._id = { $in: projectIds };
        }

        const sortOptions = {};
        sortOptions[sortBy] = sortOrder === 'desc' ? -1 : 1;

        const projects = await Project.find(query)
            .populate('managers', 'name email phone')
            .populate('sites', 'name status progress')
            .populate('workers.worker', 'name email role')
            .sort(sortOptions)
            .limit(limit * 1)
            .skip((page - 1) * limit);

        const total = await Project.countDocuments(query);

        res.json({
            success: true,
            data: projects,
            pagination: {
                currentPage: parseInt(page),
                totalPages: Math.ceil(total / limit),
                totalItems: total,
                itemsPerPage: parseInt(limit)
            }
        });
    } catch (error) {
        console.error('Get projects error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching projects',
            error: error.message
        });
    }
};

// @desc    Get single project
// @route   GET /api/projects/:id
// @access  Private
export const getProject = async (req, res) => {
    try {
        const project = await Project.findById(req.params.id)
            .populate('managers', 'name email phone avatarUrl')
            .populate('sites')
            .populate('workers.worker', 'name email phone role avatarUrl')
            .populate('attachments.uploadedBy', 'name');

        if (!project) {
            return res.status(404).json({
                success: false,
                message: 'Project not found'
            });
        }

        if (!await hasProjectAccess(req.user, project._id)) {
            return res.status(403).json({
                success: false,
                message: 'Access denied to this project'
            });
        }

        const stats = await getProjectStats(project._id);

        res.json({
            success: true,
            data: {
                ...project.toObject(),
                stats
            }
        });
    } catch (error) {
        console.error('Get project error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching project',
            error: error.message
        });
    }
};

// @desc    Create project
// @route   POST /api/projects
// @access  Private/Admin/Manager
export const createProject = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                message: 'Validation failed',
                errors: errors.array()
            });
        }

        const projectData = transformProjectData(req.body, req.user.id);

        // TEMPORARY FIX: Add unique code to avoid index error until MongoDB index is dropped
        const projectWithCode = {
            ...projectData,
            code: `TEMP-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
        };

        const project = await Project.create(projectWithCode);

        if (io) {
            io.emit('project:created', project);
        }

        res.status(201).json({
            success: true,
            data: project,
            message: 'Project created successfully'
        });
    } catch (error) {
        console.error('Create project error:', error);

        if (error.code === 11000 && error.keyPattern && error.keyPattern.code) {
            return res.status(400).json({
                success: false,
                message: 'Database index conflict. Please drop the code_1 index from MongoDB.',
                error: 'E11000 duplicate key error - code field index still exists'
            });
        }

        res.status(500).json({
            success: false,
            message: 'Error creating project',
            error: error.message
        });
    }
};

// @desc    Update project
// @route   PUT /api/projects/:id
// @access  Private/Admin/Manager
export const updateProject = async (req, res) => {
    try {
        const { id } = req.params;
        const updateData = req.body;

        const project = await Project.findById(id);

        if (!project) {
            return res.status(404).json({
                success: false,
                message: 'Project not found'
            });
        }

        if (!project.isActive) {
            return res.status(404).json({
                success: false,
                message: 'Project not found or has been deleted'
            });
        }

        Object.keys(updateData).forEach(key => {
            if (updateData[key] !== undefined) {
                if (typeof updateData[key] === 'object' && updateData[key] !== null && !Array.isArray(updateData[key])) {
                    project[key] = { ...project[key], ...updateData[key] };
                } else {
                    project[key] = updateData[key];
                }
            }
        });

        project.updatedBy = req.user.id;
        project.updatedAt = new Date();

        await project.save();

        if (io) {
            io.emit('project:updated', project);
        }

        res.json({
            success: true,
            message: 'Project updated successfully',
            data: project
        });

    } catch (error) {
        console.error('Update project error:', error);
        res.status(500).json({
            success: false,
            message: 'Error updating project',
            error: error.message
        });
    }
};

// @desc    Delete project
// @route   DELETE /api/projects/:id
// @access  Private/Admin
export const deleteProject = async (req, res) => {
    try {
        const project = await Project.findById(req.params.id);

        if (!project) {
            return res.status(404).json({
                success: false,
                message: 'Project not found'
            });
        }

        project.isActive = false;
        project.updatedBy = req.user.id;
        await project.save();

        if (io) {
            io.emit('project:deleted', req.params.id);
        }

        res.json({
            success: true,
            message: 'Project deleted successfully'
        });
    } catch (error) {
        console.error('Delete project error:', error);
        res.status(500).json({
            success: false,
            message: 'Error deleting project',
            error: error.message
        });
    }
};

// @desc    Get project progress
// @route   GET /api/projects/:id/progress
// @access  Private
export const getProjectProgress = async (req, res) => {
    try {
        const project = await Project.findById(req.params.id);

        if (!project) {
            return res.status(404).json({
                success: false,
                message: 'Project not found'
            });
        }

        const progressData = await calculateProjectProgress(project._id);

        res.json({
            success: true,
            data: progressData
        });
    } catch (error) {
        console.error('Get project progress error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching project progress',
            error: error.message
        });
    }
};

// @desc    Add worker to project
// @route   POST /api/projects/:id/workers
// @access  Private/Admin/Manager
export const addWorker = async (req, res) => {
    try {
        const { workerId, startDate } = req.body;

        const project = await Project.findById(req.params.id);

        if (!project) {
            return res.status(404).json({
                success: false,
                message: 'Project not found'
            });
        }

        const existingWorker = project.workers.find(worker =>
            worker.worker.toString() === workerId
        );

        if (existingWorker) {
            return res.status(400).json({
                success: false,
                message: 'Worker is already assigned to this project'
            });
        }

        project.workers.push({
            worker: workerId,
            startDate: startDate || new Date(),
            isActive: true
        });

        await project.save();

        const updatedProject = await Project.findById(req.params.id)
            .populate('workers.worker', 'name email phone role');

        if (io) {
            io.emit('project:workers-updated', updatedProject);
        }

        res.json({
            success: true,
            data: updatedProject,
            message: 'Worker added successfully'
        });
    } catch (error) {
        console.error('Add worker error:', error);
        res.status(500).json({
            success: false,
            message: 'Error adding worker',
            error: error.message
        });
    }
};

// @desc    Add attachment to project
// @route   POST /api/projects/:id/attachments
// @access  Private/Admin/Manager
export const addProjectAttachment = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: 'No file uploaded'
            });
        }

        const project = await Project.findById(req.params.id);

        if (!project) {
            return res.status(404).json({
                success: false,
                message: 'Project not found'
            });
        }

        if (!await hasProjectAccess(req.user, project._id, true)) {
            return res.status(403).json({
                success: false,
                message: 'Access denied to update this project'
            });
        }

        const folder = `construction-dashboard/projects/${project._id}/attachments`;
        const result = await CloudinaryService.uploadFile(req.file, folder);

        const attachment = {
            public_id: result.public_id,
            filename: result.url.split('/').pop(),
            originalName: req.file.originalname,
            url: result.url,
            fileType: req.file.mimetype,
            uploadedBy: req.user.id,
            uploadedAt: new Date(),
            size: result.bytes
        };

        project.attachments.push(attachment);
        await project.save();

        if (io) {
            io.emit('project:attachment-added', {
                projectId: project._id,
                attachment
            });
        }

        res.json({
            success: true,
            data: attachment,
            message: 'Attachment added successfully'
        });

    } catch (error) {
        console.error('Add project attachment error:', error);
        res.status(500).json({
            success: false,
            message: 'Error adding attachment',
            error: error.message
        });
    }
};

// @desc    Delete project attachment
// @route   DELETE /api/projects/:id/attachments/:attachmentId
// @access  Private/Admin/Manager
export const deleteProjectAttachment = async (req, res) => {
    try {
        const { id, attachmentId } = req.params;

        const project = await Project.findById(id);

        if (!project) {
            return res.status(404).json({
                success: false,
                message: 'Project not found'
            });
        }

        if (!await hasProjectAccess(req.user, project._id, true)) {
            return res.status(403).json({
                success: false,
                message: 'Access denied to update this project'
            });
        }

        const attachment = project.attachments.id(attachmentId);
        if (!attachment) {
            return res.status(404).json({
                success: false,
                message: 'Attachment not found'
            });
        }

        await CloudinaryService.deleteFile(attachment.public_id);

        project.attachments.pull(attachmentId);
        await project.save();

        if (io) {
            io.emit('project:attachment-deleted', {
                projectId: project._id,
                attachmentId
            });
        }

        res.json({
            success: true,
            message: 'Attachment deleted successfully'
        });

    } catch (error) {
        console.error('Delete project attachment error:', error);
        res.status(500).json({
            success: false,
            message: 'Error deleting attachment',
            error: error.message
        });
    }
};

// Helper function to transform frontend data to match model schema
const transformProjectData = (frontendData, userId) => {
    const transformed = {
        ...frontendData,
        createdBy: userId,
        updatedBy: userId,
        managers: frontendData.managers && frontendData.managers.length > 0
            ? frontendData.managers
            : [userId],
        workers: frontendData.workers || []
    };

    return transformed;
};

// Helper function to check project access
const hasProjectAccess = async (user, projectId, isWrite = false) => {
    if (user.role === 'admin') return true;

    const project = await Project.findById(projectId);
    if (!project) return false;

    if (project.managers.includes(user.id)) return true;

    if (isWrite) return false;

    const isWorker = project.workers.some(worker =>
        worker.worker.toString() === user.id && worker.isActive
    );

    return isWorker;
};

// Helper function to calculate project progress
const calculateProjectProgress = async (projectId) => {
    const project = await Project.findById(projectId);
    const sites = await Site.find({ projectId });

    const milestoneProgress = project.milestones && project.milestones.length > 0
        ? project.milestones.reduce((sum, milestone) => sum + milestone.progress, 0) / project.milestones.length
        : 0;

    const siteProgress = sites.length > 0
        ? sites.reduce((sum, site) => sum + (site.progress || 0), 0) / sites.length
        : 0;

    const recentTimesheets = await Timesheet.find({ projectId })
        .populate('workerId', 'name')
        .sort({ date: -1 })
        .limit(10);

    return {
        overallProgress: project.progress || 0,
        milestoneProgress,
        siteProgress,
        budgetUtilization: project.budgetUtilization || 0,
        recentActivity: recentTimesheets,
        siteCount: sites.length,
        activeSiteCount: sites.filter(site => site.status === 'active').length
    };
};

// Helper function to get project statistics
const getProjectStats = async (projectId) => {
    const timesheets = await Timesheet.find({ projectId });
    const sites = await Site.find({ projectId });
    const project = await Project.findById(projectId);

    const totalLaborHours = timesheets.reduce((sum, ts) => sum + (ts.hours || 0) + (ts.overtime || 0), 0);
    const totalLaborCost = timesheets.reduce((sum, ts) => sum + (ts.totalPay || 0), 0);

    return {
        totalLaborHours,
        totalLaborCost,
        siteCount: sites.length,
        managerCount: project.managers.length,
        workerCount: project.workers.filter(w => w.isActive).length,
        timesheetCount: timesheets.length
    };
};