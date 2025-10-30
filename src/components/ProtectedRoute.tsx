import { useAuth } from "@/hooks/use-auth";
import { useNavigate } from "react-router-dom";
import { useEffect } from "react";
import { Skeleton } from "@/components/ui/skeleton";

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRole?: "MAINTAINER" | "PASSENGER";
}

const ProtectedRoute = ({
  children,
  requiredRole = "MAINTAINER",
}: ProtectedRouteProps) => {
  const { isAuthenticated, isAdmin, isLoading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isLoading) {
      if (!isAuthenticated) {
        navigate("/auth");
        return;
      }

      if (requiredRole === "MAINTAINER" && !isAdmin) {
        navigate("/");
        return;
      }
    }
  }, [isLoading, isAuthenticated, isAdmin, navigate, requiredRole]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background p-8">
        <Skeleton className="h-12 w-full mb-4" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  if (requiredRole === "MAINTAINER" && !isAdmin) {
    return null;
  }

  return <>{children}</>;
};

export default ProtectedRoute;
