import { useLocation } from "react-router-dom";
import { useEffect } from "react";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error(
      "404 Error: User attempted to access non-existent route:",
      location.pathname,
    );
  }, [location.pathname]);

  return (
    <div className="container py-16">
      <div className="text-center max-w-lg mx-auto">
        <h1 className="text-4xl font-bold mb-4">Page not found</h1>
        <p className="text-lg text-muted-foreground mb-6">The page you are looking for doesn't exist. Continue shopping below.</p>
        <a href="/" className="px-4 py-2 rounded-md border hover:bg-primary/5">Back to Home</a>
      </div>
    </div>
  );
};

export default NotFound;
