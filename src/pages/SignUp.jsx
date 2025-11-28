import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const SignUp = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const { register } = useAuth();
  const navigate = useNavigate();

  const validateForm = () => {
    const newErrors = {};

    if (!name || name.trim().length < 2) {
      newErrors.name = 'Ad Soyad en az 2 karakter olmalıdır';
    }

    if (!email) {
      newErrors.email = 'E-posta adresi gereklidir';
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = 'Geçerli bir e-posta adresi giriniz';
    }

    if (!password) {
      newErrors.password = 'Şifre gereklidir';
    } else if (password.length < 8) {
      newErrors.password = 'Şifre en az 8 karakter olmalıdır';
    } else if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(password)) {
      newErrors.password = 'Şifre en az bir küçük harf, bir büyük harf ve bir sayı içermelidir';
    }

    if (!confirmPassword) {
      newErrors.confirmPassword = 'Şifre tekrarı gereklidir';
    } else if (password !== confirmPassword) {
      newErrors.confirmPassword = 'Şifreler eşleşmiyor';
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
      const result = await register(name, email, password);

      if (result.success) {
        toast.success(result.message || 'Kayıt başarılı! Lütfen giriş yapın.');
        navigate('/sign-in');
      } else {
        toast.error(result.error || 'Kayıt başarısız');
        setErrors({ submit: result.error || 'Kayıt başarısız' });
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
      {/* Left Section: Form */}
      <div className="w-full lg:w-1/2 flex flex-col justify-between p-8 md:p-12 lg:p-20 bg-white">
        {/* Logo */}
        <div className="flex items-center gap-2">
           
          <span className="text-xl font-bold tracking-tight text-gray-900"><img
            src="images/logo.png" alt="" /></span>
        </div>

        {/* Content Container */}
        <div className="max-w-md w-full mx-auto mt-8 md:mt-10 mb-8 md:mb-10">
          <div className="mb-6 md:mb-8">
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">Create new account</h1>
            <p className="text-gray-500 text-xs md:text-sm">Welcome back! Please enter your details</p>
          </div>

          <form className="space-y-5" onSubmit={handleSubmit}>
            {/* Full Name */}
            <div>
              <label htmlFor="fullname" className="block text-sm font-medium text-gray-700 mb-1.5">
                Full Name
              </label>
              <input
                type="text"
                id="fullname"
                value={name}
                onChange={(e) => setName(e.target.value)}
                disabled={loading}
                className={`w-full px-4 py-3 rounded-lg border text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#d9ec4b] focus:border-transparent transition duration-200 text-sm ${
                  errors.name ? 'border-red-500' : 'border-gray-200'
                } ${loading ? 'bg-gray-100 cursor-not-allowed' : 'bg-white'}`}
                placeholder="Enter your full name"
              />
              {errors.name && <p className="mt-1 text-sm text-red-500">{errors.name}</p>}
            </div>

            {/* Email */}
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1.5">
                Email
              </label>
              <input
                type="email"
                id="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={loading}
                className={`w-full px-4 py-3 rounded-lg border text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#d9ec4b] focus:border-transparent transition duration-200 text-sm ${
                  errors.email ? 'border-red-500' : 'border-gray-200'
                } ${loading ? 'bg-gray-100 cursor-not-allowed' : 'bg-white'}`}
                placeholder="example@gmail.com"
              />
              {errors.email && <p className="mt-1 text-sm text-red-500">{errors.email}</p>}
            </div>

            {/* Password */}
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1.5">
                Password
              </label>
              <input
                type="password"
                id="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={loading}
                className={`w-full px-4 py-3 rounded-lg border text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#d9ec4b] focus:border-transparent transition duration-200 text-sm tracking-widest ${
                  errors.password ? 'border-red-500' : 'border-gray-200'
                } ${loading ? 'bg-gray-100 cursor-not-allowed' : 'bg-white'}`}
                placeholder="........"
              />
              {errors.password && <p className="mt-1 text-sm text-red-500">{errors.password}</p>}
            </div>

            {/* Confirm Password */}
            <div>
              <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 mb-1.5">
                Confirm Password
              </label>
              <input
                type="password"
                id="confirmPassword"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                disabled={loading}
                className={`w-full px-4 py-3 rounded-lg border text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#d9ec4b] focus:border-transparent transition duration-200 text-sm tracking-widest ${
                  errors.confirmPassword ? 'border-red-500' : 'border-gray-200'
                } ${loading ? 'bg-gray-100 cursor-not-allowed' : 'bg-white'}`}
                placeholder="........"
              />
              {errors.confirmPassword && <p className="mt-1 text-sm text-red-500">{errors.confirmPassword}</p>}
            </div>

            {/* Error Message */}
            {errors.submit && <div className="text-red-600 text-sm text-center">{errors.submit}</div>}

            {/* Actions */}
            <div className="space-y-4 pt-2">
              {/* Primary Button */}
              <button
                type="submit"
                disabled={loading}
                className={`w-full bg-[#d9ec4b] hover:bg-[#cddd40] text-gray-900 font-semibold py-3 px-4 rounded-lg transition duration-200 shadow-sm text-sm ${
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
                    Creating...
                  </span>
                ) : (
                  'Create Account'
                )}
              </button>

              {/* Google Button */}
              <button
                type="button"
                disabled={loading}
                className={`w-full bg-white border border-gray-200 hover:bg-gray-50 text-gray-600 font-medium py-3 px-4 rounded-lg transition duration-200 flex items-center justify-center gap-3 text-sm ${
                  loading ? 'opacity-50 cursor-not-allowed' : ''
                }`}
                onClick={() => {
                  toast.error('Google sign up coming soon!');
                }}
              >
                <i className="fab fa-google text-xl"></i>
                Sign up with google
              </button>
            </div>
          </form>

          <div className="mt-8 text-center">
            <p className="text-sm text-gray-500">
              Already have an account?{' '}
              <Link to="/sign-in" className="font-bold text-gray-900 hover:underline">
                Sign in
              </Link>
            </p>
          </div>
        </div>

        {/* Spacer for bottom alignment */}
        <div className="hidden lg:block"></div>
      </div>

      {/* Right Section: Image */}
      <div className="hidden lg:flex w-1/2 bg-gray-200 relative items-center justify-center overflow-hidden">
        {/* Decorative Image container */}
        <div className="w-full h-full flex items-center justify-center">
          <img
            src="images/bg.jpg"
            alt=""
            className="object-cover w-full h-full opacity-90 grayscale-[0.2] contrast-110"
            style={{ mixBlendMode: 'multiply' }}
            onError={(e) => {
              e.target.src = 'images/bg.jpg';
            }}
          />
        </div>
      </div>
    </div>
  );
};

export default SignUp;
