import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { login } from "../lib/api";
import BrandLockup from "../components/BrandLockup";
import { STORE } from "../lib/store";
import { ASSETS } from "../lib/assets";

const BLUE = "#0E2647";
const NAVY = "#08182E";
const INK = "#0E2647";
const MUTED = "#4B5563";
const WASH = "#F7F9FC";
const LINE = "#DCE3EE";

const inputClass =
  "w-full px-4 py-2.5 rounded-lg text-[14px] focus:outline-none focus:ring-2 focus:ring-[#F5A218] focus:border-transparent transition-[border-color,background-color,box-shadow]";
const inputStyle = { border: `1px solid ${LINE}`, backgroundColor: WASH, color: INK };

export default function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const emailRef = useRef(null);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const data = await login(email, password);
      if (data.error) throw new Error(data.error);
      if (data.user) navigate("/admin/dashboard");
    } catch (err) {
      setError(err.message || "Sign in failed. Check your email and password, then try again.");
      emailRef.current?.focus();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex" style={{ backgroundColor: "#F4F6FA" }}>
      {/* Left Side - Branding */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden" style={{ background: `linear-gradient(135deg, ${BLUE} 0%, ${NAVY} 100%)` }}>
        <div className="absolute inset-0 opacity-20">
          <img src={ASSETS.hero} alt="" loading="eager" decoding="async" className="w-full h-full object-cover" />
        </div>
        <div className="absolute inset-0" style={{ background: "linear-gradient(to right, rgba(8,24,46,0.94) 0%, rgba(8,24,46,0.74) 100%)" }} />
        <div className="enter relative z-10 flex flex-col items-center justify-center w-full p-8">
          <span className="inline-flex items-center justify-center rounded-2xl bg-white p-4 sm:p-5 mb-6" >
            <BrandLockup iconClass="h-14" wordmarkClass="w-52" gapClass="gap-3" />
          </span>
          <div className="mt-6 flex items-center gap-5 text-[14px]" style={{ color: "#C9D4E3" }}>
            <span className="flex items-center gap-2">
              <svg aria-hidden="true" className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round">
                <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              Saidu Sharif, KPK
            </span>
            <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: "#F5A218" }} />
            <span className="flex items-center gap-2">
              <svg aria-hidden="true" className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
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
            <p className="section-title" style={{ color: INK }}>Admin Portal</p>
          </div>

          {/* Desktop Header */}
          <div className="hidden lg:block mb-8">
            <h1 className="section-title mb-2" style={{ color: INK }}>Welcome Back</h1>
            <p className="text-[14px]" style={{ color: MUTED }}>Sign in to open the dashboard</p>
          </div>

          {error && (
            <div role="alert" className="flex items-center gap-3 p-4 rounded-xl mb-6" style={{ backgroundColor: "#FEF2F2", border: `1px solid #EFC4C4` }}>
              <svg aria-hidden="true" className="w-5 h-5 shrink-0" style={{ color: "#DC2626" }} fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <p className="text-[14px]" style={{ color: "#DC2626" }}>{error}</p>
            </div>
          )}

          <form onSubmit={handleLogin} data-mcp-action="login" data-mcp-description="Admin login form" className="space-y-5">
            <div>
              <label htmlFor="admin-email" className="block text-[12px] font-semibold mb-2" style={{ color: MUTED }}>Email address</label>
              <div className="relative">
                <input
                  ref={emailRef} id="admin-email" name="email" autoComplete="username" spellCheck={false}
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={inputClass}
                  style={inputStyle}
                  placeholder="you@example.com�"
                  required
                />
                <svg aria-hidden="true" className="absolute right-4 top-3.5 w-5 h-5 pointer-events-none" style={{ color: MUTED }} fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M16 12a4 4 0 10-8 0 4 4 0 008 0zm0 0v1.5a2.5 2.5 0 005 0V12a9 9 0 10-9 9m4.5-1.206a8.959 8.959 0 01-4.5 1.207" />
                </svg>
              </div>
            </div>

            <div>
              <label htmlFor="admin-password" className="block text-[12px] font-semibold mb-2" style={{ color: MUTED }}>Password</label>
              <div className="relative">
                <input
                  id="admin-password" name="password" autoComplete="current-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={inputClass}
                  style={inputStyle}
                  placeholder="Enter your password�"
                  required
                />
                <svg aria-hidden="true" className="absolute right-4 top-3.5 w-5 h-5 pointer-events-none" style={{ color: MUTED }} fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="press w-full inline-flex items-center justify-center gap-2 px-6 min-h-12 rounded-lg text-[14px] font-semibold hover:brightness-110"
              style={{ backgroundColor: BLUE, color: "#ffffff" }}
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Signing in�
                </>
              ) : (
                <>
                  <svg aria-hidden="true" className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
                  </svg>
                  Sign In
                </>
              )}
            </button>
          </form>

          <button type="button"
            onClick={() => navigate("/")}
            className="press w-full mt-4 flex items-center justify-center gap-2 min-h-11 text-[14px] font-semibold"
            style={{ color: MUTED }}
          >
            <svg aria-hidden="true" className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round">
              <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Back to Store
          </button>
        </div>
      </div>
    </div>
  );
}
