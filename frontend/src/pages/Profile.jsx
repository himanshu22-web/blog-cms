import { useEffect, useState } from "react";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import PostCard from "../components/PostCard";

const Profile = () => {
  const { user } = useAuth();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    api
      .get("/posts", { params: { author: user._id, limit: 50 } })
      .then(({ data }) => setPosts(data.posts))
      .finally(() => setLoading(false));
  }, [user]);

  return (
    <div className="container">
      <div className="profile-header">
        <h1>{user.username}</h1>
        <p className="muted">{user.email}</p>
        {user.bio && <p>{user.bio}</p>}
      </div>

      <h2>Your posts</h2>
      {loading ? (
        <p className="muted">Loading...</p>
      ) : posts.length === 0 ? (
        <p className="muted">You haven't written any posts yet.</p>
      ) : (
        <div className="post-grid">
          {posts.map((post) => (
            <PostCard key={post._id} post={post} />
          ))}
        </div>
      )}
    </div>
  );
};

export default Profile;
