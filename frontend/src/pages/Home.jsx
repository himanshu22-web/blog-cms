import { useEffect, useState } from "react";
import api from "../api/axios";
import PostCard from "../components/PostCard";

const Home = () => {
  const [posts, setPosts] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1 });
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchPosts = async (page = 1, searchTerm = "") => {
    setLoading(true);
    try {
      const { data } = await api.get("/posts", {
        params: { page, limit: 6, search: searchTerm || undefined },
      });
      setPosts(data.posts);
      setPagination(data.pagination);
      setError("");
    } catch (err) {
      setError("Could not load posts. Is the backend server running?");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts(1, "");
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchPosts(1, search);
  };

  return (
    <div className="container">
      <div className="page-header">
        <h1>Latest Posts</h1>
        <form onSubmit={handleSearch} className="search-form">
          <input
            type="text"
            placeholder="Search posts..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <button type="submit" className="btn-primary-sm">
            Search
          </button>
        </form>
      </div>

      {error && <p className="error-text">{error}</p>}
      {loading ? (
        <p className="muted">Loading posts...</p>
      ) : posts.length === 0 ? (
        <p className="muted">No posts found. Be the first to write one!</p>
      ) : (
        <div className="post-grid">
          {posts.map((post) => (
            <PostCard key={post._id} post={post} />
          ))}
        </div>
      )}

      {pagination.pages > 1 && (
        <div className="pagination">
          {Array.from({ length: pagination.pages }, (_, i) => i + 1).map((p) => (
            <button
              key={p}
              className={p === pagination.page ? "page-btn active" : "page-btn"}
              onClick={() => fetchPosts(p, search)}
            >
              {p}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default Home;
