import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import rateLimit from "express-rate-limit";
import { pickFields } from "../middleware/cleanBody.js";
import {
  submitInquiry,
  listInquiries,
  markInquiryRead,
  deleteInquiry,
} from "../controllers/contactController.js";

const router = Router();

// Public endpoint: only the form's own fields are accepted (a visitor must
// not be able to set isRead, timestamps, etc).
// Public form with no login — cap submissions per visitor so the inbox
// can't be flooded with spam.
const contactLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    message: "Too many messages sent — please try again in an hour.",
  },
});

router.post(
  "/",
  contactLimiter,
  pickFields("name", "email", "phone", "program", "message"),
  submitInquiry,
);
router.get("/", requireAuth, listInquiries);
router.patch("/:id/read", requireAuth, markInquiryRead);
router.delete("/:id", requireAuth, deleteInquiry);

export default router;
