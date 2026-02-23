import React, { useState, useEffect } from 'react';

export default function ProcessImage() {
  const [file, setFile] = useState(null);
  const [origUrl, setOrigUrl] = useState(null);
  const [resultUrl, setResultUrl] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    return () => {
      if (origUrl) URL.revokeObjectURL(origUrl);
      if (resultUrl) URL.revokeObjectURL(resultUrl);
    };
  }, [origUrl, resultUrl]);

  function onFileChange(e) {
    setError(null);
    const f = e.target.files?.[0] ?? null;
    if (!f) {
      setFile(null);
      setOrigUrl(null);
      return;
    }
    setFile(f);
    const url = URL.createObjectURL(f);
    setOrigUrl(url);
    if (resultUrl) {
      URL.revokeObjectURL(resultUrl);
      setResultUrl(null);
    }
  }

  async function onSubmit(e) {
    e.preventDefault();
    if (!file) return;
    setError(null);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch('http://localhost:8000/invert_img', {
        method: 'POST',
        body: fd,
      });
      if (!res.ok) throw new Error(`Server error ${res.status}`);
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      if (resultUrl) URL.revokeObjectURL(resultUrl);
      setResultUrl(url);
    } catch (err) {
      setError(err.message || 'Upload failed');
    } 
  }

  function onClear() {
    setFile(null);
    if (origUrl) { URL.revokeObjectURL(origUrl); setOrigUrl(null); }
    if (resultUrl) { URL.revokeObjectURL(resultUrl); setResultUrl(null); }
    setError(null);
  }

  return (
    <div className="article-section">
      <h2>Invert Image</h2>
      <form onSubmit={onSubmit} className="controls_form">
        <input
          type="file"
          id="upload-image"
          accept="image/*"
          onChange={onFileChange}
          style={{ display: 'none' }}
        />
        <label htmlFor="upload-image" className="custom-upload-btn">
          Upload Image
        </label>

        <div className=''>
          <button type="submit" disabled={!file} style={{marginLeft:8}} className="toggle-btn">
            Upload & Invert
          </button>
          <button type="button" onClick={onClear} style={{marginLeft:8}} className="toggle-btn">
            Clear
          </button>
        </div>
      </form>

      {error && <div className="error">{error}</div>}

      <div style={{display: 'flex', gap: 16}}>
        {origUrl && (
          <div style={{flex:1}}>
            <h4>Original</h4>
            <img src={origUrl} alt="original" style={{maxWidth:'100%'}}/>
          </div>
        )}
        {resultUrl && (
          <div style={{flex:1}}>
            <h4>Inverted</h4>
            <img src={resultUrl} alt="inverted" style={{maxWidth:'100%'}}/>
          </div>
        )}
      </div>
    </div>
  );
}