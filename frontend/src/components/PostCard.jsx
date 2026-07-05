import { Link } from "react-router-dom";

const PostCard = ({ post }) => {
  const date = new Date(post.createdAt).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });

  return (
    <article className="post-card">
      {post.coverImage && (
        <Link to={`/posts/${post.slug}`}>
          <img className="post-card-image" src={post.coverImage} alt={post.title} />
        </Link>
      )}
      <div className="post-card-body">
        <div className="post-card-meta">
          <span>{post.author?.username}</span>
          <span>·</span>
          <span>{date}</span>
        </div>
        <h2 className="post-card-title">
          <Link to={`/posts/${post.slug}`}>{post.title}</Link>
        </h2>
        <p className="post-card-excerpt">{post.excerpt}</p>
        <div className="post-card-footer">
          {post.tags?.map((tag) => (
            <span key={tag} className="tag">
              {tag}
            </span>
          ))}
          <span className="likes-count">♥ {post.likes?.length || 0}</span>
        </div>
      </div>
    </article>
  );
};

export default PostCard;
