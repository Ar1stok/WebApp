import React, { useEffect, useRef } from 'react';
import axios from 'axios';


function ConclusionPanel() {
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
    <article className="article-section">
      <h1>Conclusion</h1>
      <p>The Speech Recognition project demonstrates the powerful capabilities of Recurrent Neural Networks in processing and transcribing speech data. Through the implementation of xLSTM architecture, we have developed a system capable of handling streaming Russian speech recognition with competitive accuracy.</p>

      <h2>Key Achievements</h2>
      <ul>
        <li>Successfully implemented xLSTM architecture for streaming speech recognition</li>
        <li>Achieved competitive performance metrics comparable to industry-leading solutions</li>
        <li>Optimized for real-time processing with minimal latency</li>
        <li>Comprehensive evaluation across multiple Russian speech datasets</li>
      </ul>

      <h2>Future Directions</h2>
      <p>Future work will focus on further optimization of the model architecture, exploration of hybrid approaches combining transformers and RNNs, and expansion to support multiple languages and dialects. Additionally, we plan to integrate advanced attention mechanisms and explore domain-specific fine-tuning techniques.</p>
    </article>
  );
}

export default ConclusionPanel;