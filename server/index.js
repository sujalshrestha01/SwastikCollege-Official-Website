import "dotenv/config";
import express from "express";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import { createServer } from "http";
import { Server } from "socket.io";
import { connectDB } from "./config/db.js";
import cookieParser from "cookie-parser";
import { assertJwtSecret } from "./config/jwt.js";
import { requireCsrfHeader } from "./config/authCookie.js";
import multer from "multer";
import { isProduction, trustProxyHops } from "./config/env.js";
import { loadSession } from "./middleware/auth.js";
import { hideInternalErrorDetails } from "./middleware/hideErrors.js";
import { stripUnsafeBodyKeys } from "./middleware/cleanBody.js";
import { initChatSocket } from "./sockets/chatSocket.js";
import { restrictQaaVerifier } from "./middleware/restrictQaaVerifier.js";
import authRouter from "./routes/auth.js";
import qaaRouter from "./routes/qaa.js";
import researchRouter from "./routes/research.js";
import publicationsRouter from "./routes/publications.js";
import scholarshipsRouter from "./routes/scholarships.js";
import settingsRouter from "./routes/settings.js";
import noticesRouter from "./routes/notices.js";
import downloadsRouter from "./routes/downloads.js";
import blogRouter from "./routes/blog.js";
import coursesRouter from "./routes/courses.js";
import contactRouter from "./routes/contact.js";
import facultyRouter from "./routes/faculty.js";
import eventsRouter from "./routes/events.js";
import testimonialsRouter from "./routes/testimonials.js";
import placementPartnersRouter from "./routes/placementPartners.js";
import galleryRouter from "./routes/gallery.js";
import uploadRouter from "./routes/upload.js";
import skillCoursesRouter from "./routes/skillCourses.js";
import workshopsRouter from "./routes/workshops.js";
import faqRouter from "./routes/faq.js";
import knowledgeRouter from "./routes/knowledge.js";
import chatRouter from "./routes/chat.js";
import adminPushRouter from "./routes/adminPush.js";

// Refuse to boot without a strong JWT secret (there is no insecure fallback).
assertJwtSecret();

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const app = express();
const PORT = process.env.PORT || 5000;

// Behind Render's proxy (or Nginx on a college server) every request
// arrives from the proxy's IP. Trusting exactly that many proxies makes
// req.ip the visitor's real IP — without it, ALL visitors would share one
// rate-limit bucket and a single abuser could lock everyone out.
app.set("trust proxy", trustProxyHops());

// Query values are always plain strings (or arrays of strings) — never
// nested objects like ?category[$ne]=x that MongoDB would treat as operators.
app.set("query parser", "simple");

app.use(helmet());

const allowedOrigins = (process.env.CLIENT_URL || "http://localhost:5173")
  .split(",")
  .map((o) => o.trim());
app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin))
        return callback(null, true);
      const err = new Error("Not allowed by CORS");
      err.status = 403;
      callback(err);
    },
    // Lets the college website send the httpOnly admin session cookie.
    credentials: true,
  }),
);

// Rate limit first, so a flood of requests is rejected before it costs any
// body parsing or database work. Per real visitor IP (see trust proxy above);
// generous because a whole campus Wi-Fi can share one public IP.
app.use(
  "/api",
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 3000,
    standardHeaders: true,
    legacyHeaders: false,
    message: { message: "Too many requests — please try again later." },
  }),
);

app.use(express.json({ limit: "5mb" }));
app.use(cookieParser());

// The session cookie is sent automatically, so every state-changing request
// must also carry a custom header that only the college's own website can
// add (see config/authCookie.js) — blocks cross-site request forgery.
app.use("/api", requireCsrfHeader);

// Drop Mongo operator keys ($set, $unset, ...) and server-managed fields
// (_id, createdAt, ...) from every request body before any route sees it.
app.use(stripUnsafeBodyKeys);

