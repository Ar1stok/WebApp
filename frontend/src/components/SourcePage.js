import React, { useState, useEffect, useMemo } from 'react';
import axios from 'axios';

function SourcePanel() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Axios
  useEffect(() => {
    const fetchPostsWithAxios = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await axios.get('http://localhost:8000/links');
        setPosts(response.data);
      } catch (err) {
        setError(err.response ? err.response.data : err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchPostsWithAxios();
  }, []);

  // Мемоизация отфильтрованных постов
  const displayedPosts = useMemo(() => {
    return posts;
  }, [posts]);

  if (loading) {
    return <div className="loading">Загрузка постов...</div>;
  }

  if (error) {
    return <div className="error">Ошибка: {error}</div>;
  }

  return (
    <article className="article-section">
      <div className="posts-container">
        <h1>Resources</h1>

        <div className="posts-list">
            {displayedPosts.map((post) => (
              <article key={post.id} className="post-card">
                  <h2>{post.title}</h2>
                  <p>{post.description}</p>
                  <div className="post-meta">
                  <span>ID: {post.id}</span>
                  <span>Link: 
                    <a href={post.url}> {post.url}</a>
                  </span>
                  </div>
              </article>
            ))}
        </div>
      </div>
    </article>
  );
}

export default SourcePanel;