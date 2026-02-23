import React, { useEffect, useRef } from 'react';
import axios from 'axios';


function WelcomePanel() {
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
    <article class="article-section">
      <h1>Speech Recognition</h1>
      <p>Welcome to the documentation for the Speech Recognition project. This project explores the use of Recurrent Neural Networks (RNNs) for converting spoken language into text. Below, you'll find an overview of the project's goals and methodologies.</p>
      <h2>Project Overview</h2>
      <p>The primary objective of this project is to develop a robust speech recognition system using advanced
      RNN architectures such as LSTM and xLSTM. The system is designed to accurately transcribe spoken words into written text, making it useful for various applications including virtual assistants, transcription services, and accessibility tools.</p>               
    </article>
  );
}

export default WelcomePanel;