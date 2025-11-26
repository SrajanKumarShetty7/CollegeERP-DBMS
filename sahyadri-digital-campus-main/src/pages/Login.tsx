import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { User, Lock, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { authAPI } from "@/lib/api";
import campusBg from "/campus-bg-new.jpg";

const Login = () => {
  const navigate = useNavigate();
  const [role, setRole] = useState<"faculty" | "student" | "admin">("faculty");
  const [showPassword, setShowPassword] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username || !password) {
      alert('Please enter both username and password');
      return;
    }

    try {
      const response = await authAPI.login({ email: username, password, role });
      if (response.data.success) {
        // Add token to user object for API interceptor
        const userData = {
          ...response.data.user,
          token: 'dummy-token' // In production, this should come from the backend
        };
        localStorage.setItem('user', JSON.stringify(userData));
        navigate("/dashboard");
      } else {
        alert('Login failed. Please check your credentials.');
      }
    } catch (error: any) {
      console.error('Login failed:', error);
      const errorMessage = error.response?.data?.error || error.message || 'Login failed. Please check your credentials.';
      alert(errorMessage);
    }
  };

  return (
    <div 
      className="min-h-screen flex items-center justify-center p-4"
      style={{
        backgroundImage: `url(${campusBg})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat'
      }}
    >
      {/* Blur overlay */}
      <div className="absolute inset-0 backdrop-blur-md bg-black/20"></div>
      
      {/* Login Card */}
      <div className="relative w-full max-w-[920px] h-[480px] bg-card rounded-3xl shadow-2xl overflow-hidden flex">
        {/* Left Panel - Blue Gradient */}
        <div className="w-1/2 gradient-blue flex flex-col items-center justify-center p-12 text-white">
          {/* Shield Logo */}
          <div className="w-32 h-32 rounded-full bg-white/10 backdrop-blur-sm flex items-center justify-center mb-6 border-4 border-white/30">
            <img src="/logo.png" alt="Sahyadri Logo" className="w-20 h-20 rounded-full" />
          </div>
          
          <h1 className="text-3xl font-bold mb-2">SAHYADRI</h1>
          <p className="text-lg text-center opacity-90">Welcome to Sahyadri EduConnect</p>
        </div>

        {/* Right Panel - Login Form */}
        <div className="w-1/2 bg-white p-12 flex flex-col">
          {/* Role Toggle */}
          <div className="flex gap-2 mb-8 self-end">
            <button
              onClick={() => setRole("faculty")}
              className={`px-6 py-2 rounded-full text-sm font-medium transition-all ${
                role === "faculty"
                  ? "bg-primary text-primary-foreground shadow-md"
                  : "bg-white text-primary border-2 border-primary"
              }`}
            >
              Faculty
            </button>
            <button
              onClick={() => setRole("student")}
              className={`px-6 py-2 rounded-full text-sm font-medium transition-all ${
                role === "student"
                  ? "bg-primary text-primary-foreground shadow-md"
                  : "bg-white text-primary border-2 border-primary"
              }`}
            >
              Student
            </button>
            <button
              onClick={() => setRole("admin")}
              className={`px-6 py-2 rounded-full text-sm font-medium transition-all ${
                role === "admin"
                  ? "bg-primary text-primary-foreground shadow-md"
                  : "bg-white text-primary border-2 border-primary"
              }`}
            >
              Admin
            </button>
          </div>

          {/* Login Form */}
          <div className="flex-1 flex flex-col justify-center">
            <h2 className="text-2xl font-bold mb-8 text-foreground">
              {role === "faculty" ? "Faculty" : role === "student" ? "Student" : "Admin"} Login
            </h2>

            <form onSubmit={handleLogin} className="space-y-6">
              {/* Username Input */}
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input
                  type="text"
                  placeholder="Username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="pl-12 rounded-full h-12 border-input"
                />
              </div>

              {/* Password Input */}
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input
                  type={showPassword ? "text" : "password"}
                  placeholder="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-12 pr-12 rounded-full h-12 border-input"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>

              {/* Show Password Checkbox */}
              <div className="flex items-center gap-2">
                <Checkbox
                  id="showPassword"
                  checked={showPassword}
                  onCheckedChange={(checked) => setShowPassword(checked as boolean)}
                />
                <label htmlFor="showPassword" className="text-sm text-muted-foreground cursor-pointer">
                  Show Password
                </label>
              </div>

              {/* Login Button */}
              <Button
                type="submit"
                className="w-full rounded-full h-12 text-lg font-semibold"
              >
                LOGIN
              </Button>

              {/* Forgot Password */}
              <div className="text-center">
                <a href="#" className="text-sm text-primary hover:underline">
                  Forgot Password?
                </a>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
