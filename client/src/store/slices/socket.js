import { io } from 'socket.io-client'

class SocketService {
    constructor() {
        this.socket = null
        this.listeners = new Map()
    }

    connect() {
        const token = localStorage.getItem('token')

        if (!token) {
            console.warn('No token found, socket connection skipped')
            return
        }

        this.socket = io(import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000', {
            auth: {
                token
            }
        })

        this.socket.on('connect', () => {
            console.log('Socket connected:', this.socket.id)
        })

        this.socket.on('disconnect', () => {
            console.log('Socket disconnected')
        })

        this.socket.on('error', (error) => {
            console.error('Socket error:', error)
        })

        // Setup existing listeners
        this.listeners.forEach((handlers, event) => {
            handlers.forEach(handler => {
                this.socket.on(event, handler)
            })
        })
    }

    disconnect() {
        if (this.socket) {
            this.socket.disconnect()
            this.socket = null
        }
    }

    on(event, handler) {
        if (!this.listeners.has(event)) {
            this.listeners.set(event, new Set())
        }
        this.listeners.get(event).add(handler)

        if (this.socket) {
            this.socket.on(event, handler)
        }
    }

    off(event, handler) {
        if (this.listeners.has(event)) {
            this.listeners.get(event).delete(handler)
        }

        if (this.socket) {
            this.socket.off(event, handler)
        }
    }

    emit(event, data) {
        if (this.socket) {
            this.socket.emit(event, data)
        } else {
            console.warn('Socket not connected, cannot emit:', event)
        }
    }

    joinProject(projectId) {
        this.emit('join-project', projectId)
    }

    leaveProject(projectId) {
        this.emit('leave-project', projectId)
    }

    updateSite(data) {
        this.emit('site-update', data)
    }

    submitTimesheet(data) {
        this.emit('timesheet-submit', data)
    }

    updateEquipmentLocation(data) {
        this.emit('equipment-location', data)
    }

    sendChatMessage(data) {
        this.emit('chat-message', data)
    }
}

export const socketService = new SocketService()
export default socketService