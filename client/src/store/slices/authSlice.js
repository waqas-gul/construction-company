import { createSlice } from '@reduxjs/toolkit';
import { authApi } from '../api/authApi';

const authSlice = createSlice({
    name: 'auth',
    initialState: {
        user: null,
        token: localStorage.getItem('token'),
        isAuthenticated: false,
        loading: false,
        error: null,
        authChecked: false,
    },
    reducers: {
        logout: (state) => {
            state.user = null;
            state.token = null;
            state.isAuthenticated = false;
            state.authChecked = true;
            state.loading = false;
            state.error = null;
            localStorage.removeItem('token');
        },
        clearError: (state) => {
            state.error = null;
        },
        setToken: (state, action) => {
            state.token = action.payload;
            localStorage.setItem('token', action.payload);
        },
        setAuthChecked: (state) => {
            state.authChecked = true;
        },
        setCredentials: (state, action) => {
            const { user, token } = action.payload;
            state.user = user;
            state.token = token;
            state.isAuthenticated = true;
            state.authChecked = true;
            state.error = null;
            if (token) {
                localStorage.setItem('token', token);
            }
        },
    },
    extraReducers: (builder) => {
        builder
            // Handle login mutation states
            .addMatcher(
                authApi.endpoints.login.matchPending,
                (state) => {
                    state.loading = true;
                    state.error = null;
                }
            )
            .addMatcher(
                authApi.endpoints.login.matchFulfilled,
                (state, action) => {
                    state.loading = false;
                    state.user = action.payload.data;
                    state.token = action.payload.data.token;
                    state.isAuthenticated = true;
                    state.authChecked = true;
                    localStorage.setItem('token', action.payload.data.token);
                }
            )
            .addMatcher(
                authApi.endpoints.login.matchRejected,
                (state, action) => {
                    state.loading = false;
                    state.error = action.payload?.data?.message || 'Login failed';
                    state.authChecked = true;
                }
            )
            // Handle register mutation states
            .addMatcher(
                authApi.endpoints.register.matchPending,
                (state) => {
                    state.loading = true;
                    state.error = null;
                }
            )
            .addMatcher(
                authApi.endpoints.register.matchFulfilled,
                (state, action) => {
                    state.loading = false;
                    state.user = action.payload.data;
                    state.token = action.payload.data.token;
                    state.isAuthenticated = true;
                    state.authChecked = true;
                    localStorage.setItem('token', action.payload.data.token);
                }
            )
            .addMatcher(
                authApi.endpoints.register.matchRejected,
                (state, action) => {
                    state.loading = false;
                    state.error = action.payload?.data?.message || 'Registration failed';
                    state.authChecked = true;
                }
            )
            // Handle checkAuth query states
            .addMatcher(
                authApi.endpoints.checkAuth.matchPending,
                (state) => {
                    state.loading = true;
                }
            )
            .addMatcher(
                authApi.endpoints.checkAuth.matchFulfilled,
                (state, action) => {
                    state.loading = false;
                    state.user = action.payload.data;
                    state.isAuthenticated = true;
                    state.authChecked = true;
                    state.error = null;
                }
            )
            .addMatcher(
                authApi.endpoints.checkAuth.matchRejected,
                (state) => {
                    state.loading = false;
                    state.isAuthenticated = false;
                    state.user = null;
                    state.token = null;
                    state.authChecked = true;
                    localStorage.removeItem('token');
                }
            )
            // Handle getCurrentUser query states
            .addMatcher(
                authApi.endpoints.getCurrentUser.matchPending,
                (state) => {
                    state.loading = true;
                }
            )
            .addMatcher(
                authApi.endpoints.getCurrentUser.matchFulfilled,
                (state, action) => {
                    state.loading = false;
                    state.user = action.payload.data;
                    state.isAuthenticated = true;
                    state.authChecked = true;
                }
            )
            .addMatcher(
                authApi.endpoints.getCurrentUser.matchRejected,
                (state) => {
                    state.loading = false;
                    state.isAuthenticated = false;
                    state.user = null;
                    state.token = null;
                    state.authChecked = true;
                    localStorage.removeItem('token');
                }
            )
            // Handle updateProfile mutation
            .addMatcher(
                authApi.endpoints.updateProfile.matchFulfilled,
                (state, action) => {
                    state.user = action.payload.data;
                }
            );
    },
});

export const {
    logout,
    clearError,
    setToken,
    setAuthChecked,
    setCredentials
} = authSlice.actions;
export default authSlice.reducer;