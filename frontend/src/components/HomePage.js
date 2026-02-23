import React from 'react';
import { Link } from 'react-router-dom';
import { AuthModule, AuthProvider } from '../authentication/authModule';

function HomePage() {
  const { user, logout } = AuthModule();

  return (
    <div className="home-page">
      <main className='main main-home'>
        <section className="intro">
          <Link to="/">
            <img src="/images/speech_logo.png" width="200" height="200" alt="Speech Recognition" />
          </Link>
          <p className="neutral">Project at development stage.</p>
          <h1 className="title">Speech Recognition Using RNN Models</h1>
          <div className="menu">
            <Link to="/docs/welcome" className="button">Dive Into</Link>
            {user ? (
              <Link to="/" className="button" onClick={() => { logout(); }}>
                Sign Out
              </Link>
            ) : (
              <Link to="/sign-in" className="button">
                Sign In
              </Link>
            )}
            <p className="neutral">Explore the details of speech recognition model.</p>
          </div>
        </section>
      </main>
      <footer>
        <div className="footer-home">
          <div className="minor">&copy; 2025 Speech Recognition Project</div>
          <div className="links">
            <a href="https://github.com/Ar1stok" className="underline">GitHub</a> |
            <a href="https://t.me/Ar1stock" className="underline">Telegram</a>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default HomePage;