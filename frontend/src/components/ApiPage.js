import React, { useEffect, useRef } from 'react';
import SwaggerUI from 'swagger-ui-react';
import 'swagger-ui-react/swagger-ui.css';
import axios from 'axios';


const ApiPage = () => {
  const timerRef = useRef(null);
  const timeSpentRef = useRef(0);
  const isPageVisibleRef = useRef(true);
  const content = window.location.pathname.replace('/docs', '');

  const sendTimeToServer = async (timeSpent) => {
    if (timeSpent <= 0) return;

    try {
      await axios.post(`http://localhost:8000/admin/track_visit${encodeURIComponent(content)}`, {
        time_spent: timeSpent,
      });
    } catch (error) {
      console.error('Error:', error.message);
    }
  };

  useEffect(() => {
    // Timer
    timerRef.current = setInterval(() => {
      if (isPageVisibleRef.current) {
        timeSpentRef.current += 0.1;
      }
    }, 100);

    // Visibility change
    const handleVisibilityChange = () => {
      if (document.hidden) {
        isPageVisibleRef.current = false;
        sendTimeToServer(timeSpentRef.current);
        timeSpentRef.current = 0;
      } else {
        isPageVisibleRef.current = true;
        timeSpentRef.current = 0;
      }
    };

    // Before unload
    const handleBeforeUnload = () => {
      navigator.sendBeacon(
        `http://localhost:8000/admin/track_visit${encodeURIComponent(content)}`,
        JSON.stringify({ time_spent: timeSpentRef.current })
      );
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      clearInterval(timerRef.current);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('beforeunload', handleBeforeUnload);
      sendTimeToServer(timeSpentRef.current);
    };
  }, []);

  return (
    <div className="article-section-api">
      <h1>API Documentation</h1>
      <SwaggerUI
        url="http://127.0.0.1:8000/openapi.json"
      />
    </div>
  )
};

export default ApiPage;
