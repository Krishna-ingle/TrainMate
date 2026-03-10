import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface UserState {
  userData: {
    first_name: string | null;
    last_name: string | null;
    email: string | null;
    mob_no: string | null;
    gender: string | null;
    user_id: number | null;
  };
  isAuthenticated: boolean;
  loading: boolean;
  error: string | null;
}

const initialState: UserState = {
  userData: {
    first_name: null,
    last_name: null,
    email: null,
    mob_no: null,
    gender: null,
    user_id: null,
  },
  isAuthenticated: false,
  loading: false,
  error: null,
};

export const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    // Call this after successful Login or Registration
    setUserData: (state, action: PayloadAction<any>) => {
      state.userData = action.payload;
      state.isAuthenticated = true;
      state.error = null;
    },
    // Call this for Logout
    logout: (state) => {
      state.userData = initialState.userData;
      state.isAuthenticated = false;
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
  },
});

export const { setUserData, logout, setLoading, setError } = userSlice.actions;
export default userSlice.reducer;