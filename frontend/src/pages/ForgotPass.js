import React, { useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowLeftLong, faEye, faEyeSlash } from "@fortawesome/free-solid-svg-icons";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "./ForgotPass.css";
import bg from "../images/image.jpg";

function QuenMatKhau() {
  const navigate = useNavigate();

  const [step, setStep] = useState(1); // 1 = nhập email, 2 = nhập mật khẩu mới
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // ✅ Kiểm tra email tồn tại
  const handleCheckEmail = (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    if (!email) {
      setError("Vui lòng nhập email của bạn!");
      return;
    }

    axios
      .post("http://localhost:4000/kiemtraemail", { email })
      .then((res) => {
        if (res.data.exists) {
          setMessage("Email hợp lệ. Vui lòng nhập mật khẩu mới!");
          setStep(2);
        } else {
          setError("Email không tồn tại trong hệ thống!");
        }
      })
      .catch(() => {
        setError("Lỗi khi kiểm tra email. Vui lòng thử lại!");
      });
  };

  // ✅ Cập nhật mật khẩu mới
  const handleUpdatePassword = (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    if (!password || !confirmPassword) {
      setError("Vui lòng nhập đầy đủ thông tin!");
      return;
    }
    if (password.length < 6) {
      setError("Mật khẩu phải có ít nhất 6 ký tự!");
      return;
    }
    if (password !== confirmPassword) {
      setError("Mật khẩu xác nhận không khớp!");
      return;
    }

    axios
      .post("http://localhost:4000/capnhatmatkhau", { email, newPassword: password })
      .then((res) => {
        if (res.data.status === "Thành công") {
          setMessage("Đặt lại mật khẩu thành công! Bạn có thể đăng nhập lại.");
          setTimeout(() => navigate("/dangnhap"), 1500);
        } else {
          setError(res.data.error || "Không thể cập nhật mật khẩu!");
        }
      });      
  };

  return (
    <div className="forgot-bg">
      <img src={bg} alt="background" />
      <div className="forgot-container">
        <a href="/" className="back-home-small">
          <FontAwesomeIcon className="icon-back-home" icon={faArrowLeftLong} />
        </a>

        {step === 1 ? (
          <form className="forgot-form" onSubmit={handleCheckEmail}>
            <h1>Quên Mật Khẩu</h1>
            <p>Nhập email của bạn để kiểm tra tài khoản</p>
            <input
              type="email"
              placeholder="Nhập email của bạn"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="forgot-input"
            />
            {error && <span className="text-danger">{error}</span>}
            {message && <span className="text-success">{message}</span>}

            <button type="submit" className="btn-forgot">
              Tiếp tục
            </button>

            <button
              type="button"
              className="btn-back-login"
              onClick={() => navigate("/dangnhap")}
            >
              Quay lại đăng nhập
            </button>
          </form>
        ) : (
          <form className="forgot-form" onSubmit={handleUpdatePassword}>
            <h1>Đặt Lại Mật Khẩu</h1>
            <p>Email: <strong>{email}</strong></p>

            <div className="input-contain">
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Nhập mật khẩu mới"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="forgot-input"
              />
              <button
                type="button"
                className="toggle-password-forgot"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? (
                  <FontAwesomeIcon icon={faEyeSlash} />
                ) : (
                  <FontAwesomeIcon icon={faEye} />
                )}
              </button>
            </div>

            <div className="input-contain">
              <input
                type={showConfirmPassword ? "text" : "password"}
                placeholder="Xác nhận mật khẩu mới"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="forgot-input"
              />
              <button
                type="button"
                className="toggle-password-forgot"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              >
                {showConfirmPassword ? (
                  <FontAwesomeIcon icon={faEyeSlash} />
                ) : (
                  <FontAwesomeIcon icon={faEye} />
                )}
              </button>
            </div>

            {error && <span className="text-danger">{error}</span>}
            {message && <span className="text-success">{message}</span>}

            <button type="submit" className="btn-forgot">
              Đặt lại mật khẩu
            </button>

            <button
              type="button"
              className="btn-back-login"
              onClick={() => navigate("/dangnhap")}
            >
              Quay lại đăng nhập
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

export default QuenMatKhau;