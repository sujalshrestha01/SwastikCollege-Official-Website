import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { omitFields } from "../middleware/cleanBody.js";
import {
  listQaaDocuments,
  getQaaDocument,
  createQaaDocument,
  updateQaaDocument,
  deleteQaaDocument,
  verifyQaaDocument,
} from "../controllers/qaaController.js";

const router = Router();

router.get("/", requireAuth, listQaaDocuments);
router.get("/:id", requireAuth, getQaaDocument);
// Verification state can only change through PATCH /:id/verify, never by
// creating or editing a document with status: "verified" already set.
const omitVerification = omitFields("status", "verifiedBy", "verifiedAt");
router.post("/", requireAuth, omitVerification, createQaaDocument);
router.put("/:id", requireAuth, omitVerification, updateQaaDocument);
router.patch("/:id/verify", requireAuth, verifyQaaDocument);
router.delete("/:id", requireAuth, deleteQaaDocument);

export default router;
