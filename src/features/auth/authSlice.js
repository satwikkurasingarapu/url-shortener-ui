import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import apiClient from '../../api/client';

const STORAGE_KEY = 'url-shortener-user';

const getStoredUser = () => {
  try {
    const rawValue = localStorage.getItem(STORAGE_KEY);
    return rawValue ? JSON.parse(rawValue) : null;
  } catch {
    return null;
  }
};

const persistUser = (user) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
};

const clearStoredUser = () => {
  localStorage.removeItem(STORAGE_KEY);
};

const getErrorMessage = (error, fallbackMessage) =>
  error.response?.data?.message ||
  error.response?.data?.error ||
  error.response?.data?.details ||
  fallbackMessage;

export const loginUser = createAsyncThunk(
  'auth/loginUser',
  async (credentials, { rejectWithValue }) => {
    try {
      const response = await apiClient.post('/api/v1/auth/login', credentials);
      return response.data.user;
    } catch (error) {
      return rejectWithValue({
        message: getErrorMessage(error, 'Login failed. Please try again.'),
      });
    }
  },
);

export const signupUser = createAsyncThunk(
  'auth/signupUser',
  async (payload, { rejectWithValue }) => {
    try {
      const response = await apiClient.post('/api/v1/auth/signup', payload);
      return response.data.user;
    } catch (error) {
      return rejectWithValue({
        message: getErrorMessage(error, 'Sign up failed. Please try again.'),
      });
    }
  },
);

export const logoutUser = createAsyncThunk(
  'auth/logoutUser',
  async (_, { rejectWithValue }) => {
    try {
      await apiClient.post('/api/v1/auth/logout');
      return true;
    } catch (error) {
      return rejectWithValue({
        message: getErrorMessage(error, 'Logout failed.'),
      });
    }
  },
);

const initialState = {
  user: getStoredUser(),
  status: 'idle',
  error: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    clearAuthError(state) {
      state.error = null;
    },
    clearSession(state) {
      state.user = null;
      state.status = 'idle';
      state.error = null;
      clearStoredUser();
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginUser.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.user = action.payload;
        state.error = null;
        persistUser(action.payload);
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload?.message || 'Login failed.';
      })
      .addCase(signupUser.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(signupUser.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.user = action.payload;
        state.error = null;
        persistUser(action.payload);
      })
      .addCase(signupUser.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload?.message || 'Sign up failed.';
      })
      .addCase(logoutUser.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.user = null;
        state.status = 'idle';
        state.error = null;
        clearStoredUser();
      })
      .addCase(logoutUser.rejected, (state, action) => {
        state.user = null;
        state.status = 'idle';
        state.error = action.payload?.message || null;
        clearStoredUser();
      })
      .addMatcher(
        (action) => action.type.startsWith('urls/') && action.type.endsWith('/rejected') && action.payload?.unauthorized,
        (state) => {
          state.user = null;
          state.status = 'idle';
          clearStoredUser();
        },
      );
  },
});

export const { clearAuthError, clearSession } = authSlice.actions;
export default authSlice.reducer;
