import React, { useState } from "react";
import "./Login.css";
import validation from "../components/LoginValidation";
import validations from "../components/SignupValidation";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowLeftLong,
  faEye,
  faEyeSlash,
} from "@fortawesome/free-solid-svg-icons";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import bg from "../images/image.jpg";

function Login() {
  const navigate = useNavigate();
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [termsError, setTermsError] = useState("");
  const [showTermsModal, setShowTermsModal] = useState(false);

  const [valid, setValid] = useState({
    name: "",
    email: "",
    password: "",
  });
  const [signupErrors, setSignupErrors] = useState({});
  const handleInputs = (event) => {
    setValid((prev) => ({ ...prev, [event.target.name]: event.target.value }));
  };
  
  const handleSubmits = (event) => {
    event.preventDefault();
    
    // ✅ Kiểm tra điều khoản trước
    if (!agreeTerms) {
      setTermsError("Bạn cần đồng ý điều khoản trước khi đăng ký!");
      return;
    }
  
    const validationErrors = validations(valid);
    setSignupErrors(validationErrors);
  
    if (Object.keys(validationErrors).length === 0) {
      axios
        .post("http://localhost:4000/kiemtraemail", { email: valid.email.trim() })
        .then((res) => {
          if (res.data.exists) {
            setSignupErrors((prevErrors) => ({
              ...prevErrors,
              email: "Email đã tồn tại. Vui lòng sử dụng email khác.",
            }));
          } else {
            axios
              .post("http://localhost:4000/dangky", {
                user_name: valid.name,
                user_email: valid.email.trim(),
                user_pass: valid.password,
              })
              .then((res) => {
                alert("Đăng ký thành công! Vui lòng đăng nhập.");
                setIsSignup(false);
                setIsRight(false);
                setValid({ name: "", email: "", password: "" });
                setAgreeTerms(false);
              })
              .catch((err) => {
                console.error("Error during signup:", err);
                
                // ✅ Kiểm tra lỗi kết nối
                if (!err.response) {
                  alert("Không thể kết nối tới máy chủ. Vui lòng thử lại sau!");
                } else {
                  alert("Đăng ký thất bại. Vui lòng thử lại!");
                }
              });
          }
        })
        .catch((err) => {
          console.log("Error checking email:", err);
          
          // ✅ Kiểm tra lỗi kết nối khi check email
          if (!err.response) {
            alert("Không thể kết nối tới máy chủ. Vui lòng thử lại sau!");
          } else {
            alert("Không thể kiểm tra email. Vui lòng thử lại!");
          }
        });
    }
  
    setTermsError("");
  };

  const [values, setValues] = useState({
    email: "",
    password: "",
  });
  const [loginErrors, setLoginErrors] = useState({});
  const handleInput = (event) => {
    setValues((prev) => ({ ...prev, [event.target.name]: event.target.value }));
  };
  const handleSubmit = (event) => {
    event.preventDefault();
  
    const validationError = validation(values);
    setLoginErrors(validationError);
  
    if (Object.keys(validationError).length === 0) {
      axios
        .post("http://localhost:4000/dangnhap", {
          user_email: values.email.trim(),
          user_pass: values.password,
        })
        .then((res) => {
          if (res.status === 200 && res.data.auth === true) {
            const { userId, userEmail, userName } = res.data;
            
            if (userId) {
              localStorage.setItem("token", res.data.token || "logged-in-token");
              localStorage.setItem("userID", userId);
              localStorage.setItem("userEmail", userEmail);
              localStorage.setItem("userName", userName);
              localStorage.setItem("loggedIn", "true");
              
              console.log("✅ Login success - localStorage set:");
              console.log("userID:", localStorage.getItem("userID"));
              console.log("loggedIn:", localStorage.getItem("loggedIn"));
              
              navigate("/");
            } else {
              console.error("API không trả về userId");
            }
          } else {
            alert(res.data.message || "Đăng nhập thất bại");
          }
        })
        // .catch((err) => {
        //   console.error(
        //     "Chi tiết lỗi đăng nhập:",
        //     err.response ? err.response.data : err.message
        //   );
          
        //   // ✅ Kiểm tra lỗi kết nối
        //   if (!err.response) {
        //     // Lỗi network: không kết nối được server
        //     alert("Không thể kết nối tới máy chủ. Vui lòng thử lại sau!");
        //   } else {
        //     // Lỗi từ server (400, 401, 500,...)
        //     const errorMsg = err.response?.data?.message || "Email hoặc mật khẩu không đúng. Vui lòng thử lại!";
        //     alert(errorMsg);
        //   }
        // });
        .catch((err) => {
          console.error(
            "Chi tiết lỗi đăng nhập:",
            err.response ? err.response.data : err.message
          );
          
          let serverErrorMessage = "";

          if (!err.response) {
            serverErrorMessage = "Không thể kết nối tới máy chủ. Vui lòng thử lại sau!";
          } else {
            serverErrorMessage = err.response?.data?.message || "Email hoặc mật khẩu không đúng!";
          }

          setLoginErrors(validation(values, serverErrorMessage));
        });
    }
  };

  const [isRight, setIsRight] = useState(true);
  const toggleForm = () => {
    setIsRight(!isRight);
  };

  const [showPassword, setShowPassword] = useState(false);
  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const toggleLoginPasswordVisibility = () => {
    setShowLoginPassword(!showLoginPassword);
  };

  const [isSignup, setIsSignup] = useState(false);
  const toggleFormShow = () => {
    if (window.innerWidth <= 525) {
      setIsSignup((prev) => !prev);
    }
  };

  return (
    <div className="login-bg">
      <img src={bg} alt="" />
      {showTermsModal && <div className="overlay"></div>}
      {showTermsModal && (
        <div className="terms-popup">
          <div className="terms-modal">
            <h1>Điều khoản & Điều kiện</h1>
            <p style={{color: "#b34719"}}>
              <strong style={{textDecoration: "underline"}}>QUAN TRỌNG:</strong> VUI LÒNG ĐỌC KỸ, VÀ HIỂU RÕ CÁC ĐIỀU KHOẢN VÀ ĐIỀU KIỆN. ĐIỀU KHOẢN NÀY SỬ DỤNG MÔ TẢ MỘT SỐ TRÁCH NHIỆM CỦA TEXAS CHICKEN VÀ CÁC QUY ĐỊNH ẢNH HƯỞNG ĐẾN QUYỀN CỦA NGƯỜI SỬ DỤNG.
            </p>
            <p>
              Bằng cách thiết lập, truy cập hoặc sử dụng vào bất kỳ trang web, ứng dụng di động, bản tin gửi đi bằng thư điện tử, đăng ký dịch vụ, và các tài sản kỹ thuật số khác mà theo đó các điều khoản này được đăng hoặc tham chiếu đến (gọi chung là, “Dịch Vụ Trực Tuyến”), người sử dụng sẽ ký kết một thỏa thuận bắt buộc với CÔNG TY TNHH DỊCH VỤ VÀ THƯƠNG MẠI MESA (sau đây gọi là “Texas Chicken”, “chúng tôi”).
            </p>
            <p>
              Chúng tôi có quyền cập nhật hoặc thay đổi các Điều khoản bất cứ lúc nào. Việc bạn tiếp tục sử dụng dịch vụ sau các thay đổi đồng nghĩa với việc bạn chấp nhận các điều khoản mới.
            </p>
            <p>
              Dịch vụ trực tuyến không dành cho người dưới 16 tuổi. Nếu bạn từ 16 đến dưới 18 tuổi, cần có sự đồng ý của cha/mẹ hoặc người giám hộ. Bạn chịu trách nhiệm về thiết bị và tài khoản của mình. Texas Chicken không đảm bảo dịch vụ sẽ hoạt động trên mọi thiết bị hoặc phần mềm.
            </p>
            <h2>1. Về các dịch vụ trực tuyến</h2>
            <p>
              Tính khả dụng của sản phẩm và dịch vụ. Sản phẩm và dịch vụ của Texas Chicken có mặt ở nhiều nơi trên thế giới. Tuy nhiên, các dịch vụ trực tuyến có thể mô tả những sản phẩm và dịch vụ không có sẵn trên toàn thế giới.
            </p>
            <p>
              Sản phẩm và dịch vụ của Texas Chicken được cung cấp rộng rãi trên toàn thế giới, nhưng không phải quốc gia nào cũng có đầy đủ các dịch vụ trực tuyến được mô tả.
            </p>
            <p>
              Khi sử dụng dịch vụ trực tuyến, bạn phải tuân thủ luật giao thông và quy định hiện hành. Không được sử dụng dịch vụ khi đang lái hoặc điều khiển xe — chỉ dùng khi an toàn và được pháp luật cho phép.
            </p>
            <p>
              Bạn chịu trách nhiệm với thiết bị, phần mềm, tài khoản và mọi chi phí phát sinh khi sử dụng dịch vụ. Texas Chicken không đảm bảo dịch vụ hoạt động trên mọi thiết bị. Nếu có tài khoản, bạn phải bảo mật thông tin và chỉ dùng một tài khoản duy nhất với dữ liệu chính xác.
            </p>
            <p>
              Texas Chicken có quyền cập nhật, thay đổi hoặc ngừng cung cấp dịch vụ bất kỳ lúc nào, kể cả quyền truy cập ứng dụng. Các điều khoản cũng có thể được chỉnh sửa, và nếu bạn không đồng ý, hãy ngừng sử dụng và yêu cầu đóng tài khoản qua email <a href="mailto:info.texaschicken@fb.mesa.vn">info.texaschicken@fb.mesa.vn</a>.
            </p>

            <h2>2. Cách chúng tôi sử dụng thông tin</h2>
            <ul>
              <li>Thực hiện đơn hàng, xử lý thanh toán.</li>
              <li>Gửi thông tin marketing nếu bạn cho phép.</li>
              <li>Quản lý các chương trình khuyến mãi, cuộc thi.</li>
              <li>Hỗ trợ khách hàng và phản hồi yêu cầu.</li>
              <li>Cá nhân hóa trải nghiệm trên web và trong nhà hàng.</li>
              <li>Phân tích dữ liệu, nghiên cứu thị trường, cải thiện dịch vụ.</li>
              <li>Ngăn ngừa gian lận, tuân thủ pháp luật.</li>
            </ul>

            <h2>3. Chia sẻ thông tin cá nhân</h2>
            <p>
              Texas Chicken không bán thông tin cá nhân. Chúng tôi có thể chia sẻ với nhà nhượng quyền, nhà cung cấp dịch vụ, trong trường hợp bán/chuyển nhượng kinh doanh, hoặc theo yêu cầu pháp luật.
            </p>

            <h2>4. Quyền riêng tư của trẻ em</h2>
            <p>
              Chúng tôi cam kết bảo vệ trẻ em dưới 21 tuổi. Chỉ thu thập email khi cần cho hoạt động cụ thể. Cha/mẹ có thể yêu cầu xem hoặc xóa thông tin của con mình.
            </p>

            <h2>5. Lựa chọn của bạn</h2>
            <p>
              Bạn có thể từ chối nhận email marketing, nhưng thông tin liên quan đến giao dịch và chương trình vẫn có thể được gửi.
            </p>

            <h2>6. Truy cập, chỉnh sửa, xóa thông tin</h2>
            <p>
              Bạn có thể yêu cầu truy cập, chỉnh sửa, xóa thông tin cá nhân bằng cách liên hệ với Texas Chicken.
            </p>

            <h2>7. Cookie & Công nghệ theo dõi</h2>
            <p>
              Chúng tôi sử dụng cookie, web beacon để theo dõi hoạt động, cải thiện trải nghiệm và quảng cáo. Bạn có thể quản lý cookie qua trình duyệt hoặc công cụ của chúng tôi.
            </p>

            <h2>8. Quảng cáo theo hướng cá nhân hóa</h2>
            <p>
              Chúng tôi có thể thu thập hoạt động trực tuyến để hiển thị quảng cáo phù hợp. Bạn có thể từ chối quảng cáo cá nhân hóa tại:
            </p>
            <ul>
              <li><a href="https://www.aboutads.info/choices" target="_blank" rel="noopener noreferrer">www.aboutads.info/choices</a></li>
              <li><a href="https://www.networkadvertising.org/managing/opt_out.asp" target="_blank" rel="noopener noreferrer">www.networkadvertising.org/managing/opt_out.asp</a></li>
            </ul>

            <h2>9. Liên kết tới trang web khác</h2>
            <p>Chúng tôi không chịu trách nhiệm về chính sách bảo mật của các trang web bên thứ ba.</p>

            <h2>10. Bảo mật thông tin</h2>
            <p>Chúng tôi áp dụng các biện pháp để bảo vệ thông tin, nhưng không thể đảm bảo 100% an toàn trên internet.</p>

            <h2>11. Lưu giữ thông tin</h2>
            <p>Thông tin được lưu giữ theo chính sách và pháp luật cho phép.</p>

            <h2>12. Chuyển giao quốc tế</h2>
            <p>Thông tin có thể được chia sẻ với đối tác, chi nhánh ở các quốc gia khác.</p>

            <h2>13. Thay đổi Tuyên bố</h2>
            <p>Chúng tôi có thể cập nhật Tuyên bố. Phiên bản mới sẽ được đăng trên trang web.</p>

            <h2>14. Tên công ty</h2>
            <p>“Texas Chicken” đề cập đến First Food Services LLC.</p>

            <h2>15. Liên hệ</h2>
            <p>Email: <a href="mailto:[email protected]">[email protected]</a></p>
            <p>Số điện thoại: 600522224</p>

            <p><strong>Ngày hiệu lực:</strong> Tháng 8/2025</p>
            <button className="close-btn" onClick={() => setShowTermsModal(false)}>
              X
            </button>
          </div>
        </div>
      )}
      <div className="content">
        <div className={`signup ${isSignup ? "show" : ""}`}>
          <form onSubmit={handleSubmits} data-cy="signup-form">
            <h1>Đăng Ký</h1>
            <input
              onChange={handleInputs}
              value={valid.name}
              name="name"
              type="text"
              className="inp-sig"
              placeholder="Nhập tên của bạn"
            />
            {signupErrors.name && (
              <span className="text-danger"> {signupErrors.name} </span>
            )}
            <input
              onChange={handleInputs}
              value={valid.email}
              name="email"
              type="text"
              className="inp-sig"
              placeholder="Nhập email"
            />
            {signupErrors.email && (
              <span className="text-danger"> {signupErrors.email} </span>
            )}
            <div className="input-contain">
              <input
                onChange={handleInputs}
                value={valid.password}
                name="password"
                type={showPassword ? "text" : "password"}
                className="inp-sig"
                placeholder="Nhập mật khẩu"
              />
              <button
                type="button"
                className="toggle-password"
                onClick={togglePasswordVisibility}
              >
                {showPassword ? (
                  <FontAwesomeIcon icon={faEyeSlash} />
                ) : (
                  <FontAwesomeIcon icon={faEye} />
                )}
              </button>
            </div>
            {signupErrors.password && (
              <span className="text-danger"> {signupErrors.password} </span>
            )}
            <div className="terms-checkbox">
              <input
                type="checkbox"
                id="agreeTerms"
                checked={agreeTerms}
                onChange={(e) => setAgreeTerms(e.target.checked)}
              />
              <label htmlFor="agreeTerms">
                Tôi đồng ý với{" "}
                <span
                  className="terms-link"
                  onClick={() => setShowTermsModal(true)}
                  style={{ color: "#007bff", cursor: "pointer" }}
                >
                  điều khoản
                </span>
              </label>
            </div>
            {termsError && <span className="text-danger">{termsError}</span>}
            <div className="btn-out">
              <button type="submit" className="btn-signup">
                Đăng ký
              </button>
            </div>
            
          </form>
          <div className="move-page">
            <button className="btn-move-page" onClick={toggleFormShow}>
              Trang đăng nhập
            </button>
          </div>
        </div>


        {/* Đăng nhập */}
        <div className={`login ${!isSignup ? "show" : ""}`}>
          <a href="/" className="back-home-small">
            <FontAwesomeIcon
              className="icon-back-home"
              icon={faArrowLeftLong}
            />
          </a>

          <h1>Đăng Nhập</h1>
          <form onSubmit={handleSubmit} data-cy="login-form">
            <input
              onChange={handleInput}
              value={values.email}
              name="email"
              type="text"
              className="inp-log"
              placeholder="Nhập email"
              data-cy="email-input"
            />
            {loginErrors.email && (
              <span className="text-danger"> {loginErrors.email} </span>
            )}
            <div className="input-contain">
              <input
                onChange={handleInput}
                value={values.password}
                name="password"
                type={showLoginPassword ? "text" : "password"}
                className="inp-log"
                placeholder="Nhập mật khẩu"
                data-cy="password-input"
              />
              <button
                type="button"
                className="toggle-login-password"
                onClick={toggleLoginPasswordVisibility}
                data-cy="toggle-password"
              >
                {showLoginPassword ? (
                  <FontAwesomeIcon icon={faEyeSlash} />
                ) : (
                  <FontAwesomeIcon icon={faEye} />
                )}
              </button>
            </div>
            {loginErrors.password && (
              <span className="text-danger"> {loginErrors.password} </span>
            )}
            <div className="btn-out">
            <button type="button" className="forgot-pass" onClick={() => navigate("/quenmatkhau")} data-cy="forgot-password-link">Quên mật khẩu?</button>
              <button type="submit" className="btn-login" data-cy="login-button">
                Đăng nhập
              </button>
            </div>
          </form>
          <div className="move-page">
            <button className="btn-move-page" onClick={toggleFormShow}>
              Trang đăng ký
            </button>
          </div>
        </div>

        <div className={`switch ${isRight ? "right" : "left"}`}>
          <div className="switch-backg">
            {!isRight && (
              <div className="left-panel" data-cy="signup-switch-panel">
                <a href="/" className="back-home" data-cy="back-home">
                  <FontAwesomeIcon
                    className="icon-back-home"
                    icon={faArrowLeftLong}
                  />
                  <p className="txt-back-home">Trang chủ</p>
                </a>
                <p>Bạn chưa có tài khoản sao?</p>
                <button className="signup-left" onClick={toggleForm} data-cy="signup-switch-button">
                  Đăng ký
                </button>
                <p>ở đây nhé</p>
              </div>
            )}

            {isRight && (
              <div className="right-panel" data-cy="login-switch-panel">
                <a href="/" className="back-home" data-cy="back-home">
                  <FontAwesomeIcon
                    className="icon-back-home"
                    icon={faArrowLeftLong}
                  />
                  <p className="txt-back-home">Trang chủ</p>
                </a>
                <p>Bạn có tài khoản rồi sao?</p>
                <button className="login-right" onClick={toggleForm} data-cy="login-switch-button">
                  Đăng nhập
                </button>
                <p>ở đây nhé</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;