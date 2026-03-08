import React from 'react'
import { assets } from "../../assets/assets";
import { useSelector } from 'react-redux';
import { Link, NavLink, Outlet } from 'react-router-dom'

function DashboardLayout() {
    const { user } = useSelector((state) => state.auth);

    const sidebarLinks = [
        { name: "Add Product", path: "/dashboard", icon: assets.add_icon },
        { name: "Product List", path: "/dashboard/product-list", icon: assets.product_list_icon },
        { name: "Orders", path: "/dashboard/orders", icon: assets.order_icon }
    ];

    return (
        <div className="min-h-screen flex flex-col">

            {/* Header */}
            <div className="flex items-center justify-between px-4 md:px-8 border-b border-gray-300 py-3 bg-white">
                <Link to="/">
                    <img className="cursor-pointer w-34 md:w-38" src={assets.logo} alt="logo" />
                </Link>

                <div className="flex items-center gap-5 text-gray-500">
                    <p>Hi! {user?.role === "admin" ? "Admin" : "Seller"}</p>

                    <Link
                        to="/"
                        className="border rounded-full text-sm px-4 py-1 hover:bg-gray-100 transition"
                    >
                        🡐 Back to Store
                    </Link>
                </div>
            </div>

            {/* Body */}
            <div className='flex flex-1'>

                {/* Sidebar */}
                <div className="md:w-64 w-16 border-r border-gray-300 pt-4 flex flex-col">

                    {sidebarLinks.map((item) => (
                        <NavLink
                            key={item.name}
                            to={item.path}
                            end={item.path === "/dashboard"} // ✅ FIXED
                            className={({ isActive }) =>
                                `flex items-center py-3 px-4 gap-3 transition-all
                                ${isActive
                                    ? "border-r-4 md:border-r-[6px] bg-primary/10 border-primary text-primary"
                                    : "hover:bg-gray-100 border-white"
                                }`
                            }
                        >
                            <img src={item.icon} alt="icon" className='w-7 h-7' />
                            <p className="md:block hidden">{item.name}</p>
                        </NavLink>
                    ))}

                </div>

                {/* Page Content */}
                <div className="flex-1 p-4 md:p-8 bg-gray-50">
                    <Outlet />
                </div>

            </div>
        </div>
    )
}

export default DashboardLayout;