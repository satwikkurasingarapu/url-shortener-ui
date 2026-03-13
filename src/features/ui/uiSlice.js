import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  toast: null,
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    showToast(state, action) {
      state.toast = {
        id: Date.now(),
        variant: action.payload?.variant || 'success',
        title: action.payload?.title || '',
        message: action.payload?.message || '',
      };
    },
    clearToast(state) {
      state.toast = null;
    },
  },
});

export const { showToast, clearToast } = uiSlice.actions;
export default uiSlice.reducer;
