import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthModule, AuthProvider } from '../authentication/authModule';

const Register = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const { register } = AuthModule();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    if (password !== confirmPassword) {
      setError('Пароли не совпадают');
      return;
    }
    
    if (password.length < 6) {
      setError('Пароль должен быть не менее 6 символов');
      return;
    }
    
    setLoading(true);

    const result = await register(email, password);
    
    if (result.success) {
      alert('Регистрация успешна! Теперь вы можете войти.');
      navigate('/login');
    } else {
      setError(result.error || 'Registration failed');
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
          <div className="inputContainer">
            <input
              placeholder="Confirm Password"
              id="confirmPassword"
              className="inputField"
              type="password"
              value={confirmPassword}
              onChange={e => setConfirmPassword(e.target.value)}
              required
            />
          </div>
          {error && <div className="error-message">{error}</div>}
          <button id="button" type="submit" className='button' disabled={loading}>
            {loading ? 'Loading...' : 'Submit'}
          </button>
          <div className="signupContainer">
            <p>Already have an account?</p>
            <Link to="/sign-in" className='button'>Sign in</Link>
          </div>
        </form>
      </main>
    </div>
  );
};

export default Register;
