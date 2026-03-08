import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import api from "../api/api";

function ResetPassword() {
  const [password, setPassword] = useState("");
  const location = useLocation();
  const navigate = useNavigate();

  const email = location.state?.email;

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const { data } = await api.post("/api/user/reset-password", {
        email,
        password,
      });

      if (data.success) {
        alert(data.message);
        navigate("/");
      }else{
        alert(data.message);
      }

    } catch (error) {
      console.log(error);
      alert(error.message);
    }
  };

  return (
    <div className="h-screen flex items-center justify-center bg-gray-50 overflow-hidden">

      <div className="w-95 bg-white rounded-2xl shadow-xl p-8">

        <h2 className="text-2xl font-semibold text-center mb-2">
          Reset Password
        </h2>

        <p className="text-sm text-gray-500 text-center mb-6">
          Enter your new password
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">

          <input
            type="password"
            placeholder="New Password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-primary"
          />

          <button className="w-full bg-primary hover:bg-primary-dull text-white py-2.5 rounded-lg font-medium transition">
            Reset Password
          </button>

        </form>

      </div>

    </div>
  );
}

export default ResetPassword;