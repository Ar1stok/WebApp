import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthModule } from '../authentication/authModule';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const { login } = AuthModule();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const result = await login(email, password);
    
    if (result.success) {
      navigate('/docs/welcome');
    } else {
      setError(result.error || 'Login failed');
    }
    
    setLoading(false);
  };

  return (
    <div className="home-page">
      <main className="main main-home">
        <form className="form_main" onSubmit={handleSubmit}>
          <p className="heading">Login</p>
          <div className="inputContainer">
            <input
              placeholder="Username"
              id="username"
              className="inputField"
              type="text"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="inputContainer">
            <input
              placeholder="Password"
              id="password"
              className="inputField"
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
            />
          </div>
          {error && <div className="error-message">{error}</div>}
          <button id="button" type="submit" className='button' disabled={loading}>
            {loading ? 'Loading...' : 'Submit'}
          </button>
          <div className="signupContainer">
            <p>Don't have any account?</p>
            <Link to="/sign-up" className='button'>Sign up</Link>
          </div>
        </form>
      </main>
    </div>
  );
};

export default Login;