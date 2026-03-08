import { Route, Routes, useLocation } from "react-router-dom";
import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import Contact from "./pages/Contact";
import { Toaster } from "react-hot-toast";
import Footer from "./components/Footer";
import { useDispatch, useSelector } from "react-redux";
import Login from "./components/Login";
import AllProducts from "./pages/AllProducts";
import SearchResult from "./components/SearchResult";
import CategoryPage from "./pages/CategoryPage";
import ProductDetails from "./pages/ProductDetails";
import Cart from "./pages/Cart";
import AddAddress from "./pages/AddAddress";
import MyOrders from "./pages/MyOrders";
import DashboardLayout from "./pages/seller/DashboardLayout";
import AddProducts from "./pages/seller/AddProducts";
import ProductList from "./pages/seller/ProductList";
import Orders from "./pages/seller/Orders";
import ProtectedRoutes from "./pages/seller/ProtectedRoutes";
import { useEffect } from "react";
import { fetchCurrentUser } from "./features/auth/authSlice";
import Loading from "./components/Loading";
import ForgotPassword from "./pages/ForgotPassword";
import VerifyOtp from "./pages/VerifyOtp";
import ResetPassword from "./pages/ResetPassword";

function App() {
  const { pathname } = useLocation();
  const isDashboardRoute = pathname.startsWith("/dashboard");
  const { showUserLogin } = useSelector((state) => state.ui);
  const { user } = useSelector((state) => state.auth);

  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(fetchCurrentUser());
  }, []);

  return (
    <div className="min-h-screen text-gray-700 bg-white">
      {!isDashboardRoute && <Navbar />}

      {showUserLogin && <Login />}

      <Toaster />

      <div className={!isDashboardRoute ? "px-6 md:px-16 lg:px-24 xl:px-32" : ""}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/products" element={<AllProducts />} />
          <Route path="/search" element={<SearchResult />} />
          <Route path="/categories/:category" element={<CategoryPage />} />
          <Route path="/product/slug/:slug" element={<ProductDetails />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/verify-otp" element={<VerifyOtp />} />
          <Route path="/reset-password" element={<ResetPassword />} />

          <Route element={<ProtectedRoutes allowedRoles={["user", "seller", "admin"]} />}>
            <Route path="/add-address" element={<AddAddress />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/my-orders" element={<MyOrders />} />
            <Route path="/loader" element={<Loading />} />
          </Route>

          <Route
            element={<ProtectedRoutes allowedRoles={["seller", "admin"]} />}
          >
            <Route path="/dashboard" element={<DashboardLayout />}>
              <Route index element={<AddProducts />} />
              <Route path="product-list" element={<ProductList />} />
              <Route path="orders" element={<Orders />} />
            </Route>
          </Route>
        </Routes>
      </div>

      {!isDashboardRoute && <Footer />}
    </div>
  );
}


export default App
