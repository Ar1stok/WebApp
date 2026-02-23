import React, { useState, useEffect, useMemo } from 'react';
import axios from 'axios';

function TimeChecker() {
  const [pages, setPages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const axiosPages = async () => {
      setLoading(true);
      setError(null);

      try {
        const response = await axios.get('http://localhost:8000/admin/kpis');
        setPages(response.data);
      }
      catch (err) {
        const errorMessage = err.response?.data?.detail 
          || err.response?.data?.message 
          || err.message 
          || 'Unknown error occurred';
        setError(errorMessage);

      }
      finally {
        setLoading(false);
      }
    }
    axiosPages();
  }, []);

  const renderedPages = useMemo(() => {
    return pages;
  }, [pages]);

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;

  return (
    <article className="article-section">
      <div className="posts-container">
        <h1>Page Time Statistics</h1>
        
        <div className="posts-list">
          {renderedPages.map((page) => (
            <article key={page.page_id} className="post-card">
              <h2>Page ID: {page.page_id}</h2>
              <p>Total Visits: {page.views}</p>
              <p>Total Time Spent: {page.total_time_formatted}</p>
              <p>Average Time per Visit: {page.average_time_per_visit} seconds</p>
            </article>
          ))}
        </div>
      </div>
    </article>
  );
}

export default TimeChecker;