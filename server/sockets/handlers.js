import Project from '../models/Project.js';
import Site from '../models/Site.js';
import Timesheet from '../models/Timesheet.js';

export const setupSocketHandlers = (io, socket) => {

    // Join project rooms
    socket.on('join-project', async (projectId) => {
        socket.join(projectId);
        console.log(`User ${socket.userId} joined project ${projectId}`);
    });

    // Leave project rooms
    socket.on('leave-project', (projectId) => {
        socket.leave(projectId);
        console.log(`User ${socket.userId} left project ${projectId}`);
    });

    // Site updates
    socket.on('site-update', async (data) => {
        try {
            const { siteId, progress, notes, dailyLog } = data;

            const site = await Site.findById(siteId);
            if (!site) return;

            // Update site progress
            if (progress !== undefined) {
                site.progress = progress;
            }

            // Add daily log
            if (dailyLog) {
                site.dailyLogs.push({
                    ...dailyLog,
                    createdBy: socket.userId
                });
            }

            await site.save();

            // Emit to all users in the project
            io.to(site.projectId.toString()).emit('site-updated', {
                siteId,
                progress: site.progress,
                updatedBy: socket.userId,
                timestamp: new Date()
            });

        } catch (error) {
            console.error('Site update error:', error);
            socket.emit('error', { message: 'Failed to update site' });
        }
    });

    // Timesheet submission
    socket.on('timesheet-submit', async (data) => {
        try {
            const timesheet = await Timesheet.create({
                ...data,
                workerId: socket.userId
            });

            const populatedTimesheet = await Timesheet.findById(timesheet._id)
                .populate('workerId', 'name')
                .populate('projectId', 'name')
                .populate('siteId', 'name');

            // Notify managers
            io.to(data.projectId).emit('timesheet-submitted', populatedTimesheet);

        } catch (error) {
            console.error('Timesheet submission error:', error);
            socket.emit('error', { message: 'Failed to submit timesheet' });
        }
    });

    // Equipment location updates
    socket.on('equipment-location', async (data) => {
        try {
            const { equipmentId, siteId, coordinates } = data;

            // Update equipment location
            await Equipment.findByIdAndUpdate(equipmentId, {
                locationSiteId: siteId,
                'location.coordinates': coordinates
            });

            // Broadcast to project
            io.to(siteId).emit('equipment-moved', {
                equipmentId,
                siteId,
                coordinates,
                updatedBy: socket.userId
            });

        } catch (error) {
            console.error('Equipment location error:', error);
            socket.emit('error', { message: 'Failed to update equipment location' });
        }
    });

    // Chat messages
    socket.on('chat-message', async (data) => {
        try {
            const { projectId, message, type = 'text' } = data;

            const chatMessage = {
                userId: socket.userId,
                message,
                type,
                timestamp: new Date()
            };

            io.to(projectId).emit('new-chat-message', chatMessage);

        } catch (error) {
            console.error('Chat message error:', error);
            socket.emit('error', { message: 'Failed to send message' });
        }
    });

    // Notification acknowledgments
    socket.on('notification-ack', (data) => {
        console.log(`Notification acknowledged by ${socket.userId}:`, data);
    });
};