import React, { useState, useEffect, useMemo } from 'react';
import axios from 'axios';

function PostsPanel() {
  const [posts, setPosts] = useState([]);
  const [postCount, setPostCount] = useState(10);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [useFetch, setUseFetch] = useState(false);

  // Fetch API
  useEffect(() => {
    if (!useFetch) return;

    const fetchPosts = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await fetch('http://localhost:8000/posts');
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.json();
        setPosts(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchPosts();
  }, [useFetch]);

  // Axios
  useEffect(() => {
    if (useFetch) return;

    const fetchPostsWithAxios = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await axios.get('http://localhost:8000/posts');
        setPosts(response.data);
      } catch (err) {
        setError(err.response ? err.response.data : err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchPostsWithAxios();
  }, [useFetch]);

  // Мемоизация отфильтрованных постов
  const displayedPosts = useMemo(() => {
    return posts.slice(0, postCount);
  }, [posts, postCount]);

  const handleSliderChange = (e) => {
    setPostCount(Number(e.target.value));
  };

  const toggleMethod = () => {
    setUseFetch(!useFetch);
  };

  if (loading) {
    return <div className="loading">Загрузка постов...</div>;
  }

  if (error) {
    return <div className="error">Ошибка: {error}</div>;
  }

  return (
    <article className="article-section">
      <div className="posts-container">
        <h1>Посты</h1>
        
        <div className="controls">
            <div className="slider-container">
              <label htmlFor="postSlider">
                  Количество постов: {postCount}
              </label>
              <input
                  id="postSlider"
                  type="range"
                  min="1"
                  max="100"
                  value={postCount}
                  onChange={handleSliderChange}
                  className="slider"
              />
            </div>

            <div className="method-toggle">
              <button onClick={toggleMethod} className="toggle-btn">
                  {useFetch ? 'Fetch API' : 'Axios'}
              </button>
            </div>
        </div>

        <div className="posts-list">
            {displayedPosts.map((post) => (
              <article key={post.id} className="post-card">
                  <h2>{post.title}</h2>
                  <p>{post.body}</p>
                  <div className="post-meta">
                  <span>ID: {post.id}</span>
                  <span>User ID: {post.userId}</span>
                  </div>
              </article>
            ))}
        </div>

        <div className="posts-summary">
            Отображено {displayedPosts.length} из {posts.length} постов
        </div>
      </div>
    </article>
  );
}

export default PostsPanel;