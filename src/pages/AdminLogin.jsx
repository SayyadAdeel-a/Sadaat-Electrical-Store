import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { login } from "../lib/api";
import BrandLockup from "../components/BrandLockup";
import { STORE } from "../lib/store";

export default function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const data = await login(email, password);
      if (data.error) throw new Error(data.error);
      if (data.user) navigate("/admin/dashboard");
    } catch (err) {
      setError(err.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex" style={{backgroundColor: '#F4F6FA'}}>
      {/* Left Side - Branding */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden" style={{background: 'linear-gradient(135deg, #0E2647 0%, #08182E 100%)'}}>
        <div className="absolute inset-0 opacity-20">
          <img src="/images/split_screen_hero.webp" alt="" className="w-full h-full object-cover" />
        </div>
        <div className="absolute inset-0" style={{background: 'linear-gradient(to right, rgba(8,24,46,0.94) 0%, rgba(8,24,46,0.74) 100%)'}} />
        <div className="relative z-10 flex flex-col items-center justify-center w-full p-8">
          <span className="inline-flex items-center justify-center rounded-2xl bg-white p-4 sm:p-5 mb-6">
            <BrandLockup iconClass="h-14" wordmarkClass="w-52" gapClass="gap-3" />
          </span>
          <div className="mt-6 flex items-center gap-5 text-mist text-xs">
            <span className="flex items-center gap-2">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              Saidu Sharif, KPK
            </span>
            <span className="w-px h-3" style={{backgroundColor: 'rgba(255,255,255,0.3)'}} />
            <span className="flex items-center gap-2">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
              </svg>
              {STORE.phoneLabel}
            </span>
          </div>
        </div>
      </div>

      {/* Right Side - Login Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-4 sm:p-6">
        <div className="w-full max-w-md">
          {/* Mobile Logo */}
          <div className="lg:hidden text-center mb-8">
            <div className="flex justify-center mb-4">
              <BrandLockup iconClass="h-11" wordmarkClass="w-40" gapClass="gap-2" />
            </div>
            <h1 className="text-xl font-semibold tracking-wider uppercase mb-1" style={{color: '#0E2647'}}>Admin Portal</h1>
          </div>

          {/* Desktop Header */}
          <div className="hidden lg:block mb-8">
            <h1 className="text-xl font-semibold mb-2" style={{color: '#0E2647'}}>Welcome Back</h1>
            <p className="text-sm" style={{color: '#4B5563'}}>Sign in to manage your store</p>
          </div>

          {error && (
            <div className="flex items-center gap-3 p-4 rounded-lg mb-6" style={{backgroundColor: '#fef2f2', border: '1px solid #EFC4C4'}}>
              <svg className="w-5 h-5 shrink-0" style={{color: '#DC2626'}} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <p className="text-sm" style={{color: '#dc2626'}}>{error}</p>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label className="block text-xs font-semibold tracking-wider uppercase mb-2" style={{color: '#4B5563'}}>Email Address</label>
              <div className="relative">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-2.5 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-ink focus:border-transparent transition-all"
                  style={{borderColor: '#DCE3EE', backgroundColor: '#ffffff'}}
                  placeholder="admin@sadaatelectricalstore.com"
                  required
                />
                <svg className="absolute right-4 top-3.5 w-4 h-4" style={{color: '#8695A5'}} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 12a4 4 0 10-8 0 4 4 0 008 0zm0 0v1.5a2.5 2.5 0 005 0V12a9 9 0 10-9 9m4.5-1.206a8.959 8.959 0 01-4.5 1.207" />
                </svg>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold tracking-wider uppercase mb-2" style={{color: '#4B5563'}}>Password</label>
              <div className="relative">
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-2.5 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-ink focus:border-transparent transition-all"
                  style={{borderColor: '#DCE3EE', backgroundColor: '#ffffff'}}
                  placeholder="Enter your password"
                  required
                />
                <svg className="absolute right-4 top-3.5 w-4 h-4" style={{color: '#8695A5'}} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-cta w-full gap-2 bg-[#0E2647] text-white hover:brightness-110"
              style={{color: '#ffffff'}}
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Signing in...
                </>
              ) : (
                <>
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
                  </svg>
                  Sign In
                </>
              )}
            </button>
          </form>

          <button
            onClick={() => navigate("/")}
            className="w-full mt-6 flex items-center justify-center gap-2 text-xs font-medium transition-colors hover:gap-3"
            style={{color: '#4B5563'}}
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Back to Store
          </button>
        </div>
      </div>
    </div>
  );
}
