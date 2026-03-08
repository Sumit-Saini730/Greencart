import { createSlice } from "@reduxjs/toolkit";

const uiSlice = createSlice({
    name: "ui",
    initialState: {
        showUserLogin: false,
    },
    reducers: {
        setShowUserLogin: (state, action) => {
            state.showUserLogin = action.payload;
        },
    },
});

export const { setShowUserLogin } = uiSlice.actions;
export default uiSlice.reducer;
