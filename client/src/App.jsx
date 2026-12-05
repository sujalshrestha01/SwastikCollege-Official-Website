import { Routes, Route, useLocation, Navigate } from "react-router";
import { Suspense, useEffect } from "react";
import lazyPage from "./utils/lazyPage";
import { ThemeProvider } from "./context/ThemeContext";
import { SettingsProvider, useSettings } from "./context/SettingsContext";
import { AuthProvider } from "./context/AuthContext";
import NotificationTicker from "./components/NotificationTicker";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import FloatingQuickAction from "./components/FloatingQuickAction";
import Home from "./pages/Home";
import NotFound from "./pages/NotFound";
import { FlyingKites } from "./components/LazyKites";
import ProtectedRoute from "./components/admin/ProtectedRoute";
import { PageGate } from "./components/Visibility";

// Every page except the homepage downloads only when it's opened, so the
// homepage stays light. Admin pages never load for ordinary visitors.
const Programs = lazyPage(() => import("./pages/Programs"));
const CourseDetail = lazyPage(() => import("./pages/CourseDetail"));
const SemesterSyllabus = lazyPage(() => import("./pages/SemesterSyllabus"));
const NoticeBoard = lazyPage(() => import("./pages/NoticeBoard"));
const Downloads = lazyPage(() => import("./pages/Downloads"));
const Contact = lazyPage(() => import("./pages/Contact"));
const Gallery = lazyPage(() => import("./pages/Gallery"));
const About = lazyPage(() => import("./pages/About"));
const Faculty = lazyPage(() => import("./pages/Faculty"));
const Blog = lazyPage(() => import("./pages/Blog"));
const AuthorGuidelines = lazyPage(() => import("./pages/AuthorGuidelines"));
const CallForPaper = lazyPage(() => import("./pages/CallForPaper"));
const Journals = lazyPage(() => import("./pages/Journals"));
const Publications = lazyPage(() => import("./pages/Publications"));
const Scholarships = lazyPage(() => import("./pages/Scholarships"));
const Qaa = lazyPage(() => import("./pages/Qaa"));
const AdminLogin = lazyPage(() => import("./pages/admin/AdminLogin"));
const AcceptInvite = lazyPage(() => import("./pages/admin/AcceptInvite"));
const ForgotPassword = lazyPage(() => import("./pages/admin/ForgotPassword"));
const ResetPassword = lazyPage(() => import("./pages/admin/ResetPassword"));
const AdminLayout = lazyPage(() => import("./components/admin/AdminLayout"));
const AdminBlog = lazyPage(() => import("./pages/admin/AdminBlog"));
const AdminDashboard = lazyPage(() => import("./pages/admin/AdminDashboard"));
const AdminCourses = lazyPage(() => import("./pages/admin/AdminCourses"));
const AdminNotices = lazyPage(() => import("./pages/admin/AdminNotices"));
const AdminDownloads = lazyPage(() => import("./pages/admin/AdminDownloads"));
const AdminFaculty = lazyPage(() => import("./pages/admin/AdminFaculty"));
const AdminEvents = lazyPage(() => import("./pages/admin/AdminEvents"));
const AdminTestimonials = lazyPage(() => import("./pages/admin/AdminTestimonials"));
const AdminPlacementPartners = lazyPage(() => import("./pages/admin/AdminPlacementPartners"));
const AdminGallery = lazyPage(() => import("./pages/admin/AdminGallery"));
const AdminMessages = lazyPage(() => import("./pages/admin/AdminMessages"));
const AdminSettings = lazyPage(() => import("./pages/admin/AdminSettings"));
const AdminUsers = lazyPage(() => import("./pages/admin/AdminUsers"));
const AdminVisibility = lazyPage(() => import("./pages/admin/AdminVisibility"));
const AdminAcademics = lazyPage(() => import("./pages/admin/AdminAcademics"));
const AdminFAQ = lazyPage(() => import("./pages/admin/AdminFAQ"));
const AdminLiveChat = lazyPage(() => import("./pages/admin/AdminLiveChat"));
const AdminKnowledgeBase = lazyPage(() => import("./pages/admin/AdminKnowledgeBase"));
const AdminAuthorGuidelines = lazyPage(() => import("./pages/admin/AdminAuthorGuidelines"));
const AdminCallForPapers = lazyPage(() => import("./pages/admin/AdminCallForPapers"));
const AdminJournals = lazyPage(() => import("./pages/admin/AdminJournals"));
const AdminPublications = lazyPage(() => import("./pages/admin/AdminPublications"));
const AdminScholarships = lazyPage(() => import("./pages/admin/AdminScholarships"));
const AdminQaa = lazyPage(() => import("./pages/admin/AdminQaa"));
const NonCreditCourses = lazyPage(() => import("./pages/NonCreditCourses"));

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

// Shown for a moment while a page's code downloads.
function PageLoading({ fullScreen = false }) {
  return (
    <div
      className={`flex items-center justify-center ${fullScreen ? "min-h-screen" : "min-h-[60vh]"}`}
      role="status"
      aria-label="Loading"
    >
      <span className="h-8 w-8 animate-spin rounded-full border-2 border-navy-200 border-t-marigold-500" />
    </div>
  );
}

