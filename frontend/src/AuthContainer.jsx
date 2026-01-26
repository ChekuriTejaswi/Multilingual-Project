import React, { useState } from 'react';
import { login, signup } from './api';

const AuthContainer = ({ onLoginSuccess }) => {
  const [isLoginView, setIsLoginView] = useState(true);
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    username: '',
    email: '',
    password: ''
  });

  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const resetMessages = () => {
    setMessage('');
    setError('');
  };

  const toggleView = () => {
    setIsLoginView(prev => !prev);
    resetMessages();
    setFormData({ name: '', username: '', email: '', password: '' });
  };

  const handleChange = (e) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    resetMessages();
    setLoading(true);

    const payload = {
      username: isLoginView ? formData.username.trim() : formData.username.trim(),
      password: formData.password.trim(),
      ...(isLoginView
        ? {}
        : {
          name: formData.name.trim(),
          email: formData.email.trim()
        })
    };

    try {
      const response = isLoginView
        ? await login(payload)
        : await signup(payload);

      if (!response.ok) {
        const err = await response.text();
        throw new Error(err || 'Request failed');
      }

      if (isLoginView) {
        const data = await response.json();
        localStorage.setItem('user', JSON.stringify(data));
        setMessage(`Welcome back, ${data.name || 'User'}!`);
        if (onLoginSuccess) onLoginSuccess(data);
      } else {
        setMessage('Account created successfully. Please login.');
        setIsLoginView(true);
        setFormData({ name: '', username: '', email: '', password: '' });
      }
    } catch (err) {
      setError(err.message);
      setFormData(prev => ({ ...prev, password: '' }));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h2>{isLoginView ? 'Welcome Back' : 'Create Account'}</h2>
        <p className="subtitle">
          {isLoginView
            ? 'Login to continue'
            : 'Create your free account'}
        </p>

        {message && <div className="alert success">{message}</div>}
        {error && <div className="alert error">{error}</div>}

        <form onSubmit={handleSubmit}>
          {!isLoginView && (
            <div className="form-group">
              <label>Full Name</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
                placeholder="John Doe"
              />
            </div>
          )}

          {!isLoginView && (
            <div className="form-group">
              <label>Username</label>
              <input
                type="text"
                name="username"
                value={formData.username}
                onChange={handleChange}
                required
                placeholder="johndoe123"
                minLength="3"
                maxLength="20"
              />
            </div>
          )}

          <div className="form-group">
            <label>{isLoginView ? 'Username or Email' : 'Email'}</label>
            <input
              type={isLoginView ? "text" : "email"}
              name={isLoginView ? "username" : "email"}
              value={isLoginView ? formData.username : formData.email}
              onChange={handleChange}
              required
              placeholder={isLoginView ? "Enter username or email" : "john@example.com"}
            />
          </div>

          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              required
              placeholder="••••••••"
            />
          </div>

          <button
            type="submit"
            className="btn-primary"
            disabled={loading}
          >
            {loading
              ? 'Please wait...'
              : isLoginView ? 'Login' : 'Sign Up'}
          </button>
        </form>

        <div className="auth-footer">
          <p>
            {isLoginView
              ? "Don't have an account?"
              : 'Already have an account?'}
            <button
              type="button"
              className="btn-link"
              onClick={toggleView}
              disabled={loading}
            >
              {isLoginView ? 'Sign Up' : 'Login'}
            </button>
          </p>
        </div>
      </div>
    </div >
  );
};

export default AuthContainer;
