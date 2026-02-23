import React, { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';

const PAGES_INDEX = [
    { 
        key: 'welcome', 
        route: '/docs/welcome', 
        title: 'Welcome', 
        desc: 'Overview in Speech Recognition project',
        metadata: 'overview documentation speech recognition rnn документация речь распознавание' 
    },
    { 
        key: 'intro', 
        route: '/docs/intro', 
        title: 'Introduction', 
        desc: 'Description and goal for project',
        metadata: 'intro goal table task description введение основы контроль' 
    },
    { 
        key: 'source', 
        route: '/docs/source', 
        title: 'Source', 
        desc: 'Links for more information',
        metadata: 'sources links resources repo источники ссылки репозитории' 
    },
    { 
        key: 'posts', 
        route: '/docs/posts', 
        title: 'Posts', 
        desc: 'Example of using Fetch and Axios',
        metadata: 'posts example axios fetch посты примеры работа api' 
    },
    { 
        key: 'image', 
        route: '/docs/image', 
        title: 'Image Processing', 
        desc: 'Invert your image',
        metadata: 'image process invert обработка изображения' 
    },
    { 
        key: 'conclusion', 
        route: '/docs/conclusion', 
        title: 'Conclusion',
        desc: 'Achievements and plans for the future',
        metadata: 'conclusion end achievements future заключение итоги будущее' 
    },
    { 
        key: 'time', 
        route: '/docs/time', 
        title: 'Time Checker',
        desc: 'Visit statistics',
        metadata: 'time watch checker время проверка данные' 
    },
    { 
        key: 'api', 
        route: '/docs/api', 
        title: 'API',
        desc: 'swagger API',
        metadata: 'swagger openapi эндпоинты' 
    },
];

function SearchModal({ isOpen, onClose }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const navigate = useNavigate();

  const handleSearch = useCallback((value) => {
    setQuery(value);
    
    if (!value.trim()) {
      setResults([]);
      return;
    }

    const q = value.trim().toLowerCase();
    const filtered = PAGES_INDEX.filter((p) =>
      (p.title + ' ' + p.desc + ' ' + p.metadata).toLowerCase().includes(q)
    ).slice(0, 5);

    setResults(filtered);
  }, []);

  const handleNavigate = (route) => {
    navigate(route, { state: { highlight: query } });
    handleClose();
  };

  const handleClose = () => {
    setQuery('');
    setResults([]);
    onClose();
  };

  const handleEscape = (e) => {
    if (e.key === 'Escape' && isOpen) {
      handleClose();
    }
  };

  React.useEffect(() => {
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="modal-overlay active" onClick={handleClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-title">Search Pages</div>
          <button className="close-btn" onClick={handleClose}>&times;</button>
        </div>
        <input
          type="text"
          className="modal-search-input"
          placeholder="Enter request"
          value={query}
          onChange={(e) => handleSearch(e.target.value)}
          autoFocus
        />
        <div className="search-results">
          {results.length > 0 ? (
            results.map((r) => (
              <div
                key={r.route}
                className="search-result-item"
                onClick={() => handleNavigate(r.route)}
              >
                <div className="search-result-title">{r.title}</div>
                <div className="search-result-snippet">{r.desc}</div>
              </div>
            ))
          ) : query.trim() ? (
            <div className="search-empty">Nothing Found</div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

export default SearchModal;
