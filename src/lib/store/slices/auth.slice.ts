import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

interface User {
  id: number;
  email: string;
  fullName: string;
  role: string;
}

interface AuthState {
  user: User | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  initialized: boolean;
}

const initialState: AuthState = {
  user: null,
  accessToken: null,
  isAuthenticated: false,
  initialized: false,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setCredentials(
      state,
      action: PayloadAction<{ user: User; accessToken: string }>,
    ) {
      state.user = action.payload.user;
      state.accessToken = action.payload.accessToken;
      state.isAuthenticated = true;
      state.initialized = true;
    },
    logout(state) {
      state.user = null;
      state.accessToken = null;
      state.isAuthenticated = false;
      state.initialized = true;
    },
    setUser(state, action: PayloadAction<User>) {
      state.user = action.payload;
    },
    initialize(
      state,
      action: PayloadAction<{
        user: User | null;
        accessToken: string | null;
      }>,
    ) {
      state.user = action.payload.user;
      state.accessToken = action.payload.accessToken;
      state.isAuthenticated = !!action.payload.accessToken;
      state.initialized = true;
    },
  },
});

export const { setCredentials, logout, setUser, initialize } =
  authSlice.actions;
export default authSlice.reducer;
