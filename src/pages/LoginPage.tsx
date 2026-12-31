import React, { useEffect, useState } from "react";
import emblem from "../assets/sdwa/emblem.png";
import { FormFieldError } from "../components/FormFieldError";
import { Icon } from "../components/Icons";
import { useAuth } from "../context/AuthContext";
import { ApiError } from "../services/authService";
import { Link, useRouter } from "../router";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const LoginPage: React.FC = () => {
  const { user, isLoading, login } = useAuth();
  const { navigate } = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [systemError, setSystemError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({});

  useEffect(() => {
    if (!isLoading && user) {
      navigate("/admin");
    }
  }, [isLoading, user, navigate]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) return;

    const normalizedEmail = email.trim().toLowerCase();
    const nextErrors: { email?: string; password?: string } = {};

    if (!normalizedEmail) {
      nextErrors.email = "Email address is required.";
    } else if (!EMAIL_PATTERN.test(normalizedEmail)) {
      nextErrors.email = "Enter a valid email address.";
    }

    if (!password) {
      nextErrors.password = "Password is required.";
    }

    setSystemError(null);
    setFieldErrors(nextErrors);
    if (nextErrors.email || nextErrors.password) {
      return;
    }

    setIsSubmitting(true);

    try {
      await login(normalizedEmail, password);
      setPassword("");
      setFieldErrors({});
      navigate("/admin");
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.fieldErrors && (err.fieldErrors.email || err.fieldErrors.password)) {
          setFieldErrors({
            email: err.fieldErrors.email,
            password: err.fieldErrors.password,
          });
        } else if (err.status === 401) {
          // Keep invalid credential feedback under Password without enumerating email existence
          setFieldErrors({
            password: "Invalid credentials. Please verify your email and password.",
          });
        } else {
          setSystemError(err.message);
        }
      } else {
        setSystemError("Unable to sign in right now. Please try again.");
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
            className="pointer-events-none absolute inset-x-6 top-0 h-[2px] rounded-full sdwa-accent-rule"
          />

          <div className="text-center space-y-3">
            <div className="mx-auto w-14 h-14 rounded-full border-2 border-[var(--red-ring)] bg-[var(--surface-emblem-well)] overflow-hidden shadow-[0_0_0_4px_rgba(255,191,47,0.28)]">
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
                onChange={(e) => {
                  const nextVal = e.target.value;
                  setEmail(nextVal);
                  setSystemError(null);
                  setFieldErrors((prev) => (prev.email ? { ...prev, email: undefined } : prev));
                }}
                placeholder="admin@sundargarhwushu.org"
                aria-invalid={Boolean(fieldErrors.email)}
                aria-describedby={fieldErrors.email ? "sdwa-login-email-error" : undefined}
                className={`sdwa-input ${fieldErrors.email ? "sdwa-input-error" : ""}`}
                disabled={isSubmitting}
              />
              <FormFieldError id="sdwa-login-email-error" message={fieldErrors.email} />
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
                onChange={(e) => {
                  const nextVal = e.target.value;
                  setPassword(nextVal);
                  setSystemError(null);
                  setFieldErrors((prev) =>
                    prev.password ? { ...prev, password: undefined } : prev,
                  );
                }}
                placeholder="Enter your password"
                aria-invalid={Boolean(fieldErrors.password)}
                aria-describedby={fieldErrors.password ? "sdwa-login-password-error" : undefined}
                className={`sdwa-input ${fieldErrors.password ? "sdwa-input-error" : ""}`}
                disabled={isSubmitting}
              />
              <FormFieldError id="sdwa-login-password-error" message={fieldErrors.password} />
            </div>

            <button
              type="submit"
              disabled={isSubmitting || isLoading}
              className="btn-primary w-full disabled:opacity-60 disabled:cursor-not-allowed"
            >
              <span>{isSubmitting ? "Signing In..." : "Sign In to Admin Portal"}</span>
              <Icon name="arrow" size={16} />
            </button>

            {systemError && (
              <div
                role="alert"
                className="sdwa-alert-error rounded-xl border px-4 py-3 text-xs sm:text-sm font-semibold flex items-start gap-2.5"
              >
                <Icon name="info" size={16} className="shrink-0 mt-0.5 sdwa-alert-error-icon" />
                <span>{systemError}</span>
              </div>
            )}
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
