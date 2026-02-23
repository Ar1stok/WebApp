import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useParams } from 'react-router-dom';
import { AuthProvider, AuthModule } from './authentication/authModule.js';
import Sidebar from './components/Sidebar';
import MainPanel from './components/MainPanel.js';
import WelcomePanel from './components/WelcomePanel.js';
import IntroPanel from './components/IntroPanel.js';
import PostsPanel from './components/PostsPanel.js';
import ConclusionPanel from './components/ConclusionPanel.js';
import ProcessImage from './components/ProcessImage.js';
import TimeChecker from './components/TimeChecker.js';
import ApiPage from './components/ApiPage.js';
import HomePage from './components/HomePage.js';
import Login from './components/SignInPage.js';
import Register from './components/SignUpPage.js';
import SourcePanel from './components/SourcePage.js';
import SearchModal from './services/SearchModal.js';
import './main_style.css';


function PrivateRoute({ children }) {
  const { user } = AuthModule();
  const location = window.location.pathname;

  if (!user) {
    return <Navigate to="/sign-in" replace />;
  }
  
  const adminRoutes = ['/docs/timechecker', '/docs/api'];
  if (adminRoutes.includes(location) && user.role !== 'admin') {
    return <Navigate to="/" replace />;
  }

  return children;
}

function DocsLayout() {
  const { article } = useParams();

  const getArticleComponent = (articleKey) => {
    const articles = {
      welcome: <WelcomePanel />, 
      intro: <IntroPanel />,
      source: <SourcePanel />, 
      posts: <PostsPanel />, 
      image: <ProcessImage />, 
      conclusion: <ConclusionPanel />, 
      timechecker: <TimeChecker />, 
      api: <ApiPage />, 
    };
    return articles[articleKey] || <WelcomePanel />;
  };

  return (
    <div className="docs-layout">
      <Sidebar />
      <MainPanel content={getArticleComponent(article)} />
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route
            path="/docs/:article"
            element={
              <PrivateRoute>
                <DocsLayout />
              </PrivateRoute>
            }
          />
          <Route path="/sign-in" element={<Login />} />
          <Route path="/sign-up" element={<Register />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;