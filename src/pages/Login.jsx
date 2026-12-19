import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { FileText, LogIn, UserPlus, ArrowLeft } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

/**
 * Minimal Demo Authentication page integrated to support Module 4
 * protected routing, user profile prefill, and multi-user ownership checks.
 */
export default function Login() {
  const { isAuthenticated, loginDemoUser, registerDemoUser } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const destination = location.state?.from || '/dashboard';

  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  if (isAuthenticated) {
    return <Navigate to={destination} replace state={location.state} />;
  }

  const handleSubmit = (event) => {
    event.preventDefault();
    setError('');

    const result =
      mode === 'register'
        ? registerDemoUser({ name, email, password })
        : loginDemoUser({ email, password });

    if (!result.ok) {
      setError(result.error);
      return;
    }

    navigate(destination, { replace: true, state: location.state });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FFF8E7] text-[#1A1A1A]">
      <header className="bg-[#8B0000] border-b-2 border-[#C9A86A] px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5 text-[#FFF8E7]">
          <span className="flex items-center justify-center w-8 h-8 rounded-sm border border-[#C9A86A] bg-[#680000] text-[#C9A86A]">
            <FileText className="w-4 h-4" aria-hidden="true" />
          </span>
          <span className="font-[family-name:var(--font-heading)] text-lg font-bold">
            AI Resume Builder
          </span>
        </Link>

        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm text-[#C9A86A] hover:text-[#FFF8E7] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Home</span>
        </Link>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md bg-[#FFF8E7] border-2 border-[#C9A86A] rounded-sm shadow-lg overflow-hidden">
          <div className="bg-[#E8D5A8] px-6 py-5 border-b border-[#C9A86A]">
            <p className="text-xs uppercase tracking-[0.2em] font-semibold text-[#6B5B45] mb-1">
              Frontend Demo Session
            </p>
            <h1 className="font-[family-name:var(--font-heading)] text-2xl font-bold text-[#1A1A1A]">
              {mode === 'login' ? 'Sign In to Continue' : 'Create Demo Account'}
            </h1>
          </div>

          <div className="p-6">
            <div className="grid grid-cols-2 gap-2 p-1 bg-[#E8D5A8]/60 border border-[#C9A86A] rounded-sm mb-6">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setError('');
                }}
                className={`py-2 text-sm font-medium rounded-sm transition-colors cursor-pointer ${
                  mode === 'login'
                    ? 'bg-[#8B0000] text-[#FFF8E7]'
                    : 'text-[#1A1A1A] hover:bg-[#FFF8E7]/60'
                }`}
              >
                Login
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('register');
                  setError('');
                }}
                className={`py-2 text-sm font-medium rounded-sm transition-colors cursor-pointer ${
                  mode === 'register'
                    ? 'bg-[#8B0000] text-[#FFF8E7]'
                    : 'text-[#1A1A1A] hover:bg-[#FFF8E7]/60'
                }`}
              >
                Register
              </button>
            </div>

            {error && (
              <div
                role="alert"
                className="mb-4 p-3 rounded-sm bg-[#8B0000]/10 border border-[#8B0000] text-sm text-[#8B0000]"
              >
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              {mode === 'register' && (
                <div>
                  <label
                    htmlFor="demo-name"
                    className="block text-sm font-medium text-[#1A1A1A] mb-1.5"
                  >
                    Full Name <span className="text-[#8B0000]">*</span>
                  </label>
                  <input
                    id="demo-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g., Ananya Sharma"
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#C9A86A] rounded-sm text-[#1A1A1A] focus:outline-none focus:border-[#8B0000]"
                  />
                </div>
              )}

              <div>
                <label
                  htmlFor="demo-email"
                  className="block text-sm font-medium text-[#1A1A1A] mb-1.5"
                >
                  Email Address <span className="text-[#8B0000]">*</span>
                </label>
                <input
                  id="demo-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="e.g., ananya@example.com"
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#C9A86A] rounded-sm text-[#1A1A1A] focus:outline-none focus:border-[#8B0000]"
                />
              </div>

              <div>
                <label
                  htmlFor="demo-password"
                  className="block text-sm font-medium text-[#1A1A1A] mb-1.5"
                >
                  Password <span className="text-[#8B0000]">*</span>
                </label>
                <input
                  id="demo-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 4 characters"
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#C9A86A] rounded-sm text-[#1A1A1A] focus:outline-none focus:border-[#8B0000]"
                />
              </div>

              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 bg-[#8B0000] hover:bg-[#680000] text-[#FFF8E7] font-semibold text-sm py-3 rounded-sm border border-[#C9A86A]/70 transition-colors cursor-pointer"
              >
                {mode === 'login' ? (
                  <>
                    <LogIn className="w-4 h-4 text-[#C9A86A]" aria-hidden="true" />
                    <span>Sign In</span>
                  </>
                ) : (
                  <>
                    <UserPlus className="w-4 h-4 text-[#C9A86A]" aria-hidden="true" />
                    <span>Create Demo Account</span>
                  </>
                )}
              </button>
            </form>

            <p className="mt-5 text-xs text-[#6B5B45] leading-relaxed">
              Demo credentials are stored locally in your browser via Local
              Storage for frontend testing only and do not provide server-side
              authentication.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
