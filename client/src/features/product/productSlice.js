import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../api/api";
// import { dummyProducts } from "../../assets/assets";

export const fetchProducts = createAsyncThunk(
    "products/fetchProducts",
    async ({ page = 1, search = "", category = "", limit = 20, id = "" }, { rejectWithValue }) => {
        try {
            const {data} = await api.get("/api/product", {params: {page, search, category, limit, id}});
            // console.log(data);
            if(data.success){
                return data;
            }else{
                return rejectWithValue(data.message);
            }
        } catch (error) {
            return rejectWithValue(
                error.response?.data?.message || error.message
            );
        }
    }
)

export const fetchSingleProduct = createAsyncThunk(
    "products/fetchSingleProduct",
    async (slug, { rejectWithValue }) => {
        try {
            const {data} = await api.get(`/api/product/slug/${slug}`);
            // console.log(data);
            if(data.success){
                return data;
            }else{
                return rejectWithValue(data.message);
            }
        } catch (error) {
            return rejectWithValue(
                error.response?.data?.message || error.message
            )
        }
    })

const productSlice = createSlice({
    name: "products",
    initialState: {
        products: [],
        singleProduct: null,
        relatedProducts: [],
        loading: false,
        error: null,

        page: 1,
        totalPages: 0,
    },
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(fetchProducts.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchProducts.fulfilled, (state, action) => {
                state.loading = false;
                state.products = action.payload.products;
                state.page = action.payload.currentPage;
                state.totalPages = action.payload.totalPages;
            })
            .addCase(fetchProducts.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
                state.products = [];
            })

            // single product
            .addCase(fetchSingleProduct.pending, (state) => {
                state.loading = true;
                state.error = null;
                state.singleProduct = null;
                state.relatedProducts = [];
            })
            .addCase(fetchSingleProduct.fulfilled, (state, action) => {
                state.loading = false;
                state.singleProduct = action.payload.singleProduct;
                state.error = null;
                state.relatedProducts = action.payload.relatedProducts;
            })
            .addCase(fetchSingleProduct.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
                state.singleProduct = null;
                state.relatedProducts = [];
            })
    }
})

export default productSlice.reducer