function PublicSite() {
  const { settings, isPageEnabled, isSectionVisible } = useSettings();
  const isBlogDisabled =
    settings?.features?.blogDisabled || !isPageEnabled("blog");

  return (
  <div className="relative isolate min-h-screen flex flex-col bg-paper dark:bg-navy-900 transition-colors">
    <FlyingKites />
      {isSectionVisible("global", "notificationTicker") && (
        <NotificationTicker />
      )}
      {isSectionVisible("global", "navbar") && <Navbar />}
      <main className="flex-1">
        <Suspense fallback={<PageLoading />}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route
            path="/programs"
            element={
              <PageGate page="programs">
                <Programs />
              </PageGate>
            }
          />
          <Route
            path="/programs/:slug"
            element={
              <PageGate page="programs">
                <CourseDetail />
              </PageGate>
            }
          />
          <Route
            path="/programs/:slug/semester/:semesterSlug"
            element={
              <PageGate page="programs">
                <SemesterSyllabus />
              </PageGate>
            }
          />
          <Route
            path="/notices"
            element={
              <PageGate page="notices">
                <NoticeBoard />
              </PageGate>
            }
          />
          <Route
            path="/downloads"
            element={
              <PageGate page="downloads">
                <Downloads />
              </PageGate>
            }
          />
          <Route
            path="/about"
            element={
              <PageGate page="about">
                <About />
              </PageGate>
            }
          />
          <Route
            path="/faculty"
            element={
              <PageGate page="faculty">
                <Faculty />
              </PageGate>
            }
          />
          <Route
            path="/contact"
            element={
              <PageGate page="contact">
                <Contact />
              </PageGate>
            }
          />
          <Route
            path="/gallery"
            element={
              <PageGate page="gallery">
                <Gallery />
              </PageGate>
            }
          />
          <Route
            path="/programs/non-credit"
            element={
              <PageGate page="programs">
                <NonCreditCourses />
              </PageGate>
            }
          />
          <Route
            path="/research/author-guidelines"
            element={
              <PageGate page="research">
                <AuthorGuidelines />
              </PageGate>
            }
          />
          <Route
            path="/research/call-for-paper"
            element={
              <PageGate page="research">
                <CallForPaper />
              </PageGate>
            }
          />
          <Route
            path="/research/journals"
            element={
              <PageGate page="research">
                <Journals />
              </PageGate>
            }
          />
          <Route
            path="/publications"
            element={
              <PageGate page="publications">
                <Publications />
              </PageGate>
            }
          />
          <Route
            path="/scholarships"
            element={
              <PageGate page="scholarships">
                <Scholarships />
              </PageGate>
            }
          />
          <Route
            path="/qaa"
            element={
              <PageGate page="qaa">
                <Qaa />
              </PageGate>
            }
          />

          {/* Blog visibility respects both the legacy quick-toggle and the generic
              page visibility engine, so either one hides the page. */}
          <Route
            path="/blog"
            element={isBlogDisabled ? <Navigate to="/404" replace /> : <Blog />}
          />
          <Route
            path="/blog/:slug"
            element={isBlogDisabled ? <Navigate to="/404" replace /> : <Blog />}
          />

          <Route path="*" element={<NotFound />} />
        </Routes>
        </Suspense>
      </main>
      {isSectionVisible("global", "footer") && <Footer />}
      {isSectionVisible("global", "floatingQuickAction") && (
        <FloatingQuickAction />
      )}
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <SettingsProvider>
        <AuthProvider>
          <ScrollToTop />
          <Suspense fallback={<PageLoading fullScreen />}>
          <Routes>
            <Route path="/admin/login" element={<AdminLogin />} />
            <Route path="/admin/accept-invite" element={<AcceptInvite />} />
            <Route path="/admin/forgot-password" element={<ForgotPassword />} />
            <Route path="/admin/reset-password" element={<ResetPassword />} />
            <Route
              path="/admin/*"
              element={
                <ProtectedRoute>
                  <AdminLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<AdminDashboard />} />
              <Route path="blog" element={<AdminBlog />} />
              <Route path="courses" element={<AdminCourses />} />
              <Route path="academics" element={<AdminAcademics />} />
              <Route path="notices" element={<AdminNotices />} />
              <Route path="downloads" element={<AdminDownloads />} />
              <Route path="faculty" element={<AdminFaculty />} />
              <Route path="events" element={<AdminEvents />} />
              <Route path="testimonials" element={<AdminTestimonials />} />
              <Route
                path="placement-partners"
                element={<AdminPlacementPartners />}
              />
              <Route path="gallery" element={<AdminGallery />} />
              <Route path="messages" element={<AdminMessages />} />
              <Route path="faq" element={<AdminFAQ />} />
              <Route path="live-chat" element={<AdminLiveChat />} />
              <Route path="knowledge-base" element={<AdminKnowledgeBase />} />
              <Route
                path="author-guidelines"
                element={<AdminAuthorGuidelines />}
              />
              <Route path="call-for-papers" element={<AdminCallForPapers />} />
              <Route path="journals" element={<AdminJournals />} />
              <Route path="publications" element={<AdminPublications />} />
              <Route path="scholarships" element={<AdminScholarships />} />
              <Route path="qaa" element={<AdminQaa />} />
              <Route path="visibility" element={<AdminVisibility />} />
              <Route path="settings" element={<AdminSettings />} />
              <Route path="users" element={<AdminUsers />} />
            </Route>
            <Route path="/*" element={<PublicSite />} />
          </Routes>
          </Suspense>
        </AuthProvider>
      </SettingsProvider>
    </ThemeProvider>
  );
}
