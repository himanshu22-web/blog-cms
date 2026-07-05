import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../api/axios";
import RichTextEditor from "../components/RichTextEditor";

const EditPost = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [tags, setTags] = useState("");
  const [coverImage, setCoverImage] = useState(null);
  const [existingCover, setExistingCover] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api
      .get(`/posts/${id}`)
      .then(({ data }) => {
        setTitle(data.post.title);
        setContent(data.post.content);
        setTags((data.post.tags || []).join(", "));
        setExistingCover(data.post.coverImage);
      })
      .catch(() => setError("Could not load post"))
      .finally(() => setLoading(false));
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      const formData = new FormData();
      formData.append("title", title);
      formData.append("content", content);
      formData.append("tags", tags);
      if (coverImage) formData.append("coverImage", coverImage);

      const { data } = await api.put(`/posts/${id}`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      navigate(`/posts/${data.post.slug}`);
    } catch (err) {
      setError(err.response?.data?.message || "Could not update post");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="container">Loading...</div>;

  return (
    <div className="container">
      <h1>Edit post</h1>
      <form onSubmit={handleSubmit} className="post-form">
        <label>
          Title
          <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} required />
        </label>

        <label>
          Cover image {existingCover && "(leave empty to keep current image)"}
          {existingCover && <img src={existingCover} alt="cover" className="current-cover" />}
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setCoverImage(e.target.files[0])}
          />
        </label>

        <label>
          Tags (comma separated)
          <input type="text" value={tags} onChange={(e) => setTags(e.target.value)} />
        </label>

        <label>Content</label>
        <RichTextEditor value={content} onChange={setContent} />

        {error && <p className="error-text">{error}</p>}

        <button type="submit" className="btn-primary" disabled={submitting}>
          {submitting ? "Saving..." : "Save changes"}
        </button>
      </form>
    </div>
  );
};

export default EditPost;
