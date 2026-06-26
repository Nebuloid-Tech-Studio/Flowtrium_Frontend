import { configureStore } from "@reduxjs/toolkit";
import authReducer from "./slices/auth.slice";
import notificationReducer from "./slices/notification.slice";
import organizationReducer from "./slices/organization.slice";
import uiReducer from "./slices/ui.slice";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    ui: uiReducer,
    notification: notificationReducer,
    organization: organizationReducer,
  },
  devTools: true,
});

export type AppStore = typeof store;
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
