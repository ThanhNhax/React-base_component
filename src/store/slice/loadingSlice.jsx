import { createSlice } from '@reduxjs/toolkit';

const loadingSlice = createSlice({
    name: 'loading',
    initialState: {
        count: 0,
        isLoading: false,
    },
    reducers: {
        start: (state, action) => {
            const slots = action.payload || 1;
            state.count += slots;
            state.isLoading = true;
        },
        finish: (state, action) => {
            const slots = action.payload || 1;
            state.count -= slots;
            if (state.count < 0) state.count = 0;
            state.isLoading = state.count > 0;
        },
        reset: (state) => {
            state.count = 0;
            state.isLoading = false;
        },
    },
});

export const { start, finish, reset } = loadingSlice.actions;
export default loadingSlice.reducer;
