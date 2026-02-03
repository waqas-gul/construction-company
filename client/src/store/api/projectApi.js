import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';
export const projectApi = createApi({
    reducerPath: 'projectApi',
    baseQuery: fetchBaseQuery({
        baseUrl: `${API_BASE_URL}/api`,
        prepareHeaders: (headers, { getState }) => {
            const token = getState().auth.token;
            if (token) {
                headers.set('authorization', `Bearer ${token}`);
            }
            headers.set('Content-Type', 'application/json');
            return headers;
        },
    }),
    tagTypes: ['Project'],
    endpoints: (builder) => ({
        // Get all projects
        getProjects: builder.query({
            query: () => '/projects',
            providesTags: ['Project'],
        }),

        // Get single project
        getProject: builder.query({
            query: (id) => `/projects/${id}`,
            providesTags: ['Project'],
        }),

        // Create project
        createProject: builder.mutation({
            query: (projectData) => ({
                url: '/projects',
                method: 'POST',
                body: projectData,
            }),
            invalidatesTags: ['Project'],
        }),

        // Update project - FIXED: Proper parameter destructuring
        updateProject: builder.mutation({
            query: ({ id, data }) => ({
                url: `/projects/${id}`,
                method: 'PUT',
                body: data,
            }),
            invalidatesTags: ['Project'],
        }),

        // Delete project
        deleteProject: builder.mutation({
            query: (id) => ({
                url: `/projects/${id}`,
                method: 'DELETE',
            }),
            invalidatesTags: ['Project'],
        }),

        // Get project progress
        getProjectProgress: builder.query({
            query: (id) => `/projects/${id}/progress`,
            providesTags: ['Project'],
        }),

        // Add team member
        addTeamMember: builder.mutation({
            query: ({ id, teamMember }) => ({
                url: `/projects/${id}/team`,
                method: 'POST',
                body: teamMember,
            }),
            invalidatesTags: ['Project'],
        }),

        // Add project attachment
        addProjectAttachment: builder.mutation({
            query: ({ id, file }) => {
                const formData = new FormData();
                formData.append('file', file);

                return {
                    url: `/projects/${id}/attachments`,
                    method: 'POST',
                    body: formData,
                    headers: {
                        // Let the browser set the content-type for FormData
                    },
                };
            },
            invalidatesTags: ['Project'],
        }),

        // Delete project attachment
        deleteProjectAttachment: builder.mutation({
            query: ({ id, attachmentId }) => ({
                url: `/projects/${id}/attachments/${attachmentId}`,
                method: 'DELETE',
            }),
            invalidatesTags: ['Project'],
        }),
    }),
});

export const {
    useGetProjectsQuery,
    useGetProjectQuery,
    useCreateProjectMutation,
    useUpdateProjectMutation,
    useDeleteProjectMutation,
    useGetProjectProgressQuery,
    useAddTeamMemberMutation,
    useAddProjectAttachmentMutation,
    useDeleteProjectAttachmentMutation,
    useLazyGetProjectsQuery,
} = projectApi;