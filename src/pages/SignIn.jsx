import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const SignIn = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const { login } = useAuth();
  const navigate = useNavigate();

  const validateForm = () => {
    const newErrors = {};

    if (!email) {
      newErrors.email = 'E-posta adresi gereklidir';
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = 'Geçerli bir e-posta adresi giriniz';
    }

    if (!password) {
      newErrors.password = 'Şifre gereklidir';
    } else if (password.length < 6) {
      newErrors.password = 'Şifre en az 6 karakter olmalıdır';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setLoading(true);
    setErrors({});

    try {
      const result = await login(email, password);

      if (result.success) {
        toast.success('Giriş başarılı!');
        navigate('/dashboard');
      } else {
        toast.error(result.error || 'Giriş başarısız');
        setErrors({ submit: result.error || 'Giriş başarısız' });
      }
    } catch (error) {
      toast.error(error.message || 'Bir hata oluştu');
      setErrors({ submit: error.message || 'Bir hata oluştu' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen w-full font-sans antialiased text-gray-900 bg-white">
      <div className="flex w-full h-full">
        {/* Left Section: Login Form */}
        <div className="w-full lg:w-1/2 flex flex-col justify-between p-8 md:p-12 lg:p-20 bg-white">
          {/* Header/Logo */}
          <header className="mb-8 md:mb-12 lg:mb-20">
            <div className="flex items-center gap-2">
            <img
            src="images/logo.png" alt="" />
            </div>
          </header>

          {/* Main Form Content */}
          <main className="flex-grow flex flex-col justify-center max-w-md mx-auto w-full">
            <div className="mb-6 md:mb-8">
              <h1 className="text-2xl md:text-3xl lg:text-4xl font-bold mb-2 text-gray-900">Sign In</h1>
              <p className="text-gray-500 text-xs md:text-sm lg:text-base">Welcome back! Please enter your details</p>
            </div>

            <form className="space-y-5" onSubmit={handleSubmit}>
              {/* Email Input */}
              <div className="space-y-1">
                <label htmlFor="email" className="block text-sm font-semibold text-gray-700">
                  Email
                </label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={loading}
                  placeholder="example@gmail.com"
                  className={`w-full px-4 py-3 rounded-lg border focus:outline-none focus:ring-2 focus:ring-[#cdef5d] focus:border-transparent transition-all placeholder-gray-400 text-sm ${
                    errors.email ? 'border-red-500' : 'border-gray-200'
                  } ${loading ? 'bg-gray-100 cursor-not-allowed' : 'bg-white'}`}
                />
                {errors.email && <p className="mt-1 text-sm text-red-500">{errors.email}</p>}
              </div>

              {/* Password Input */}
              <div className="space-y-1">
                <label htmlFor="password" className="block text-sm font-semibold text-gray-700">
                  Password
                </label>
                <input
                  type="password"
                  id="password"
                  name="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={loading}
                  placeholder="••••••••"
                  className={`w-full px-4 py-3 rounded-lg border focus:outline-none focus:ring-2 focus:ring-[#cdef5d] focus:border-transparent transition-all placeholder-gray-400 tracking-widest ${
                    errors.password ? 'border-red-500' : 'border-gray-200'
                  } ${loading ? 'bg-gray-100 cursor-not-allowed' : 'bg-white'}`}
                />
                {errors.password && <p className="mt-1 text-sm text-red-500">{errors.password}</p>}
              </div>

              {/* Error Message */}
              {errors.submit && <div className="text-red-600 text-sm text-center">{errors.submit}</div>}

              {/* Sign In Button */}
              <button
                type="submit"
                disabled={loading}
                className={`w-full bg-[#cdef5d] text-gray-900 font-semibold py-3 rounded-xl hover:opacity-90 transition-opacity shadow-sm text-sm md:text-base mt-2 ${
                  loading ? 'opacity-50 cursor-not-allowed' : ''
                }`}
              >
                {loading ? (
                  <span className="flex items-center justify-center">
                    <svg
                      className="animate-spin -ml-1 mr-3 h-5 w-5"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      />
                    </svg>
                    Signing in...
                  </span>
                ) : (
                  'Sign In'
                )}
              </button>

              {/* Google Sign In Button */}
              <button
                type="button"
                disabled={loading}
                className={`w-full bg-white border border-gray-200 text-gray-700 font-medium py-3 rounded-xl hover:bg-gray-50 transition-colors flex items-center justify-center gap-3 text-sm md:text-base ${
                  loading ? 'opacity-50 cursor-not-allowed' : ''
                }`}
                onClick={() => {
                  toast.error('Google sign in coming soon!');
                }}
              >
                <i className="fab fa-google text-xl"></i>
                Sign in with google
              </button>
            </form>

            {/* Footer Link */}
            <div className="mt-8 text-center text-sm text-gray-500">
              Don't have an account?{' '}
              <Link to="/sign-up" className="text-black font-semibold ml-1 curvy-underline">
                Sign up
              </Link>
            </div>
          </main>
        </div>

        {/* Right Section: Artistic Image */}
        <div className="hidden lg:flex lg:w-1/2 bg-gray-200 relative items-center justify-center overflow-hidden">
          {/* Background Texture Simulation */}
          <div
            className="absolute inset-0 opacity-20 pointer-events-none"
            style={{
              backgroundImage: "url('https://www.transparenttextures.com/patterns/stardust.png')",
            }}
          ></div>

          <div className="relative w-full h-full">
            <img
              src="images/bg.jpg"
              alt=""
              className="w-full h-full object-cover grayscale-[80%]"
              onError={(e) => {
                e.target.src = 'images/bg.jpg';
              }}
            />
            {/* Overlay */}
            <div className="absolute inset-0 bg-gray-100/10 mix-blend-multiply"></div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SignIn;
