import React, { useEffect, useRef } from 'react';
import axios from 'axios';


function IntroPanel() {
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
      <h1>Task description</h1>
      <p>Streaming speech recognition is the process of continuously converting audio streams into text in real time. 
      For the Russian language, this task is complicated by phonetic features, morphology, and a large vocabulary. 
      Recurrent neural networks (RNNs), specifically xLSTM (Extended Long Short-Term Memory), 
      are suitable for this task due to their ability to model temporal dependencies and contextual relationships in audio signals.</p>

      <h2>Project goal</h2>
      <ul>
        <li>Train xLSTM to accept audio streams as input and output text transcripts in real time.</li>
        <li>Train the model on large datasets of annotated Russian speech using modern optimization and regularization methods.</li>
        <li>Achieve a level of recognition quality comparable to Nvidia's Nero solution, measured by CER and WER accuracy metrics.</li>
        <li>Explore architecture options, loss functions, decoders, and attention mechanisms specific to Russian speech.</li>
      </ul>

      <table className="table table-borded">
        <thead>
          <tr>
            <th>Dataset</th>
            <th>Vosk 0.54</th>
            <th>Nemo RNNT Fastconformer</th>
            <th>Whisper V3 Turbo</th>
            <th>GigaAM2 CTC + LM</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Ru Librispeech</td>
            <td>9.4</td>
            <td>11.2</td>
            <td>9.7</td>
            <td>4.4</td>
          </tr>
          <tr>
            <td>CommonVoice 12.0</td>
            <td>6.1</td>
            <td>5.9</td>
            <td>6.2</td>
            <td>2.9</td>
          </tr>
          <tr>
            <td>Golos Crowd</td>
            <td>3.1</td>
            <td>2.7</td>
            <td>14.5</td>
            <td>2.2</td>
          </tr>
          <tr>
            <td>Golos Farfield</td>
            <td>6.2</td>
            <td>7.1</td>
            <td>18.7</td>
            <td>4.1</td>
          </tr>
          <tr>
            <td>Sova устройства</td>
            <td>11.6</td>
            <td>7</td>
            <td>16</td>
            <td>8.3</td>
          </tr>
        </tbody>
      </table>
      <p className="description" role="note">
        <span className="description-text">Table 1. Comparison of CER (%) on various datasets 
          (<a href="https://alphacephei.com/nsh/2025/04/18/russian-models.html">Details</a>)
        </span>
      </p>
    </article>
  );
}

export default IntroPanel;