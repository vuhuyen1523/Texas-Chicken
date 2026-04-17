import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './Login.css';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEnvelope, faLock } from '@fortawesome/free-solid-svg-icons';
import { useNavigate } from 'react-router-dom';

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isForgotPassword, setIsForgotPassword] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("token");
    const role = localStorage.getItem("role");
  
    if (token && role) {
      navigate("/home");
    }
  }, [navigate]);   

  const handleCheckboxChange = () => {
    setShowPass(!showPass);
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
  
    if (!email || !password) {
      setError("Vui lòng nhập đầy đủ thông tin!");
      return;
    }
  
    try {
      const res = await axios.post(
        "http://localhost:4000/login",
        { email, password }
      );
  
      if (res.data.auth) {
        localStorage.setItem("token", res.data.token);
        localStorage.setItem("role", res.data.role);
        navigate("/home");
      } else {
        setError(res.data.message || "Đăng nhập thất bại");
      }
    } catch (err) {
      setError(err.response?.data?.message || "Không thể kết nối server");
    }
  };  

  const handleForgotPassword = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
  
    if (!email || !newPassword || !confirmPassword) {
      setError("Vui lòng điền đầy đủ thông tin!");
      return;
    }
  
    if (newPassword !== confirmPassword) {
      setError("Mật khẩu xác nhận không khớp!");
      return;
    }
  
    try {
      const res = await axios.post(
        "http://localhost:4000/reset-password",
        { email, newPassword }
      );
  
      if (res.data.success) {
        setSuccess(res.data.message);
        setIsForgotPassword(false);
        setEmail("");
        setPassword("");
        setNewPassword("");
        setConfirmPassword("");
      } else {
        setError(res.data.message);
      }
    } catch (err) {
      setError(err.response?.data?.message || "Lỗi kết nối server");
    }
  };  

  return (
    <div className="login-container">
      {!isForgotPassword ? (
        <form className="login-box" onSubmit={handleLogin}>
          <div className='header-ad-login'>
            {error && <span className='error-login-admin'>{error}</span>}
            {success && <span className='success-login-admin'>{success}</span>}
            <h1>ĐĂNG NHẬP</h1>
          </div>

          <div>
            <label htmlFor='email'>Email:</label><br/>
            <div className='input-container'>
              <FontAwesomeIcon icon={faEnvelope} className='icon-input' />
              <input id="email" type="text" placeholder="Email"
                    data-cy="email-input-ad"
                    value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
          </div>

          <div>
            <label htmlFor='password'>Mật khẩu:</label><br/>
            <div className='input-container'>
              <FontAwesomeIcon icon={faLock} className='icon-input' />
              <input id="password" type={showPass ? "text" : "password"} placeholder="Mật khẩu"
                    data-cy="password-input-ad"
                    value={password} onChange={(e) => setPassword(e.target.value)} />
            </div>
          </div>

          <div>
            <input type='checkbox' id='show-password' checked={showPass} onChange={handleCheckboxChange} />
            <label htmlFor="show-password">Hiện mật khẩu</label>
          </div>

          <div className='forgot-link'>
            <span onClick={() => setIsForgotPassword(true)}>Quên mật khẩu?</span>
          </div>

          <div>
            <button type='submit' data-cy="login-button-ad">Đăng nhập</button>
          </div>
        </form>
      ) : (
        <form className="login-box" onSubmit={handleForgotPassword}>
          <div className='header-ad-login'>
            {error && <span className='error-login-admin'>{error}</span>}
            {success && <span className='success-login-admin'>{success}</span>}
            <h1>QUÊN MẬT KHẨU</h1>
          </div>

          <div>
            <label htmlFor='email'>Nhập email của bạn:</label><br/>
            <div className='input-container'>
              <FontAwesomeIcon icon={faEnvelope} className='icon-input' />
              <input id="email" type="text" placeholder="Email"
                     value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
          </div>

          <div>
            <label htmlFor='newPassword'>Mật khẩu mới:</label><br/>
            <div className='input-container'>
              <FontAwesomeIcon icon={faLock} className='icon-input' />
              <input id="newPassword" type="password" placeholder="Mật khẩu mới"
                     value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
            </div>
          </div>

          <div>
            <label htmlFor='confirmPassword'>Xác nhận mật khẩu:</label><br/>
            <div className='input-container'>
              <FontAwesomeIcon icon={faLock} className='icon-input' />
              <input id="confirmPassword" type="password" placeholder="Xác nhận mật khẩu"
                     value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} />
            </div>
          </div>

          <div className='forgot-link'>
            <span onClick={() => setIsForgotPassword(false)}>← Quay lại đăng nhập</span>
          </div>

          <div>
            <button type='submit'>Đặt lại mật khẩu</button>
          </div>
        </form>
      )}
    </div>
  );
}

export default Login;