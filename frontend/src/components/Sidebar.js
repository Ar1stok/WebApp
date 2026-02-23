import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AuthModule } from '../authentication/authModule';
import SearchModal from '../services/SearchModal';


function Sidebar() {
  const location = useLocation();
  const { user } = AuthModule();
  const [searchOpen, setSearchOpen] = useState(false);

  const isActive = (path) => location.pathname === path;

  const handleOpenSearch = () => {
    setSearchOpen(true);
  };

  return (
    <>
      <aside className="sidebar">
        <div className="sidebar-content">
          <div className="flex-items">
            <Link to="/" className="sidebar-logo">
              <img src="/images/home.png" alt="Speech Logo" width="48" height="48" />
            </Link>
          </div>

          <div className="sidebar-tree">
            <p className="caption">
              <span className="caption-text">Sections</span>
            </p>
            <ul>
              <li>
                <Link 
                  to="/docs/welcome" 
                  className={isActive('/docs/welcome') ? 'active' : ''}
                >
                  Welcome
                </Link>
              </li>
              <li>
                <Link 
                  to="/docs/intro" 
                  className={isActive('/docs/intro') ? 'active' : ''}
                >
                  Introduction
                </Link>
              </li>
              <li>
                <Link 
                  to="/docs/source" 
                  className={isActive('/docs/source') ? 'active' : ''}
                >
                  Sources
                </Link>
              </li>
              <li>
                <Link 
                  to="/docs/posts" 
                  className={isActive('/docs/posts') ? 'active' : ''}
                >
                  Posts
                </Link>
              </li>
              <li>
                <Link 
                  to="/docs/image" 
                  className={isActive('/docs/image') ? 'active' : ''}
                >
                  Image Processing
                </Link>
              </li>
              <li>
                <Link 
                  to="/docs/conclusion" 
                  className={isActive('/docs/conclusion') ? 'active' : ''}
                >
                  Conclusion
                </Link>
              </li>
              {user?.role === 'admin' && (
                <>
                  <li>
                    <Link 
                      to="/docs/timechecker" 
                      className={isActive('/docs/timechecker') ? 'active' : ''}
                    >
                      Time Checker
                    </Link>
                  </li>
                  <li>
                    <Link 
                      to="/docs/api" 
                      className={isActive('/docs/api') ? 'active' : ''}
                    >
                      API
                    </Link>
                  </li>
                </>
              )}
            </ul>
          </div>
          <div className='aside-search'>
            <button className="search-btn" onClick={handleOpenSearch}>
              <span>Search</span>
            </button>
          </div>
        </div>
      </aside>
      
      <SearchModal isOpen={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}

export default Sidebar;