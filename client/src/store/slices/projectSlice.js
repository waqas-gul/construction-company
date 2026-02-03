import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import api from '../../services/api'

// Async thunks
export const fetchProjects = createAsyncThunk(
    'projects/fetchProjects',
    async (params = {}, { rejectWithValue }) => {
        try {
            const response = await api.get('/projects', { params })
            return response.data
        } catch (error) {
            return rejectWithValue(
                error.response?.data?.message || 'Failed to fetch projects'
            )
        }
    }
)

export const fetchProject = createAsyncThunk(
    'projects/fetchProject',
    async (projectId, { rejectWithValue }) => {
        try {
            const response = await api.get(`/projects/${projectId}`)
            return response.data
        } catch (error) {
            return rejectWithValue(
                error.response?.data?.message || 'Failed to fetch project'
            )
        }
    }
)

export const createProject = createAsyncThunk(
    'projects/createProject',
    async (projectData, { rejectWithValue }) => {
        try {
            // FIXED: Remove duplicate /api from URL
            const response = await api.post('/projects', projectData)
            return response.data
        } catch (error) {
            return rejectWithValue(
                error.response?.data?.message || 'Failed to create project'
            )
        }
    }
)

export const updateProject = createAsyncThunk(
    'projects/updateProject',
    async ({ id, data }, { rejectWithValue }) => {
        try {
            // FIXED: Remove duplicate /api from URL
            const response = await api.put(`/projects/${id}`, data)
            return response.data
        } catch (error) {
            return rejectWithValue(
                error.response?.data?.message || 'Failed to update project'
            )
        }
    }
)

export const deleteProject = createAsyncThunk(
    'projects/deleteProject',
    async (projectId, { rejectWithValue }) => {
        try {
            await api.delete(`/projects/${projectId}`)
            return projectId
        } catch (error) {
            return rejectWithValue(
                error.response?.data?.message || 'Failed to delete project'
            )
        }
    }
)

export const fetchProjectProgress = createAsyncThunk(
    'projects/fetchProjectProgress',
    async (projectId, { rejectWithValue }) => {
        try {
            const response = await api.get(`/projects/${projectId}/progress`)
            return response.data
        } catch (error) {
            return rejectWithValue(
                error.response?.data?.message || 'Failed to fetch project progress'
            )
        }
    }
)

const projectSlice = createSlice({
    name: 'projects',
    initialState: {
        items: [],
        currentProject: null,
        progress: null,
        loading: false,
        error: null,
        pagination: {
            currentPage: 1,
            totalPages: 1,
            totalItems: 0,
            itemsPerPage: 10
        }
    },
    reducers: {
        clearCurrentProject: (state) => {
            state.currentProject = null
            state.progress = null
        },
        clearError: (state) => {
            state.error = null
        },
        updateProjectInList: (state, action) => {
            const index = state.items.findIndex(p => p._id === action.payload._id)
            if (index !== -1) {
                state.items[index] = action.payload
            }
        },
        // FIXED: Add error handling reducer
        setError: (state, action) => {
            state.error = action.payload
        }
    },
    extraReducers: (builder) => {
        builder
            // Fetch Projects
            .addCase(fetchProjects.pending, (state) => {
                state.loading = true
                state.error = null
            })
            .addCase(fetchProjects.fulfilled, (state, action) => {
                state.loading = false
                state.items = action.payload.data || action.payload
                state.pagination = action.payload.pagination || {
                    currentPage: 1,
                    totalPages: 1,
                    totalItems: state.items.length,
                    itemsPerPage: 10
                }
            })
            .addCase(fetchProjects.rejected, (state, action) => {
                state.loading = false
                state.error = action.payload
            })
            // Fetch Project
            .addCase(fetchProject.pending, (state) => {
                state.loading = true
                state.error = null
            })
            .addCase(fetchProject.fulfilled, (state, action) => {
                state.loading = false
                state.currentProject = action.payload.data || action.payload
            })
            .addCase(fetchProject.rejected, (state, action) => {
                state.loading = false
                state.error = action.payload
                state.currentProject = null
            })
            // Create Project
            .addCase(createProject.pending, (state) => {
                state.loading = true
                state.error = null
            })
            .addCase(createProject.fulfilled, (state, action) => {
                state.loading = false
                state.items.unshift(action.payload.data || action.payload)
            })
            .addCase(createProject.rejected, (state, action) => {
                state.loading = false
                state.error = action.payload
            })
            // Update Project
            .addCase(updateProject.pending, (state) => {
                state.loading = true
                state.error = null
            })
            .addCase(updateProject.fulfilled, (state, action) => {
                state.loading = false
                const updatedProject = action.payload.data || action.payload
                const index = state.items.findIndex(p => p._id === updatedProject._id)
                if (index !== -1) {
                    state.items[index] = updatedProject
                }
                if (state.currentProject && state.currentProject._id === updatedProject._id) {
                    state.currentProject = updatedProject
                }
            })
            .addCase(updateProject.rejected, (state, action) => {
                state.loading = false
                state.error = action.payload
            })
            // Delete Project
            .addCase(deleteProject.pending, (state) => {
                state.loading = true
                state.error = null
            })
            .addCase(deleteProject.fulfilled, (state, action) => {
                state.loading = false
                state.items = state.items.filter(p => p._id !== action.payload)
                if (state.currentProject && state.currentProject._id === action.payload) {
                    state.currentProject = null
                }
            })
            .addCase(deleteProject.rejected, (state, action) => {
                state.loading = false
                state.error = action.payload
            })
            // Fetch Project Progress
            .addCase(fetchProjectProgress.pending, (state) => {
                state.loading = true
            })
            .addCase(fetchProjectProgress.fulfilled, (state, action) => {
                state.loading = false
                state.progress = action.payload.data || action.payload
            })
            .addCase(fetchProjectProgress.rejected, (state, action) => {
                state.loading = false
                state.error = action.payload
            })
    }
})

export const { clearCurrentProject, clearError, updateProjectInList, setError } = projectSlice.actions
export default projectSlice.reducer