import { io } from 'socket.io-client'

class SocketService {
    constructor() {
        this.socket = null
        this.listeners = new Map()
        this.isConnected = false
    }

    connect() {
        try {
            const token = localStorage.getItem('token')

            if (!token) {
                console.warn('No token found, socket connection skipped')
                return
            }

            // Disconnect existing connection if any
            if (this.socket) {
                this.disconnect()
            }

            // ✅ FIX: Use import.meta.env for Vite
            this.socket = io(import.meta.env.VITE_API_BASE_URL?.replace('/api', '') || 'http://localhost:5000', {
                auth: {
                    token
                },
                transports: ['websocket', 'polling']
            })

            this.socket.on('connect', () => {
              
                this.isConnected = true
            })

            this.socket.on('disconnect', (reason) => {
                console.log('Socket disconnected:', reason)
                this.isConnected = false
            })

            this.socket.on('connect_error', (error) => {
                console.error('Socket connection error:', error)
                this.isConnected = false
            })

            this.socket.on('error', (error) => {
                console.error('Socket error:', error)
            })

            // Re-setup existing listeners
            this.listeners.forEach((handlers, event) => {
                handlers.forEach(handler => {
                    this.socket.on(event, handler)
                })
            })

        } catch (error) {
            console.error('Socket connection failed:', error)
        }
    }

    // ... rest of your socket methods remain the same
    disconnect() {
        if (this.socket) {
            this.socket.disconnect()
            this.socket = null
            this.isConnected = false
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
        if (this.socket && this.isConnected) {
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

    getConnectionStatus() {
        return this.isConnected
    }

    reconnect() {
        this.connect()
    }
}

// Create a singleton instance
export const socketService = new SocketService()
export default socketService