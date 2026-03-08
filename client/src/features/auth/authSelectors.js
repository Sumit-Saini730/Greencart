export const selectIsSeller = (state) =>
  state.auth.user?.role === "seller";

export const selectIsAdmin = (state) =>
  state.auth.user?.role === "admin";
