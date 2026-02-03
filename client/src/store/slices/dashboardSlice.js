import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import api from '../../services/api'

export const fetchDashboardData = createAsyncThunk(
    'dashboard/fetchData',
    async (_, { rejectWithValue }) => {
        try {
            const response = await api.get('/api/dashboard')
            return response.data
        } catch (error) {
            return rejectWithValue(
                error.response?.data?.message || 'Failed to fetch dashboard data'
            )
        }
    }
)

const dashboardSlice = createSlice({
    name: 'dashboard',
    initialState: {
        data: null,
        loading: false,
        error: null,
        realTimeUpdates: []
    },
    reducers: {
        addRealTimeUpdate: (state, action) => {
            state.realTimeUpdates.unshift({
                ...action.payload,
                id: Date.now(),
                timestamp: new Date().toISOString()
            })

            // Keep only last 50 updates
            if (state.realTimeUpdates.length > 50) {
                state.realTimeUpdates = state.realTimeUpdates.slice(0, 50)
            }
        },
        clearRealTimeUpdates: (state) => {
            state.realTimeUpdates = []
        },
        clearError: (state) => {
            state.error = null
        }
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchDashboardData.pending, (state) => {
                state.loading = true
                state.error = null
            })
            .addCase(fetchDashboardData.fulfilled, (state, action) => {
                state.loading = false
                state.data = action.payload.data
            })
            .addCase(fetchDashboardData.rejected, (state, action) => {
                state.loading = false
                state.error = action.payload
            })
    }
})

export const { addRealTimeUpdate, clearRealTimeUpdates, clearError } = dashboardSlice.actions
export default dashboardSlice.reducer