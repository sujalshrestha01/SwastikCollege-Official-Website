import Notice from "../models/Notice.js";
import {
  updateWithFileCleanup,
  deleteWithFileCleanup,
} from "../utils/fileCleanup.js";

const MAX_SEARCH_LENGTH = 100;

function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export async function listNotices(req, res) {
  try {
    // Only plain strings are accepted from the query (never objects/arrays).
    const category =
      typeof req.query.category === "string" ? req.query.category : "";
    const search =
      typeof req.query.search === "string"
        ? req.query.search.trim().slice(0, MAX_SEARCH_LENGTH)
        : "";
    const filter = {};
    if (category && category !== "All") filter.category = category;
    // Escape the text so it's matched literally — a raw user-supplied regex
    // like "(a+)+$" could make the database hang (ReDoS).
    if (search) filter.title = { $regex: escapeRegex(search), $options: "i" };

    const notices = await Notice.find(filter).sort({ date: -1 });
    res.json(notices);
  } catch (err) {
    res
      .status(500)
      .json({ message: "Failed to fetch notices", error: err.message });
  }
}

export async function getNotice(req, res) {
  try {
    const notice = await Notice.findById(req.params.id);
    if (!notice) return res.status(404).json({ message: "Notice not found" });
    res.json(notice);
  } catch (err) {
    res
      .status(500)
      .json({ message: "Failed to fetch notice", error: err.message });
  }
}

export async function createNotice(req, res) {
  try {
    const notice = await Notice.create(req.body);
    res.status(201).json(notice);
  } catch (err) {
    res
      .status(400)
      .json({ message: "Failed to create notice", error: err.message });
  }
}

export async function updateNotice(req, res) {
  try {
    const notice = await updateWithFileCleanup(
      Notice,
      req.params.id,
      req.body,
      ["fileUrl"],
    );
    if (!notice) return res.status(404).json({ message: "Notice not found" });
    res.json(notice);
  } catch (err) {
    res
      .status(400)
      .json({ message: "Failed to update notice", error: err.message });
  }
}

export async function deleteNotice(req, res) {
  try {
    const notice = await deleteWithFileCleanup(Notice, req.params.id, [
      "fileUrl",
    ]);
    if (!notice) return res.status(404).json({ message: "Notice not found" });
    res.json({ message: "Notice deleted" });
  } catch (err) {
    res
      .status(500)
      .json({ message: "Failed to delete notice", error: err.message });
  }
}
