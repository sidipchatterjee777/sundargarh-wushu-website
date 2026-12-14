import React, { useEffect, useState } from "react";
import emblem from "../assets/sdwa/emblem.png";
import { Icon } from "../components/Icons";
import { useAuth } from "../context/AuthContext";
import { ApiError } from "../services/authService";
import { Link, useRouter } from "../router";

export const LoginPage: React.FC = () => {
  const { user, isLoading, login } = useAuth();
  const { navigate } = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!isLoading && user) {
      navigate("/admin");
    }
  }, [isLoading, user, navigate]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) return;

    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail || !password) {
      setErrorMessage("Please enter both your email address and password.");
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      await login(normalizedEmail, password);
      setPassword("");
      navigate("/admin");
    } catch (err) {
      if (err instanceof ApiError) {
        setErrorMessage(err.message);
      } else {
        setErrorMessage("Unable to sign in right now. Please try again.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="pt-36 pb-20 md:pt-44 md:pb-24 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-md">
        <div className="sdwa-card relative overflow-hidden p-6 sm:p-8 space-y-6">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-6 top-0 h-[2px] rounded-full"
            style={{
              background:
                "linear-gradient(90deg, transparent, #9d183f 20%, #ffbf2f 50%, #9d183f 80%, transparent)",
            }}
          />

          <div className="text-center space-y-3">
            <div className="mx-auto w-14 h-14 rounded-full border-2 border-[#9a2444] bg-[#f0e6d5] overflow-hidden shadow-[0_0_0_4px_rgba(255,191,47,0.28)]">
              <img src={emblem} alt="SDWA Emblem" className="w-full h-full object-cover" />
            </div>
            <div className="section-kicker justify-center">
              <span>SDWA ERP · Protected Access</span>
            </div>
            <h1 className="display-heading text-2xl sm:text-3xl">
              Staff &amp; Admin <em>Sign-In</em>
            </h1>
            <p className="text-xs sm:text-sm text-[var(--muted)] leading-relaxed">
              Sign in with your authorized SDWA office-bearer or coordinator account.
            </p>
          </div>

          {errorMessage && (
            <div
              role="alert"
              className="rounded-xl border border-[#9d183f]/60 bg-[#9d183f]/15 px-4 py-3 text-xs sm:text-sm font-semibold text-[#fecdd3] flex items-start gap-2.5"
            >
              <Icon name="info" size={16} className="shrink-0 mt-0.5 text-[#fda4af]" />
              <span>{errorMessage}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div className="space-y-1.5">
              <label
                htmlFor="sdwa-login-email"
                className="block text-xs font-extrabold uppercase tracking-wider text-[var(--gold-text)]"
              >
                Email Address
              </label>
              <input
                id="sdwa-login-email"
                type="email"
                name="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@sundargarhwushu.org"
                className="sdwa-input"
                disabled={isSubmitting}
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="sdwa-login-password"
                  className="block text-xs font-extrabold uppercase tracking-wider text-[var(--gold-text)]"
                >
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="text-[11px] font-bold text-[var(--muted)] hover:text-[var(--gold-text)] cursor-pointer"
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
              <input
                id="sdwa-login-password"
                type={showPassword ? "text" : "password"}
                name="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="sdwa-input"
                disabled={isSubmitting}
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting || isLoading}
              className="btn-primary w-full disabled:opacity-60 disabled:cursor-not-allowed"
            >
              <span>{isSubmitting ? "Signing In..." : "Sign In to Admin Portal"}</span>
              <Icon name="arrow" size={16} />
            </button>
          </form>

          <div className="pt-4 border-t border-[var(--line)] space-y-3 text-center">
            <p className="text-[11px] text-[var(--muted)] leading-relaxed">
              Protected by HttpOnly session cookies and RBAC authorization. Public self-registration
              is disabled.
            </p>
            <Link to="/" className="btn-mini">
              <Icon name="chevronLeft" size={14} />
              <span>Back to Public Website</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};

export default LoginPage;
