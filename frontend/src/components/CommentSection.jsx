import { useEffect, useState } from "react";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

const CommentSection = ({ postId }) => {
  const { user } = useAuth();
  const [comments, setComments] = useState([]);
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get(`/posts/${postId}/comments`)
      .then(({ data }) => setComments(data.comments))
      .catch(() => setError("Could not load comments"))
      .finally(() => setLoading(false));
  }, [postId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!content.trim()) return;
    try {
      const { data } = await api.post(`/posts/${postId}/comments`, { content });
      setComments([data.comment, ...comments]);
      setContent("");
    } catch (err) {
      setError(err.response?.data?.message || "Could not post comment");
    }
  };

  const handleDelete = async (commentId) => {
    try {
      await api.delete(`/comments/${commentId}`);
      setComments(comments.filter((c) => c._id !== commentId));
    } catch (err) {
      setError(err.response?.data?.message || "Could not delete comment");
    }
  };

  return (
    <section className="comments-section">
      <h3>Comments ({comments.length})</h3>

      {user ? (
        <form onSubmit={handleSubmit} className="comment-form">
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Add a comment..."
            rows={3}
          />
          <button type="submit" className="btn-primary-sm">
            Post comment
          </button>
        </form>
      ) : (
        <p className="muted">Log in to leave a comment.</p>
      )}

      {error && <p className="error-text">{error}</p>}
      {loading ? (
        <p className="muted">Loading comments...</p>
      ) : (
        <ul className="comment-list">
          {comments.map((c) => (
            <li key={c._id} className="comment-item">
              <div className="comment-header">
                <strong>{c.author?.username}</strong>
                <span className="muted">
                  {new Date(c.createdAt).toLocaleDateString()}
                </span>
                {user && (user._id === c.author?._id || user.role === "admin") && (
                  <button className="btn-link danger" onClick={() => handleDelete(c._id)}>
                    Delete
                  </button>
                )}
              </div>
              <p>{c.content}</p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};

export default CommentSection;
