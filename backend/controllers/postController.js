const Post = require("../models/Post");
const Comment = require("../models/Comment");

const slugify = (title) => {
  return (
    title
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, "")
      .replace(/\s+/g, "-") +
    "-" +
    Date.now().toString(36)
  );
};

// GET /api/posts?page=1&limit=10&search=react&tag=nodejs
const getPosts = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const filter = { published: true };
    if (req.query.search) {
      filter.$text = { $search: req.query.search };
    }
    if (req.query.tag) {
      filter.tags = req.query.tag;
    }
    if (req.query.author) {
      filter.author = req.query.author;
    }

    const [posts, total] = await Promise.all([
      Post.find(filter)
        .populate("author", "username avatar")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Post.countDocuments(filter),
    ]);

    res.json({
      posts,
      pagination: {
        total,
        page,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (err) {
    res.status(500).json({ message: "Error fetching posts", error: err.message });
  }
};

// GET /api/posts/:idOrSlug
const getPost = async (req, res) => {
  try {
    const { idOrSlug } = req.params;
    const query = idOrSlug.match(/^[0-9a-fA-F]{24}$/)
      ? { _id: idOrSlug }
      : { slug: idOrSlug };

    const post = await Post.findOne(query).populate("author", "username avatar bio");
    if (!post) return res.status(404).json({ message: "Post not found" });

    res.json({ post });
  } catch (err) {
    res.status(500).json({ message: "Error fetching post", error: err.message });
  }
};

// POST /api/posts
const createPost = async (req, res) => {
  try {
    const { title, content, excerpt, tags, published } = req.body;
    if (!title || !content) {
      return res.status(400).json({ message: "Title and content are required" });
    }

    const post = await Post.create({
      title,
      slug: slugify(title),
      content,
      excerpt: excerpt || content.replace(/<[^>]+>/g, "").slice(0, 200),
      tags: tags ? tags.split(",").map((t) => t.trim()).filter(Boolean) : [],
      coverImage: req.file ? `/uploads/${req.file.filename}` : "",
      author: req.user._id,
      published: published !== "false",
    });

    const populated = await post.populate("author", "username avatar");
    res.status(201).json({ post: populated });
  } catch (err) {
    res.status(500).json({ message: "Error creating post", error: err.message });
  }
};

// PUT /api/posts/:id
const updatePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: "Post not found" });

    if (post.author.toString() !== req.user._id.toString() && req.user.role !== "admin") {
      return res.status(403).json({ message: "Not authorized to edit this post" });
    }

    const { title, content, excerpt, tags, published } = req.body;
    if (title) post.title = title;
    if (content) post.content = content;
    if (excerpt) post.excerpt = excerpt;
    if (tags !== undefined) post.tags = tags.split(",").map((t) => t.trim()).filter(Boolean);
    if (published !== undefined) post.published = published !== "false";
    if (req.file) post.coverImage = `/uploads/${req.file.filename}`;

    await post.save();
    const populated = await post.populate("author", "username avatar");
    res.json({ post: populated });
  } catch (err) {
    res.status(500).json({ message: "Error updating post", error: err.message });
  }
};

// DELETE /api/posts/:id
const deletePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: "Post not found" });

    if (post.author.toString() !== req.user._id.toString() && req.user.role !== "admin") {
      return res.status(403).json({ message: "Not authorized to delete this post" });
    }

    await Comment.deleteMany({ post: post._id });
    await post.deleteOne();

    res.json({ message: "Post deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: "Error deleting post", error: err.message });
  }
};

// PUT /api/posts/:id/like
const toggleLike = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: "Post not found" });

    const userId = req.user._id.toString();
    const alreadyLiked = post.likes.some((id) => id.toString() === userId);

    if (alreadyLiked) {
      post.likes = post.likes.filter((id) => id.toString() !== userId);
    } else {
      post.likes.push(req.user._id);
    }

    await post.save();
    res.json({ likesCount: post.likes.length, liked: !alreadyLiked });
  } catch (err) {
    res.status(500).json({ message: "Error toggling like", error: err.message });
  }
};

module.exports = { getPosts, getPost, createPost, updatePost, deletePost, toggleLike };
