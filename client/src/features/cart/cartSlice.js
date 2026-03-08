import { applyMiddleware, createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import toast from "react-hot-toast";
import api from "../../api/api";

const loadCartFromStorage = () => {
    try {
        const data = localStorage.getItem("cartItems");
        if (data) {
            return JSON.parse(data);
        } else {
            return {};
        }
    } catch (error) {
        console.error("Error loading cart from local storage:", error);
        return {};
    }
}

const saveCartToStorage = (cartItems) => {
    try {
        localStorage.setItem("cartItems", JSON.stringify(cartItems));
    } catch (error) {
        console.error("Error saving cart to local storage:", error);
    }
}

export const fetchCartProducts = createAsyncThunk(
    "cart/fetchCartProducts",
    async (_, { getState, rejectWithValue }) => {
        try {
            const { cartItems } = getState().cart;
            const { data } = await api.post("/api/cart", {cartItems});
            if (data.success) {
                return data.cartProducts;
            } else {
                toast.error(data.message);
                return rejectWithValue(data.message);
            }
        } catch (error) {
            toast.error("Failed to fetch cart");
            return rejectWithValue(error.response?.data?.message || "Failed to fetch cart");
        }
    }
)

const cartSlice = createSlice({
    name: "cart",
    initialState: {
        cartItems: loadCartFromStorage(),
        cartProducts: [],

        loading: false,
        error: null,
    },
    reducers: {
        addToCart: (state, action) => {
            const id = action.payload;
            state.cartItems[id] = (state.cartItems[id] || 0) + 1;
            saveCartToStorage(state.cartItems);
            toast.success("Product added to cart");
        },
        removeFromCart: (state, action) => {
            const id = action.payload;
            if (!state.cartItems[id]) return;
            if (state.cartItems[id] > 1) {
                state.cartItems[id] -= 1;
            } else {
                delete state.cartItems[id];
            }
            saveCartToStorage(state.cartItems);
            toast.success("Product removed from cart");
        },
        updateCartItem: (state, action) => {
            const { id, quantity } = action.payload;
            if (quantity <= 0) {
                delete state.cartItems[id];
            } else {
                state.cartItems[id] = quantity;
            }
            saveCartToStorage(state.cartItems);
            toast.success("Cart updated");
        },
        clearCart: (state) => {
            state.cartItems = {};
            localStorage.removeItem("cartItems");
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchCartProducts.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchCartProducts.fulfilled, (state, action) => {
                state.loading = false;
                state.cartProducts = action.payload;
            })
            .addCase(fetchCartProducts.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            });
    },
})

export const { addToCart, removeFromCart, updateCartItem, clearCart } = cartSlice.actions;
export default cartSlice.reducer;