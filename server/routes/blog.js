import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { sanitizeHtmlFields } from "../middleware/cleanBody.js";
import {
  listBlogs,
  getBlog,
  createBlog,
  updateBlog,
  deleteBlog,
} from "../controllers/blogController.js";

const router = Router();

// Blog content is rich-text HTML rendered on the public site — sanitize it.
const sanitizeContent = sanitizeHtmlFields("content");

router.get("/", listBlogs);
router.get("/:identifier", getBlog);
router.post("/", requireAuth, sanitizeContent, createBlog);
router.put("/:id", requireAuth, sanitizeContent, updateBlog);
router.delete("/:id", requireAuth, deleteBlog);

export default router;
