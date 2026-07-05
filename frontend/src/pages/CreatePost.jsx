import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import RichTextEditor from "../components/RichTextEditor";

const CreatePost = () => {
  const navigate = useNavigate();
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [tags, setTags] = useState("");
  const [coverImage, setCoverImage] = useState(null);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) {
      setError("Title and content are required");
      return;
    }
    setSubmitting(true);
    setError("");
    try {
      const formData = new FormData();
      formData.append("title", title);
      formData.append("content", content);
      formData.append("tags", tags);
      if (coverImage) formData.append("coverImage", coverImage);

      const { data } = await api.post("/posts", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      navigate(`/posts/${data.post.slug}`);
    } catch (err) {
      setError(err.response?.data?.message || "Could not create post");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container">
      <h1>Write a new post</h1>
      <form onSubmit={handleSubmit} className="post-form">
        <label>
          Title
          <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} required />
        </label>

        <label>
          Cover image (optional)
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setCoverImage(e.target.files[0])}
          />
        </label>

        <label>
          Tags (comma separated)
          <input
            type="text"
            value={tags}
            onChange={(e) => setTags(e.target.value)}
            placeholder="react, nodejs, mongodb"
          />
        </label>

        <label>Content</label>
        <RichTextEditor value={content} onChange={setContent} />

        {error && <p className="error-text">{error}</p>}

        <button type="submit" className="btn-primary" disabled={submitting}>
          {submitting ? "Publishing..." : "Publish post"}
        </button>
      </form>
    </div>
  );
};

export default CreatePost;