// In production, internal error details (database/library error text) are
// logged on the server but never sent to the browser.
app.use(hideInternalErrorDetails);

// Resolve the session cookie (if any) to the CURRENT admin from the
// database — deleted admins, changed roles and revoked logins take effect
// immediately. Sets req.admin for requireAuth and restrictQaaVerifier.
app.use("/api", loadSession);

// Must run before any route is mounted so a qaaVerifier account is blocked
// from every endpoint except /api/auth and /api/qaa, no matter which
// router would otherwise have handled the request.
app.use(restrictQaaVerifier);

// Serve locally uploaded images (faculty photos, hero images, gallery photos, etc.)
//need to remove once cloudinary is implemented for all images
// app.use(
//   "/uploads",
//   (req, res, next) => {
//     res.set("Cross-Origin-Resource-Policy", "cross-origin");
//     next();
//   },
//   express.static(path.join(__dirname, "uploads")),
// );

app.get("/api/health", (req, res) => {
  // `ip` echoes back the caller's own IP as the server sees it — open this
  // in a browser after deploying: it should match your real public IP. If it
  // shows a proxy address instead, adjust TRUST_PROXY.
  res.json({ status: "ok", service: "swastik-college-api", ip: req.ip });
});

app.use("/api/auth", authRouter);
app.use("/api/settings", settingsRouter);
app.use("/api/notices", noticesRouter);
app.use("/api/downloads", downloadsRouter);
app.use("/api/blogs", blogRouter);
app.use("/api/courses", coursesRouter);
app.use("/api/contact", contactRouter);
app.use("/api/faculty", facultyRouter);
app.use("/api/events", eventsRouter);
app.use("/api/testimonials", testimonialsRouter);
app.use("/api/placement-partners", placementPartnersRouter);
app.use("/api/gallery", galleryRouter);
app.use("/api/upload", uploadRouter);
app.use("/api/skill-courses", skillCoursesRouter);
app.use("/api/workshops", workshopsRouter);
app.use("/api/faqs", faqRouter);
app.use("/api/knowledge", knowledgeRouter);
app.use("/api/chat", chatRouter);
app.use("/api/admin-push", adminPushRouter);
app.use("/api/qaa", qaaRouter);
app.use("/api/research", researchRouter);
app.use("/api/publications", publicationsRouter);
app.use("/api/scholarships", scholarshipsRouter);

// 404 handler for unknown API routes
app.use("/api", (req, res) => {
  res.status(404).json({ message: "Route not found" });
});

// Central error handler (also catches multer errors, e.g. file too large / wrong type)
app.use((err, req, res, next) => {
  // Upload problems (file too large, too many files, wrong type) are the
  // user's to fix — tell them what went wrong.
  if (err instanceof multer.MulterError) {
    return res.status(400).json({ message: err.message });
  }

  const status = err.status || err.statusCode || 500;
  if (status >= 500) {
    // Unexpected server error: full details go to the server log only.
    console.error(`[${req.method} ${req.originalUrl}]`, err.stack);
    return res.status(status).json({
      message: isProduction()
        ? "Something went wrong. Please try again."
        : err.message || "Something went wrong",
    });
  }
  // 4xx (bad JSON, payload too large, CORS, ...): safe, short messages.
  res.status(status).json({ message: err.message || "Bad request" });
});

// Last line of defence: log an unexpected async error instead of letting
// Node shut the whole server (and the website's API) down.
process.on("unhandledRejection", (reason) => {
  console.error("[unhandledRejection]", reason);
});

// Wrap the Express app in a plain http server so Socket.io can share the
// same port — the chat widget and admin dashboard both talk to this one
// server, no separate real-time service to host or pay for.
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin))
        return callback(null, true);
      callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
  },
});
initChatSocket(io, { allowedOrigins });

connectDB().then(() => {
  httpServer.listen(PORT, () => {
    console.log(`Swastik College API running on http://localhost:${PORT}`);
  });
});
