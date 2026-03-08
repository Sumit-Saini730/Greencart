export const selectCartItemsCount = (state) => {
    return Object.values(state.cart.cartItems)
    .reduce((total, quantity) => total + quantity,
    0);
}

export const selectCartTotalAmount = (state) => {
  return state.cart.cartProducts.reduce(
    (total, item) => total + item.offerPrice * item.quantity,
    0
  );
};
