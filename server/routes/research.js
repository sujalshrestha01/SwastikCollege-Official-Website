import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { omitFields, sanitizeHtmlFields } from "../middleware/cleanBody.js";
import {
  getAuthorGuidelines,
  updateAuthorGuidelines,
  listCallForPapers,
  getCallForPaper,
  createCallForPaper,
  updateCallForPaper,
  deleteCallForPaper,
  listJournals,
  getJournal,
  createJournal,
  updateJournal,
  deleteJournal,
} from "../controllers/researchController.js";

const router = Router();

// Author Guidelines — singleton
router.get("/author-guidelines", getAuthorGuidelines);
router.put(
  "/author-guidelines",
  requireAuth,
  omitFields("key"),
  sanitizeHtmlFields("content"),
  updateAuthorGuidelines,
);

// Call for Paper — list
router.get("/call-for-papers", listCallForPapers);
router.get("/call-for-papers/:id", getCallForPaper);
router.post(
  "/call-for-papers",
  requireAuth,
  sanitizeHtmlFields("description"),
  createCallForPaper,
);
router.put(
  "/call-for-papers/:id",
  requireAuth,
  sanitizeHtmlFields("description"),
  updateCallForPaper,
);
router.delete("/call-for-papers/:id", requireAuth, deleteCallForPaper);

// Journals — list
router.get("/journals", listJournals);
router.get("/journals/:id", getJournal);
router.post("/journals", requireAuth, createJournal);
router.put("/journals/:id", requireAuth, updateJournal);
router.delete("/journals/:id", requireAuth, deleteJournal);

export default router;
