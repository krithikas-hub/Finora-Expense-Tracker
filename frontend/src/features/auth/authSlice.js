import { createSlice } from "@reduxjs/toolkit";

const savedUser = localStorage.getItem("finoraUser");
const authSlice = createSlice({
  name: "auth",
  initialState: { user: savedUser ? JSON.parse(savedUser) : null, token: localStorage.getItem("finoraToken") || null },
  reducers: {
    setCredentials: (state, action) => {
      state.user = action.payload.user;
      state.token = action.payload.token;
      localStorage.setItem("finoraUser", JSON.stringify(action.payload.user));
      localStorage.setItem("finoraToken", action.payload.token);
    },
    logout: (state) => {
      state.user = null;
      state.token = null;
      localStorage.removeItem("finoraUser");
      localStorage.removeItem("finoraToken");
    }
  }
});
export const { setCredentials, logout } = authSlice.actions;
export default authSlice.reducer;
