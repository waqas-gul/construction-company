import { createSlice } from '@reduxjs/toolkit'

const uiSlice = createSlice({
    name: 'ui',
    initialState: {
        sidebarOpen: true,
        currentTheme: 'light',
        notifications: [],
        modals: {
            createProject: false,
            createSite: false,
            createMaterial: false
        }
    },
    reducers: {
        toggleSidebar: (state) => {
            state.sidebarOpen = !state.sidebarOpen
        },
        setSidebarOpen: (state, action) => {
            state.sidebarOpen = action.payload
        },
        setTheme: (state, action) => {
            state.currentTheme = action.payload
        },
        addNotification: (state, action) => {
            state.notifications.push({
                id: Date.now(),
                ...action.payload
            })
        },
        removeNotification: (state, action) => {
            state.notifications = state.notifications.filter(
                notification => notification.id !== action.payload
            )
        },
        openModal: (state, action) => {
            state.modals[action.payload] = true
        },
        closeModal: (state, action) => {
            state.modals[action.payload] = false
        }
    }
})

export const {
    toggleSidebar,
    setSidebarOpen,
    setTheme,
    addNotification,
    removeNotification,
    openModal,
    closeModal
} = uiSlice.actions

export default uiSlice.reducer