import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';

export const userApi = createApi({
    reducerPath: 'userApi',
    tagTypes: ['User'],
    baseQuery: fetchBaseQuery({
        baseUrl: `${API_BASE_URL}/api`,
        prepareHeaders: (headers, { getState }) => {
            const token = getState().auth.token;
            if (token) {
                headers.set('authorization', `Bearer ${token}`);
            }
            return headers;
        },
    }),
    endpoints: (builder) => ({
        // Get all users with filtering
        getUsers: builder.query({
            query: (params = {}) => ({
                url: '/users',
                params: {
                    role: params.role,
                    page: params.page,
                    limit: params.limit,
                    search: params.search
                }
            }),
            providesTags: ['User'],
        }),

        // Get managers specifically
        getManagers: builder.query({
            query: (params = {}) => ({
                url: '/users',
                params: {
                    role: 'manager',
                    ...params
                }
            }),
            providesTags: ['User'],
        }),

        // Get workers specifically
        getWorkers: builder.query({
            query: (params = {}) => ({
                url: '/users',
                params: {
                    role: 'worker',
                    ...params
                }
            }),
            providesTags: ['User'],
        }),

        // Get single user
        getUser: builder.query({
            query: (id) => `/users/${id}`,
            providesTags: (result, error, id) => [{ type: 'User', id }],
        }),
    }),
});

export const {
    useGetUsersQuery,
    useGetManagersQuery,
    useGetWorkersQuery,
    useGetUserQuery,
} = userApi;