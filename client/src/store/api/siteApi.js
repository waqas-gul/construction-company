import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';

export const siteApi = createApi({
  reducerPath: 'siteApi',
  tagTypes: ['Site', 'SiteDocument'],
  baseQuery: fetchBaseQuery({
    baseUrl: `${API_BASE_URL}/api/sites`,
    prepareHeaders: (headers, { getState }) => {
      const token = getState().auth.token;
      if (token) {
        headers.set('authorization', `Bearer ${token}`);
      }
      return headers;
    },
  }),
  endpoints: (builder) => ({
    // Get all sites with pagination and filters
    getSites: builder.query({
      query: (params = {}) => ({
        url: '/',
        params: {
          search: params.search,
          status: params.status,
          projectId: params.projectId,
          page: params.page,
          limit: params.limit
        }
      }),
      providesTags: ['Site'],
    }),

    // Get single site
    getSite: builder.query({
      query: (id) => `/${id}`,
      providesTags: (result, error, id) => [{ type: 'Site', id }],
    }),

    // Create site
    createSite: builder.mutation({
      query: (siteData) => ({
        url: '/',
        method: 'POST',
        body: siteData,
      }),
      invalidatesTags: ['Site'],
    }),

    // Update site
    updateSite: builder.mutation({
      query: ({ id, data }) => ({
        url: `/${id}`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: (result, error, { id }) => [{ type: 'Site', id }],
    }),

    // Delete site
    deleteSite: builder.mutation({
      query: (id) => ({
        url: `/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Site'],
    }),

    // Add document to site
    addSiteDocument: builder.mutation({
      query: ({ siteId, file }) => {
        const formData = new FormData();
        formData.append('file', file);
        
        return {
          url: `/${siteId}/documents`,
          method: 'POST',
          body: formData,
        };
      },
      invalidatesTags: (result, error, { siteId }) => [
        { type: 'Site', id: siteId },
        'SiteDocument'
      ],
    }),

    // Delete document from site
    deleteSiteDocument: builder.mutation({
      query: ({ siteId, documentId }) => ({
        url: `/${siteId}/documents/${documentId}`,
        method: 'DELETE',
      }),
      invalidatesTags: (result, error, { siteId }) => [
        { type: 'Site', id: siteId },
        'SiteDocument'
      ],
    }),
  }),
});

export const {
  useGetSitesQuery,
  useGetSiteQuery,
  useCreateSiteMutation,
  useUpdateSiteMutation,
  useDeleteSiteMutation,
  useAddSiteDocumentMutation,
  useDeleteSiteDocumentMutation,
} = siteApi;