import { useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { Navbar } from "./Navbar";
import { Footer } from "./Footer";
import { useSite } from "../../context/SiteContext";

export const PublicLayout = () => {
  const { pathname } = useLocation();
  const { trackPageView } = useSite();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
    trackPageView(pathname, "pageview");
  }, [pathname, trackPageView]);

  return (
    <div
      className="relative flex min-h-screen flex-col text-slate-100"
      style={{ backgroundColor: "var(--background-color)" }}
    >
      <Navbar />
      <main className="relative z-10 flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
};
