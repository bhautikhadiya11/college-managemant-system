import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
// Social links hidden for now; uncomment when social accounts are ready
// import { Facebook, Instagram, Youtube } from "lucide-react";
import axios from "axios";

const SignIn = () => {
  const [show, setShow] = useState(false);
  const [role, setRole] = useState("student");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState("");

  const [userId, setUserId] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState({});

  const navigate = useNavigate();
  const location = useLocation();

  // ✅ Reset fields on every visit to this page (including after logout)
  useEffect(() => {
    setUserId("");
    setPassword("");
    setApiError("");
    setErrors({});
  }, [location.key]); // location.key changes on every navigation

  useEffect(() => {
    setTimeout(() => setShow(true), 100);
    // Warm up Render backend while user enters credentials
    fetch("https://cms-backend-wl7u.onrender.com/api/test").catch(() => {});
  }, []);

  const validate = () => {
    let err = {};
    setApiError("");
    const trimmedId = userId.trim();

    if (!password.trim()) {
      err.password = "Please fill this input";
    } else if (password.length < 6) {
      err.password = "Password must be at least 6 characters";
    }

    if (role === "student") {
      if (!trimmedId) {
        err.userId = "Please fill this input";
      } else if (!/^\d{12}$/.test(trimmedId)) {
        err.userId = "Enrollment must be 12 digits";
      }
    } else {
      if (!trimmedId) {
        err.userId = "Please fill this input";
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedId)) {
        err.userId = "Enter valid email";
      }
    }

    setErrors(err);
    return Object.keys(err).length === 0;
  };

  const authenticateUser = async () => {
    setLoading(true);
    setApiError("");

    try {
      const endpoint = role === "student"
        ? "https://cms-backend-wl7u.onrender.com/api/auth/student/login"
        : "https://cms-backend-wl7u.onrender.com/api/auth/professor/login";

      const payload = role === "student"
        ? { enrollmentId: userId.trim(), password }
        : { email: userId.trim(), password };

      const response = await axios.post(endpoint, payload, {
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        timeout: 45000
      });

      console.log("✅ Response received:", response.data);

      if (response.data.success) {
        if (response.data.token) {
          sessionStorage.setItem('authToken', response.data.token);
          sessionStorage.setItem('userRole', role);
          sessionStorage.setItem('userId', userId);
          if (response.data.user) {
            sessionStorage.setItem('userData', JSON.stringify(response.data.user));
          }
        }

        if (role === "student") {
          navigate("/student", { state: { user: response.data.user } });
        } else {
          navigate("/professor", { state: { user: response.data.user } });
        }
      } else {
        setApiError(response.data.message || "Authentication failed");
      }

    } catch (error) {
  console.error(" Login error:", error);
  console.error("Error object details:", {
    message: error.message,
    code: error.code,
    response: error.response,
    request: error.request,
  });

  if (error.code === 'ECONNABORTED') {
    setApiError("Request timeout. Please try again.");
  } else if (error.response) {
    const status = error.response.status;
    const message = error.response.data?.message || error.response.data?.error;

    if (status === 401) {
      setApiError(
        message ||
        (role === "student"
          ? "Invalid enrollment number or password. Please check your credentials."
          : "Invalid email or password. Please check your credentials.")
      );
    } else if (status === 404) {
      setApiError("Login endpoint not found. Please contact support.");
    } else if (status === 500) {
      setApiError("Server error. Please try again later.");
    } else {
      setApiError(message || `Error ${status}: Login failed. Please check your credentials.`);
    }
  } else if (error.request) {
    setApiError("Cannot connect to server. Please check if backend is running at https://cms-backend-wl7u.onrender.com.");
  } else {
    setApiError("An unexpected error occurred. Please try again.");
  }
} finally {
      setLoading(false);
    }
  };

  const handleSubmit = async () => {
    if (validate()) {
      await authenticateUser();
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSubmit();
    }
  };

  return (
    <div className="relative min-h-[100dvh] flex items-center justify-center
      bg-gradient-to-br from-blue-100 via-blue-200 to-blue-300 px-4 py-16 sm:px-6">

      <button
        onClick={() => navigate("/")}
        className="absolute top-4 left-4 sm:top-5 sm:left-5
        bg-blue-600 text-white text-xs sm:text-sm
        px-3 sm:px-4 py-1.5 rounded-md font-medium
        shadow-md hover:bg-blue-700 transition cursor-pointer"
      >
        Go To Home
      </button>

      <div className={`bg-white rounded-3xl shadow-2xl
        p-6 sm:p-8
        w-full max-w-[420px]
        transition-all duration-700 ease-out
        ${show ? "opacity-100 translate-y-0 scale-100" : "opacity-0 translate-y-8 scale-95"}`}>

        <h2 className="text-2xl sm:text-3xl font-bold text-center mb-6 text-blue-950">
          {role === "student" ? "Student Login" : "Professor Login"}
        </h2>

        <div className="relative flex bg-gray-200 rounded-xl p-1 mb-6">
          <span
            className={`absolute inset-y-1 left-1 w-[calc(50%-4px)]
            bg-blue-950 rounded-lg transition-transform duration-200
            ${role === "professor" ? "translate-x-full" : "translate-x-0"}`}
          />

          <button
            onClick={() => {
              setRole("student");
              setApiError("");
              setErrors({});
              setUserId("");
              setPassword("");
            }}
            className={`relative z-10 w-1/2 py-2.5 text-sm font-semibold cursor-pointer transition-colors
            ${role === "student" ? "text-white" : "text-gray-700"}`}
          >
            Student
          </button>

          <button
            onClick={() => {
              setRole("professor");
              setApiError("");
              setErrors({});
              setUserId("");
              setPassword("");
            }}
            className={`relative z-10 w-1/2 py-2.5 text-sm font-semibold cursor-pointer transition-colors
            ${role === "professor" ? "text-white" : "text-gray-700"}`}
          >
            Professor
          </button>
        </div>

        {apiError && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl">
            <p className="text-red-600 text-sm text-center">{apiError}</p>
          </div>
        )}

        <div className="mb-4">
          <input
            type="text"
            value={userId}
            onChange={(e) => setUserId(e.target.value)}
            onKeyPress={handleKeyPress}
            disabled={loading}
            placeholder={role === "student"
              ? "Student Enrollment ID"
              : "Professor Email ID"}
            autoComplete="off"
            className={`w-full border rounded-xl
            px-4 py-2.5 sm:py-3 text-sm outline-none
            focus:ring-2 focus:ring-blue-500 transition
            ${errors.userId ? "border-red-500" : "border-slate-300"}
            ${loading ? "bg-gray-100 cursor-not-allowed" : "bg-white"}`}
          />

          {errors.userId && (
            <p className="text-red-500 text-xs mt-1.5">{errors.userId}</p>
          )}
        </div>

        <div className="mb-5">
          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyPress={handleKeyPress}
              disabled={loading}
              placeholder="Password"
              autoComplete="new-password"
              className={`w-full border rounded-xl
              px-4 py-2.5 sm:py-3 pr-12 text-sm outline-none
              focus:ring-2 focus:ring-blue-500 transition
              ${errors.password ? "border-red-500" : "border-slate-300"}
              ${loading ? "bg-gray-100 cursor-not-allowed" : "bg-white"}`}
            />

            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              disabled={loading}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-4 top-1/2 -translate-y-1/2
              text-gray-500 hover:text-blue-700 cursor-pointer
              disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>

          {errors.password && (
            <p className="text-red-500 text-xs mt-1.5">{errors.password}</p>
          )}
        </div>

        <button
          onClick={handleSubmit}
          disabled={loading}
          className={`w-full bg-blue-950 text-white
          py-2.5 sm:py-3 rounded-xl font-semibold
          transition cursor-pointer
          ${loading
            ? "opacity-70 cursor-not-allowed hover:scale-100"
            : "hover:scale-[1.02]"}`}
        >
          {loading ? (
            <span className="flex items-center justify-center gap-2">
              <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Authenticating...
            </span>
          ) : (
            `Login as ${role}`
          )}
        </button>

        <div className="mt-4 text-center">
          <button
            onClick={() => navigate("/forgot-password")}
            disabled={loading}
            className="text-sm font-medium text-blue-900 cursor-pointer
            hover:underline transition duration-200
            disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Forgot Password?
          </button>
        </div>

        {/* Social links temporarily hidden (code kept intact for future accounts):
        <div className="mt-2">
          <p className="text-center text-sm text-gray-500 mb-5">
            Follow CAMPUS FLOW
          </p>

          <div className="flex justify-center gap-6 sm:gap-8">
            <a href="https://www.facebook.com/LJUniversity"
               target="_blank" rel="noopener noreferrer"
               className="p-3 rounded-full bg-blue-600 text-white hover:scale-110 transition">
              <Facebook size={18} />
            </a>

            <a href="https://www.instagram.com/LJBCA/"
               target="_blank" rel="noopener noreferrer"
               className="p-3 rounded-full bg-pink-600 text-white hover:scale-110 transition">
              <Instagram size={18} />
            </a>

            <a href="https://www.youtube.com/@LJCCA"
               target="_blank" rel="noopener noreferrer"
               className="p-3 rounded-full bg-red-600 text-white hover:scale-110 transition">
              <Youtube size={18} />
            </a>
          </div>
        </div>
        */}

        <div className="mt-5 pt-4 border-t border-slate-100">
          <p className="text-xs text-center text-gray-500">
            Campus Flow • Secure College Login Portal
          </p>
        </div>
      </div>
    </div>
  );
};

export default SignIn;
