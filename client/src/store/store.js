// src/app/store.js
import { configureStore } from '@reduxjs/toolkit'
import authSlice from './slices/authSlice'
import projectSlice from './slices/projectSlice'
import dashboardSlice from './slices/dashboardSlice'
import uiSlice from './slices/uiSlice'
import siteSlice from './slices/siteSlice'
import { projectApi } from './api/projectApi'
import { authApi } from './api/authApi'
import { siteApi } from './api/siteApi'
import { userApi } from './api/userApi'


export const store = configureStore({
    reducer: {
        auth: authSlice,
        projects: projectSlice,
        dashboard: dashboardSlice,
        ui: uiSlice,
        sites: siteSlice,


        // Add all API reducers
        [projectApi.reducerPath]: projectApi.reducer,
        [authApi.reducerPath]: authApi.reducer,
        [siteApi.reducerPath]: siteApi.reducer,
        [userApi.reducerPath]: userApi.reducer,

    },
    middleware: (getDefaultMiddleware) =>
        getDefaultMiddleware({
            serializableCheck: {
                ignoredActions: ['persist/PERSIST'],
            },
        }).concat(
            projectApi.middleware,
            authApi.middleware,
            siteApi.middleware,
            userApi.middleware,

        ),
})

export default store