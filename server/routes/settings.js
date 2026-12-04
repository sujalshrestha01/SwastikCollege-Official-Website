import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { omitFields } from "../middleware/cleanBody.js";
import {
  getSettings,
  updateSettings,
  getVisibilitySchema,
  updateVisibility,
} from "../controllers/settingsController.js";

const router = Router();

router.get("/", getSettings);
router.get("/visibility-schema", requireAuth, getVisibilitySchema);
router.put("/visibility", requireAuth, updateVisibility);
// `key` identifies the singleton settings document — never client-editable.
router.put("/", requireAuth, omitFields("key"), updateSettings);

export default router;
