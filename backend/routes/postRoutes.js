const express = require("express");
const router = express.Router();
const {
  getPosts,
  getPost,
  createPost,
  updatePost,
  deletePost,
  toggleLike,
} = require("../controllers/postController");
const { getComments, addComment } = require("../controllers/commentController");
const { protect, optionalAuth } = require("../middleware/auth");
const upload = require("../middleware/upload");

router.get("/", getPosts);
router.get("/:idOrSlug", optionalAuth, getPost);
router.post("/", protect, upload.single("coverImage"), createPost);
router.put("/:id", protect, upload.single("coverImage"), updatePost);
router.delete("/:id", protect, deletePost);
router.put("/:id/like", protect, toggleLike);

// Comments nested under a post
router.get("/:postId/comments", getComments);
router.post("/:postId/comments", protect, addComment);

module.exports = router;
