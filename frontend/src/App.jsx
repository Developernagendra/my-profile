import { lazy, Suspense } from "react";
import { BrowserRouter, Route, Routes, useLocation } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import { Toaster } from "react-hot-toast";
import { AuthProvider } from "./context/AuthContext";
import { SiteProvider } from "./context/SiteContext";
import { ThemeProvider } from "./context/ThemeContext";
import { ThemeCustomizer } from "./components/common/ThemeCustomizer";
import { PublicLayout } from "./components/layout/PublicLayout";
import { AdminLayout } from "./components/layout/AdminLayout";
import { ProtectedRoute } from "./components/common/ProtectedRoute";
import { Loader } from "./components/common/Loader";

// Lazy-loaded public pages for code splitting
const Home = lazy(() => import("./pages/Home"));
const About = lazy(() => import("./pages/About"));
const Skills = lazy(() => import("./pages/Skills"));
const Experience = lazy(() => import("./pages/Experience"));
const Education = lazy(() => import("./pages/Education"));
const Projects = lazy(() => import("./pages/Projects"));
const ProjectDetail = lazy(() => import("./pages/ProjectDetail"));
const Services = lazy(() => import("./pages/Services"));
const Resume = lazy(() => import("./pages/Resume"));
const Blog = lazy(() => import("./pages/Blog"));
const BlogDetail = lazy(() => import("./pages/BlogDetail"));
const Contact = lazy(() => import("./pages/Contact"));
const NotFound = lazy(() => import("./pages/NotFound"));

// Lazy-loaded admin pages
const AdminLogin = lazy(() => import("./pages/admin/AdminLogin"));
const AdminDashboard = lazy(() => import("./pages/admin/AdminDashboard"));
const AdminProjects = lazy(() => import("./pages/admin/AdminProjects"));
const AdminSkills = lazy(() => import("./pages/admin/AdminSkills"));
const AdminExperienceEducation = lazy(() => import("./pages/admin/AdminExperienceEducation"));
const AdminServices = lazy(() => import("./pages/admin/AdminServices"));
const AdminBlogs = lazy(() => import("./pages/admin/AdminBlogs"));
const AdminMessages = lazy(() => import("./pages/admin/AdminMessages"));
const AdminSettings = lazy(() => import("./pages/admin/AdminSettings"));
const AdminSections = lazy(() => import("./pages/admin/AdminSections"));
const AdminAppearance = lazy(() => import("./pages/admin/AdminAppearance"));
const AdminNavigation = lazy(() => import("./pages/admin/AdminNavigation"));
const AdminMedia = lazy(() => import("./pages/admin/AdminMedia"));
const AdminResume = lazy(() => import("./pages/admin/AdminResume"));

const PageLoader = () => (
  <div className="flex min-h-[60vh] items-center justify-center">
    <Loader text="Loading page..." />
  </div>
);

function AppRoutes() {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <Suspense fallback={<PageLoader />}>
        <Routes location={location} key={location.pathname}>
          {/* Public Portfolio Routes */}
          <Route element={<PublicLayout />}>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/skills" element={<Skills />} />
            <Route path="/experience" element={<Experience />} />
            <Route path="/education" element={<Education />} />
            <Route path="/projects" element={<Projects />} />
            <Route path="/projects/:slug" element={<ProjectDetail />} />
            <Route path="/services" element={<Services />} />
            <Route path="/resume" element={<Resume />} />
            <Route path="/blog" element={<Blog />} />
            <Route path="/blog/:slug" element={<BlogDetail />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="*" element={<NotFound />} />
          </Route>

          {/* Admin Auth */}
          <Route path="/admin/login" element={<AdminLogin />} />

          {/* Protected Admin Dashboard Routes */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute>
                <AdminLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<AdminDashboard />} />
            <Route path="dashboard" element={<AdminDashboard />} />
            <Route path="projects" element={<AdminProjects />} />
            <Route path="skills" element={<AdminSkills />} />
            <Route path="experience" element={<AdminExperienceEducation />} />
            <Route path="services" element={<AdminServices />} />
            <Route path="blogs" element={<AdminBlogs />} />
            <Route path="messages" element={<AdminMessages />} />
            <Route path="sections" element={<AdminSections />} />
            <Route path="appearance" element={<AdminAppearance />} />
            <Route path="navigation" element={<AdminNavigation />} />
            <Route path="media" element={<AdminMedia />} />
            <Route path="resume" element={<AdminResume />} />
            <Route path="settings" element={<AdminSettings />} />
          </Route>
        </Routes>
      </Suspense>
    </AnimatePresence>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <SiteProvider>
          <ThemeProvider>
            <AppRoutes />
            <ThemeCustomizer />
            <Toaster
              position="bottom-left"
              toastOptions={{
                style: {
                  background: "#11111c",
                  color: "#f1f5f9",
                  border: "1px solid rgba(255,255,255,0.12)",
                  fontSize: "13px",
                },
              }}
            />
          </ThemeProvider>
        </SiteProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
