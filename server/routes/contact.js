import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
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
router.post(
  "/",
  pickFields("name", "email", "phone", "program", "message"),
  submitInquiry,
);
router.get("/", requireAuth, listInquiries);
router.patch("/:id/read", requireAuth, markInquiryRead);
router.delete("/:id", requireAuth, deleteInquiry);

export default router;
