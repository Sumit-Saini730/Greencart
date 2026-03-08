import React, { useEffect, useState } from 'react'
import { useDispatch } from 'react-redux'
import { setShowUserLogin } from '../features//ui/uiSlice'
import { assets } from '../assets/assets';
import { setUser } from '../features/auth/authSlice';
import { useNavigate } from 'react-router-dom';
import api from '../api/api';
import toast from 'react-hot-toast';

function Login() {
    const [state, setState] = useState("login");
    const [showPassword, setShowPassword] = useState(false);

    const navigate = useNavigate();

    const togglePasswordVisibility = () => {
        setShowPassword((prev) => !prev)
    }

    const dispatch = useDispatch();

    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: ''
    })

    useEffect(() => {
        setFormData({
            name: '',
            email: '',
            password: ''
        })
    }, [state])


    const loginUser = async () => {
        try {
            const { data } = await api.post("/api/user/login", { email: formData.email, password: formData.password });
            if (data.success) {
                dispatch(setUser(data.user));
                dispatch(setShowUserLogin(false));
                toast.success(data.message);
            } else {
                dispatch(setShowUserLogin(false));
                toast.error(data.message);
            }
        } catch (error) {
            dispatch(setShowUserLogin(false));
            toast.error(error.message);
        }
    }

    const registerUser = async () => {
        try {
            const { data } = await api.post("/api/user/register", formData);
            if (data.success) {
                dispatch(setUser(data.user));
                dispatch(setShowUserLogin(false));
                toast.success(data.message);
            } else {
                toast.error(data.message);
            }
        } catch (error) {
            toast.error(error.message);
        }
    }

    const handleSubmit = async (e) => {
        e.preventDefault()

        try {
            if (state === "login") {
                loginUser()
            } else {
                registerUser()
            }
        } catch (error) {
            console.log(error)
        }
    }

    const handleChange = (e) => {
        const { name, value } = e.target
        setFormData(prev => ({ ...prev, [name]: value }))
    }
    return (
        <div onClick={() => dispatch(setShowUserLogin(false))} className='fixed top-0 bottom-0 left-0 right-0 z-30 flex items-center justify-center text-gray-600 bg-black/50'>

            <form
                onClick={(e) => e.stopPropagation()}
                onSubmit={handleSubmit}
                className="w-[90%] max-w-sm sm:max-w-md text-center border border-gray-300/60 rounded-2xl px-8 bg-white"
            >
                <h1 className="text-gray-900 text-3xl mt-10 font-medium">{state === "login" ? "Login" : "Sign up"}</h1>

                <p className="text-gray-500 text-sm mt-2">Please sign in to continue</p>

                {state !== "login" && (
                    <div className="flex items-center gap-3 mt-4 w-full h-11 px-5 border border-black/70 rounded-full focus-within:border-primary">
                        <img src={assets.user_icon} className='w-4 h-4 text-gray-400' alt="user_icon" />
                        <input
                            type="text"
                            name="name"
                            placeholder="Name"
                            className="flex-1 bg-transparent outline-none"
                            value={formData.name}
                            onChange={handleChange}
                            required
                        />
                    </div>
                )}
                <div className="flex items-center gap-3 mt-4 w-full h-11 px-5 border border-black/70 rounded-full focus-within:border-primary">
                    <img src={assets.email_icon} className='w-4 h-4' alt="email_icon" />
                    <input
                        type="email"
                        name="email"
                        placeholder="Email id"
                        className="flex-1 bg-transparent outline-none"
                        value={formData.email}
                        onChange={handleChange}
                        required
                    />
                </div>
                <div className="relative flex items-center gap-3 mt-4 w-full h-11 px-5 border border-black/70 rounded-full focus-within:border-primary">
                    <img src={assets.lock_icon} className='w-4 h-4' alt="lock_icon" />
                    <input
                        type={showPassword ? "text" : "password"}
                        name="password"
                        placeholder="Password"
                        className="flex-1 bg-transparent outline-none pr-8"
                        value={formData.password}
                        onChange={handleChange}
                        required
                    />
                    <img
                        src={showPassword ? assets.eye_icon : assets.eye_off_icon}
                        alt="toggle password"
                        onClick={togglePasswordVisibility}
                        className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 cursor-pointer opacity-70 hover:opacity-100"
                    />
                </div>
                <div className="mt-4 text-left text-indigo-500">
                    <button onClick={() => {
                        navigate("/forgot-password")
                        dispatch(setShowUserLogin(false))
                    }}
                        className="text-sm text-primary cursor-pointer" type="reset">Forget password?</button>
                </div>
                <button type="submit" className="mt-2 w-full h-11 rounded-full text-white bg-primary hover:bg-primary-dull duration-100 cursor-pointer">
                    {state === "login" ? "Login" : "Sign up"}
                </button>
                <p onClick={() => setState(prev => prev === "login" ? "register" : "login")} className="text-gray-500 text-sm mt-3 mb-11">{state === "login" ? "Don't have an account?" : "Already have an account?"} <a href="#" className="text-primary hover:underline">click here</a></p>
            </form>
        </div>
    )
}

export default Login