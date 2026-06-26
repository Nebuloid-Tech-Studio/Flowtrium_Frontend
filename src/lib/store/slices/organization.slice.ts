import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

interface OrganizationInfo {
  id: string;
  name: string;
}

interface OrganizationState {
  currentOrganization: OrganizationInfo | null;
}

const initialState: OrganizationState = {
  currentOrganization: null,
};

const organizationSlice = createSlice({
  name: "organization",
  initialState,
  reducers: {
    setCurrentOrganization(
      state,
      action: PayloadAction<OrganizationInfo | null>,
    ) {
      state.currentOrganization = action.payload;
    },
  },
});

export const { setCurrentOrganization } = organizationSlice.actions;
export default organizationSlice.reducer;
