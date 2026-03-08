import React, { useState } from 'react';
import { assets } from "../assets/assets.js";
import { NavLink, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from 'react-redux';
import { setUser } from '../features/auth/authSlice.js';
import { setShowUserLogin } from '../features/ui/uiSlice.js';
import Search from './Search.jsx';
import { selectCartItemsCount } from '../features/cart/cartSelectors.js';
import api from '../api/api.js';
import toast from 'react-hot-toast';

function Navbar() {
    const [open, setOpen] = useState(false);
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const { user, loading } = useSelector((state) => state.auth);
    const cartItemsCount = useSelector(selectCartItemsCount);

    const navClass = ({ isActive }) =>
        `font-semibold text-lg text-gray-800 transition-all duration-200 ease-in-out hover:text-primary hover:scale-105 ${isActive ? "text-primary underline underline-offset-4" : ""}`;


    const logout = async () => {
        try {
            const { data } = await api.post("/api/user/logout");
            if (data.success) {
                dispatch(setUser(null));
                toast.success(data.message);
                navigate("/");
            } else {
                toast.error(data.message);
            }
        } catch (error) {
            toast.error(error.message);
        }
    }

    return (
        <nav className="flex items-center justify-between px-6 md:px-16 lg:px-24 xl:px-32 py-4 border-b border-gray-300 bg-white relative transition-all">

            <NavLink to="/" onClick={() => setOpen(false)}>
                <img src={assets.logo} alt="logo" />
            </NavLink>

            {/* Desktop Menu */}
            <div className="hidden sm:flex items-center gap-8">
                <NavLink to="/" className={navClass}>Home</NavLink>
                <NavLink to="/products" className={navClass}>All Products</NavLink>
                <NavLink to="/contact" className={navClass}>Contact</NavLink>

                <Search />

                {user && <div onClick={() => navigate("/cart")} className="relative cursor-pointer group transition-transform duration-200 hover:scale-105 active:scale-95">
                    <img src={assets.nav_cart_icon} alt="cart" className="w-6 opacity-80 transition-all duration-200 group-hover:opacity-100" />
                    <span className="absolute -top-2 -right-3 text-xs text-white bg-primary min-w-4.5 h-4.5 flex items-center justify-center rounded-full scale-90 transition-transform duration-200 group-hover:scale-100">
                        {cartItemsCount}
                    </span>
                </div>}

                {!user ? (<button onClick={() => dispatch(setShowUserLogin(true))} className="cursor-pointer px-8 py-2 bg-primary text-white rounded-full transition-all duration-200 hover:bg-primary-dull hover:scale-105 active:scale-95">
                    Login
                </button>) :
                    (
                        <div className="relative group">
                            {/* Profile icon */}
                            <img
                                src={assets.profile_icon}
                                alt="profile"
                                className="w-10 h-10 rounded-full cursor-pointer transition-all duration-200 hover:ring-2 hover:ring-primary/60 hover:scale-105"
                            />

                            {/* Dropdown */}
                            <ul className="absolute right-0 mt-2 w-44 bg-white border border-gray-200 rounded-md shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transform translate-y-2 group-hover:translate-y-0 transition-all duration-200 ease-out text-sm z-40 overflow-hidden"
                            >
                                <li className="px-4 py-2 text-gray-500 text-xs">
                                    Signed in as <br />
                                    <span className="font-medium text-gray-800">{user.name}</span>
                                </li>
                                <div className="h-px bg-gray-200" />
                                {(user.role === "seller" || user.role === "admin") && (
                                    <li onClick={() => navigate("/dashboard")} className="px-4 py-2 font-medium text-primary hover:bg-primary/10 cursor-pointer transition-colors"
                                    >
                                        Dashboard
                                    </li>
                                )}

                                <li onClick={() => navigate("/my-orders")} className="px-4 py-2 text-primary hover:bg-gray-100 cursor-pointer transition-colors"
                                >
                                    My Orders
                                </li>

                                <div className="h-px bg-gray-200" />

                                <li onClick={logout} className="px-4 py-2 text-red-500 hover:bg-red-50 cursor-pointer transition-colors">
                                    Logout
                                </li>
                            </ul>
                        </div>

                    )
                }
            </div>

            <div className='flex items-center gap-7 sm:hidden'>
                <Search />

                <div onClick={() => navigate("/cart")} className="relative cursor-pointer group transition-transform duration-200 hover:scale-105 active:scale-95">
                    <img src={assets.nav_cart_icon} alt="cart" className="w-6 opacity-80 transition-all duration-200 group-hover:opacity-100" />
                    <span className="absolute -top-2 -right-3 text-xs text-white bg-primary min-w-4.5 h-4.5 flex items-center justify-center rounded-full scale-90 transition-transform duration-200 group-hover:scale-100">
                        {cartItemsCount}
                    </span>
                </div>

                <button onClick={() => open ? setOpen(false) : setOpen(true)} aria-label="Menu" className="cursor-pointer">
                    <img src={assets.menu_icon} alt="menu" />
                </button>
            </div>

            {/* Mobile Menu */}
            <div className={`${open ? 'flex' : 'hidden'} absolute top-15 left-0 w-full bg-white shadow-md py-4 flex-col items-start gap-2 px-5 text-sm md:hidden z-50`}>
                <NavLink to="/" onClick={() => setOpen(false)}>Home</NavLink>
                <NavLink to="/products" onClick={() => setOpen(false)}>All Products</NavLink>
                {user && <NavLink to="/my-orders" onClick={() => setOpen(false)}>My Orders</NavLink>}

                {(user?.role === "seller" || user?.role === "admin") && (
                    <NavLink to="/seller" onClick={() => setOpen(false)}>
                        Seller Dashboard
                    </NavLink>
                )}
                <NavLink to="/contact" onClick={() => setOpen(false)}>Contact</NavLink>

                {!user ?
                    (<button onClick={() => {
                        setOpen(false);
                        dispatch(setShowUserLogin(true));
                    }} className="cursor-pointer px-6 py-2 mt-2 bg-primary hover:bg-primary-dull transition text-white rounded-full text-sm">
                        Login
                    </button>) :
                    (<button onClick={logout} className="cursor-pointer px-6 py-2 mt-2 bg-primary hover:bg-primary-dull transition text-white rounded-full text-sm">
                        Logout
                    </button>)
                }
            </div>

        </nav>
    )
}

export default Navbar