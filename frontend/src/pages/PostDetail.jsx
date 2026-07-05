import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import CommentSection from "../components/CommentSection";

const PostDetail = () => {
  const { idOrSlug } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [post, setPost] = useState(null);
  const [liked, setLiked] = useState(false);
  const [likesCount, setLikesCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get(`/posts/${idOrSlug}`)
      .then(({ data }) => {
        setPost(data.post);
        setLikesCount(data.post.likes?.length || 0);
        if (user) setLiked(data.post.likes?.includes(user._id));
      })
      .catch(() => setError("Post not found"))
      .finally(() => setLoading(false));
  }, [idOrSlug, user]);

  const handleLike = async () => {
    if (!user) return navigate("/login");
    try {
      const { data } = await api.put(`/posts/${post._id}/like`);
      setLiked(data.liked);
      setLikesCount(data.likesCount);
    } catch (err) {
      setError("Could not update like");
    }
  };

  const handleDelete = async () => {
    if (!window.confirm("Delete this post? This cannot be undone.")) return;
    try {
      await api.delete(`/posts/${post._id}`);
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.message || "Could not delete post");
    }
  };

  if (loading) return <div className="container">Loading...</div>;
  if (error && !post) return <div className="container error-text">{error}</div>;

  const isOwner = user && (user._id === post.author?._id || user.role === "admin");

  return (
    <div className="container post-detail">
      {post.coverImage && (
        <img src={post.coverImage} alt={post.title} className="post-detail-cover" />
      )}
      <h1>{post.title}</h1>
      <div className="post-card-meta">
        <span>By {post.author?.username}</span>
        <span>·</span>
        <span>{new Date(post.createdAt).toLocaleDateString()}</span>
      </div>

      <div className="post-detail-actions">
        <button className={liked ? "btn-like liked" : "btn-like"} onClick={handleLike}>
          ♥ {likesCount}
        </button>
        {isOwner && (
          <>
            <Link to={`/posts/${post._id}/edit`} className="btn-secondary-sm">
              Edit
            </Link>
            <button className="btn-danger-sm" onClick={handleDelete}>
              Delete
            </button>
          </>
        )}
      </div>

      <div className="post-detail-content" dangerouslySetInnerHTML={{ __html: post.content }} />

      <div className="post-card-footer">
        {post.tags?.map((tag) => (
          <span key={tag} className="tag">
            {tag}
          </span>
        ))}
      </div>

      <CommentSection postId={post._id} />
    </div>
  );
};

export default PostDetail;
