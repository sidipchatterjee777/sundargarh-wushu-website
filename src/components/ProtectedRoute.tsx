import React, { useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { Link, useRouter } from "../router";
import { Icon } from "./Icons";

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredPermission?: string;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  requiredPermission,
}) => {
  const { user, isLoading, hasPermission } = useAuth();
  const { navigate } = useRouter();

  useEffect(() => {
    if (!isLoading && !user) {
      navigate("/login");
    }
  }, [isLoading, user, navigate]);

  if (isLoading) {
    return (
      <section className="pt-40 pb-24 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-lg sdwa-card p-8 text-center space-y-3">
          <div className="icon-box-md mx-auto">
            <Icon name="shield" size={24} />
          </div>
          <h1 className="text-xl font-extrabold">Verifying Session</h1>
          <p className="text-sm text-[var(--muted)]">
            Checking your SDWA authentication cookie with the server...
          </p>
        </div>
      </section>
    );
  }

  if (!user) {
    return null;
  }

  if (requiredPermission && !hasPermission(requiredPermission)) {
    return (
      <section className="pt-40 pb-24 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-lg sdwa-card p-8 text-center space-y-4">
          <div className="icon-box-md mx-auto">
            <Icon name="shield" size={24} />
          </div>
          <h1 className="text-2xl font-extrabold">Access Restricted</h1>
          <p className="text-sm text-[var(--muted)] leading-relaxed">
            Your assigned role (<strong className="text-[var(--text-main)]">{user.role.name}</strong>
            ) does not include the <code>{requiredPermission}</code> permission required for this
            view.
          </p>
          <div className="pt-2 flex flex-wrap justify-center gap-3">
            <Link to="/admin" className="btn-primary">
              <span>Return to Admin Portal</span>
              <Icon name="arrow" size={16} />
            </Link>
            <Link to="/" className="btn-ghost">
              <span>Public Home</span>
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return <>{children}</>;
};

export default ProtectedRoute;
