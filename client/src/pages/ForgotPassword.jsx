import { useState } from "react";
import api from "../api/api";
import { useNavigate } from "react-router-dom";

function ForgotPassword() {
    const [email, setEmail] = useState("");
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            const { data } = await api.post("/api/user/forgot-password", { email });

            if (data.success) {
                navigate("/verify-otp", { state: { email } });
            }else{
                alert(data.message);
            }
        } catch (error) {
            console.log(error);
            alert(error.message);
        }
    };

    return (
        <div className="h-screen w-full flex items-center justify-center bg-linear-to-br from-primary/20 to-white overflow-hidden">

            <div className="w-95 bg-white rounded-2xl shadow-xl p-8">

                <h2 className="text-2xl font-semibold text-gray-800 text-center mb-2">
                    Forgot Password
                </h2>

                <p className="text-gray-500 text-sm text-center mb-6">
                    Enter your email and we'll send you an OTP.
                </p>

                <form onSubmit={handleSubmit} className="space-y-4">

                    <input
                        type="email"
                        placeholder="Enter your email"
                        required
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-primary"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                    />

                    <button
                        className="w-full bg-primary hover:bg-primary-dull text-white py-2.5 rounded-lg font-medium transition"
                    >
                        Send OTP
                    </button>

                </form>
            </div>
        </div>
    );
}

export default ForgotPassword;