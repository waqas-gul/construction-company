import { createSlice } from '@reduxjs/toolkit';

const siteSlice = createSlice({
    name: 'sites',
    initialState: {
        currentSite: null,
        searchTerm: '',
        filters: {
            status: '',
            projectId: ''
        },
        viewMode: 'grid' // 'grid' or 'list'
    },
    reducers: {
        setCurrentSite: (state, action) => {
            state.currentSite = action.payload;
        },
        clearCurrentSite: (state) => {
            state.currentSite = null;
        },
        setSearchTerm: (state, action) => {
            state.searchTerm = action.payload;
        },
        setFilters: (state, action) => {
            state.filters = { ...state.filters, ...action.payload };
        },
        clearFilters: (state) => {
            state.filters = {
                status: '',
                projectId: ''
            };
        },
        setViewMode: (state, action) => {
            state.viewMode = action.payload;
        }
    }
});

export const {
    setCurrentSite,
    clearCurrentSite,
    setSearchTerm,
    setFilters,
    clearFilters,
    setViewMode
} = siteSlice.actions;

export default siteSlice.reducer;