import React from 'react';

function MainPanel( {content} ) {
  return (
    <main className="main main-docs">
      <div className="main-content">
        {content}
      </div>
      <footer className="footer-docs">
        <div className="footer-docs-container">
          <div>&copy; 2025 Speech Recognition Project</div>
          <div className="footer-docs-links">
            <a href="https://github.com/Ar1stok" target="_blank" rel="noopener noreferrer">GitHub</a>
            <span>|</span>
            <a href="https://t.me/Ar1stock" target="_blank" rel="noopener noreferrer">Telegram</a>
          </div>
        </div>
      </footer>
    </main>
  );
}

export default MainPanel;