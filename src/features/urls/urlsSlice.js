import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import apiClient from '../../api/client';
import { clearSession, logoutUser } from '../auth/authSlice';

const getErrorPayload = (error, fallbackMessage) => ({
  message:
    error.response?.data?.message ||
    error.response?.data?.error ||
    error.response?.data?.details ||
    fallbackMessage,
  unauthorized: error.response?.status === 401,
});

export const fetchUrls = createAsyncThunk(
  'urls/fetchUrls',
  async (_, { rejectWithValue }) => {
    try {
      const response = await apiClient.get('/api/v1/users/me/urls');
      return response.data;
    } catch (error) {
      return rejectWithValue(getErrorPayload(error, 'Unable to load your links.'));
    }
  },
);

export const createUrl = createAsyncThunk(
  'urls/createUrl',
  async (payload, { rejectWithValue }) => {
    try {
      const response = await apiClient.post('/api/v1/urls', payload);
      return response.data;
    } catch (error) {
      return rejectWithValue(getErrorPayload(error, 'Unable to create link.'));
    }
  },
);

export const deleteUrl = createAsyncThunk(
  'urls/deleteUrl',
  async (shortCode, { rejectWithValue }) => {
    try {
      await apiClient.delete(`/api/v1/urls/${shortCode}`);
      return shortCode;
    } catch (error) {
      return rejectWithValue(getErrorPayload(error, 'Unable to delete link.'));
    }
  },
);

const initialState = {
  items: [],
  status: 'idle',
  error: null,
  createStatus: 'idle',
  createError: null,
};

const urlsSlice = createSlice({
  name: 'urls',
  initialState,
  reducers: {
    clearCreateState(state) {
      state.createStatus = 'idle';
      state.createError = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchUrls.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchUrls.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = action.payload;
        state.error = null;
      })
      .addCase(fetchUrls.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload?.message || 'Unable to load your links.';
      })
      .addCase(createUrl.pending, (state) => {
        state.createStatus = 'loading';
        state.createError = null;
      })
      .addCase(createUrl.fulfilled, (state, action) => {
        state.createStatus = 'succeeded';
        state.createError = null;
        state.items = [action.payload, ...state.items];
      })
      .addCase(createUrl.rejected, (state, action) => {
        state.createStatus = 'failed';
        state.createError = action.payload?.message || 'Unable to create link.';
      })
      .addCase(deleteUrl.fulfilled, (state, action) => {
        state.items = state.items.filter((item) => item.shortCode !== action.payload);
      })
      .addCase(deleteUrl.rejected, (state, action) => {
        state.error = action.payload?.message || 'Unable to delete link.';
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.items = [];
        state.status = 'idle';
        state.error = null;
        state.createStatus = 'idle';
        state.createError = null;
      })
      .addCase(clearSession, (state) => {
        state.items = [];
        state.status = 'idle';
        state.error = null;
        state.createStatus = 'idle';
        state.createError = null;
      });
  },
});

export const { clearCreateState } = urlsSlice.actions;
export default urlsSlice.reducer;
