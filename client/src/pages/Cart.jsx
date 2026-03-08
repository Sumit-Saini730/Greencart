import React, { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { removeFromCart, updateCartItem, clearCart } from '../features/cart/cartSlice';
import { selectCartItemsCount, selectCartTotalAmount } from '../features/cart/cartSelectors';
import { fetchCartProducts } from '../features/cart/cartSlice';
import { assets, dummyAddress } from '../assets/assets';
import Spinner from "../components/Spinner";
import { useNavigate } from 'react-router-dom';
import api from '../api/api';
import toast from 'react-hot-toast';

function Cart() {
    const { cartItems, cartProducts, loading, error } = useSelector((state) => state.cart)
    const currency = import.meta.env.VITE_CURRENCY;
    const dispatch = useDispatch()
    const navigate = useNavigate()
    const cartItemsCount = useSelector(selectCartItemsCount)
    const cartTotalAmount = useSelector(selectCartTotalAmount)

    const [addresses, setAddresses] = useState([])
    const [showAddress, setShowAddress] = useState(false)
    const [selectedAddress, setSelectedAddress] = useState(null)
    const [paymentOption, setPaymentOption] = useState("COD")

    useEffect(() => {
        dispatch(fetchCartProducts())
    }, [cartItems, dispatch])

    const getUserAddresses = async () => {
        try {
            const { data } = await api.get("/api/address/get");
            if (data.success) {
                setAddresses(data.addresses)
                if (data.addresses.length > 0) {
                    setSelectedAddress(data.addresses[0])
                }
            } else {
                toast.error(data.message);
            }
        } catch (error) {
            toast.error(error.message);
        }
    }

    useEffect(() => {
        getUserAddresses()
    }, [])

    const placeOrder = async () => {
        try {
            if (!selectedAddress) {
                toast.error("Please select an address");
                return;
            }
            if (paymentOption === "COD") {
                const items = Object.entries(cartItems).map(([productId, quantity]) => ({
                    productId,
                    quantity
                }))
                const { data } = await api.post("/api/order/cod", {
                    items,
                    addressId: selectedAddress._id
                })
                if (data.success) {
                    toast.success(data.message);
                    dispatch(clearCart());
                    navigate("/my-orders");
                }
                else {
                    toast.error(data.message);
                }
            } else {
                // place order with stripe
                const items = Object.entries(cartItems).map(([productId, quantity]) => ({
                    productId,
                    quantity
                }))
                const { data } = await api.post("/api/order/stripe", {
                    items,
                    addressId: selectedAddress._id
                })
                if (data.success) {
                    window.location.replace(data.url);
                    dispatch(clearCart());
                    // navigate("/my-orders");
                }
                else if (!data.success) {
                    toast.error(data.message);
                }
            }
        } catch (error) {
            console.log(error);
            toast.error(error.message);
        }
    }

    if (loading) {
        return (
            <div className='min-h-screen flex items-center justify-center'>
                <Spinner />
            </div>
        )
    }

    if (error) {
        return <p className='text-xl text-red-500'>{error}</p>
    }

    return (
        <div className="flex flex-col md:flex-row mt-16">
            <div className='flex-1 max-w-4xl'>
                <h1 className="text-3xl font-medium mb-6">
                    Shopping Cart <span className="text-sm text-primary">{cartItemsCount} Items</span>
                </h1>

                <div className="grid grid-cols-[2fr_1fr_1fr] text-gray-500 text-base font-medium pb-3">
                    <p className="text-left">Product Details</p>
                    <p className="text-center">Subtotal</p>
                    <p className="text-center">Action</p>
                </div>

                {cartProducts.map((product, index) => (
                    <div key={index} className="grid grid-cols-[2fr_1fr_1fr] text-gray-500 items-center text-sm md:text-base font-medium pt-3">
                        <div className="flex items-center md:gap-6 gap-3">
                            <div onClick={() => {
                                navigate(`/product/slug/${product.slug}`);
                                scrollTo(0, 0);
                            }}
                                className="cursor-pointer w-24 h-24 flex items-center justify-center border border-gray-300 rounded overflow-hidden">
                                <img className="max-w-full h-full object-cover" src={product.image[0]} alt={product.name} />
                            </div>
                            <div>
                                <p className="hidden md:block font-semibold">{product.name}</p>
                                <div className="font-normal text-gray-500/70">
                                    <p>Weight: <span>{product.weight || "N/A"}</span></p>
                                    <div className='flex items-center'>
                                        <p>Qty:</p>
                                        <select
                                            className="outline-none border px-2 py-1 rounded"
                                            value={product.quantity}
                                            onChange={(e) =>
                                                dispatch(
                                                    updateCartItem({
                                                        id: product._id,
                                                        quantity: Number(e.target.value),
                                                    })
                                                )
                                            }
                                        >
                                            {
                                                Array.from({ length: 10 }, (_, i) => i + 1).map((qty) => (
                                                    <option key={qty} value={qty}>
                                                        {qty}
                                                    </option>
                                                ))
                                            }

                                        </select>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <p className="text-center">{currency}{product.offerPrice * product.quantity}</p>
                        <button onClick={() => dispatch(removeFromCart(product._id))} className="cursor-pointer mx-auto">
                            <img className='inline-block w-6 h-6' src={assets.remove_icon} alt="remove" />
                        </button>
                    </div>)
                )}

                <button onClick={() => {
                    navigate("/products");
                    scrollTo(0, 0);
                }}
                    className="group cursor-pointer flex items-center mt-8 gap-2 text-primary font-medium">
                    <img className='group-hover:translate-x-1 transition' src={assets.arrow_right_icon_colored} alt="arrow" />
                    Continue Shopping
                </button>

            </div>

            <div className="max-w-90 w-full bg-gray-100/40 p-5 max-md:mt-16 border border-gray-300/70">
                <h2 className="text-xl md:text-xl font-medium">Order Summary</h2>
                <hr className="border-gray-300 my-5" />

                <div className="mb-6">
                    <p className="text-sm font-medium uppercase">Delivery Address</p>
                    <div className="relative flex justify-between items-start mt-2">
                        <p className="text-gray-500">{selectedAddress ? `${selectedAddress.addressLine1}, ${selectedAddress.addressLine2}, ${selectedAddress.city}, ${selectedAddress.state}, ${selectedAddress.country}` : "No address found"}</p>
                        <button onClick={() => setShowAddress(!showAddress)} className="text-primary hover:underline cursor-pointer">
                            Change
                        </button>
                        {showAddress && (
                            <div className="absolute top-12 py-1 bg-white border border-gray-300 text-sm w-full">
                                {addresses.map((address, index) => (
                                    <p key={index}
                                        onClick={() => {
                                            setSelectedAddress(address)
                                            setShowAddress(false)
                                        }}
                                        className="text-gray-500 p-2 hover:bg-gray-100">
                                        {address.addressLine1}, {address.addressLine2}, {address.city}, {address.state}, {address.country}
                                    </p>
                                ))}
                                <p onClick={() => navigate("/add-address")} className="text-primary text-center cursor-pointer p-2 hover:bg-primary/10">
                                    Add address
                                </p>
                            </div>
                        )}
                    </div>

                    <p className="text-sm font-medium uppercase mt-6">Payment Method</p>

                    <select onChange={(e) => setPaymentOption(e.target.value)} className="w-full border border-gray-300 bg-white px-3 py-2 mt-2 outline-none">
                        <option value="COD">Cash On Delivery</option>
                        <option value="Online">Online Payment</option>
                    </select>
                </div>

                <hr className="border-gray-300" />

                <div className="text-gray-500 mt-4 space-y-2">
                    <p className="flex justify-between">
                        <span>Price</span><span>{currency}{cartTotalAmount}</span>
                    </p>
                    <p className="flex justify-between">
                        <span>Shipping Fee</span><span className="text-green-600">Free</span>
                    </p>
                    <p className="flex justify-between">
                        <span>Tax (2%)</span><span>{currency}{(cartTotalAmount * 0.02).toFixed(2)}</span>
                    </p>
                    <p className="flex justify-between text-lg font-medium mt-3">
                        <span>Total Amount:</span><span>{currency}{Math.ceil(cartTotalAmount + cartTotalAmount * 0.02)}</span>
                    </p>
                </div>

                <button onClick={placeOrder} className="w-full py-3 mt-6 cursor-pointer bg-primary text-white font-medium hover:bg-primary-dull transition">
                    {paymentOption === "COD" ? "Place Order" : "Proceed to Checkout"}
                </button>
            </div>
        </div>
    )
}

export default Cart