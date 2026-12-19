import { useLocation, Link } from "react-router-dom";
import { useEffect } from "react";
import { Home } from "lucide-react";
import PageMeta from "../components/PageMeta";
import BrandLogo from "../components/BrandLogo";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
  }, [location.pathname]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background">
      <PageMeta
        title="404 — Page Not Found | Munawar Abdullahi Hussein"
        description="The page you are looking for does not exist on Munawar Abdullahi Hussein's portfolio."
        noIndex
      />
      <div className="text-center space-y-6 px-4">
        <div className="flex justify-center">
          <BrandLogo size="md" />
        </div>
        <h1 className="text-6xl lg:text-8xl font-extrabold text-primary-bright">
          404
        </h1>
        <p className="text-xl lg:text-2xl text-muted-foreground">Oops! Page not found</p>
        <p className="text-muted-foreground max-w-md mx-auto">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <Link
          to="/"
          className="inline-flex items-center gap-2 btn-hero"
        >
          <Home size={20} aria-hidden="true" />
          Return to Home
        </Link>
      </div>
    </div>
  );
};

export default NotFound;
