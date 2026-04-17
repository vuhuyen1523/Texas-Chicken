import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';
import Header from '../components/Header';
import Footer from '../components/Footer';
import './PaymentResult.css';

function PaymentResult() {
  const location = useLocation();
  const navigate = useNavigate();
  const [status, setStatus] = useState('loading');
  const [orderInfo, setOrderInfo] = useState({});
  const [savingsAmount, setSavingsAmount] = useState(0);

  useEffect(() => {
    const handlePaymentResult = async () => {
      const params = new URLSearchParams(location.search);
      const success = params.get('success');
      const orderId = params.get('orderId');
      const responseCode = params.get('code');
      const message = params.get('message');

      if (success === 'true') {
        setStatus('success');
        setOrderInfo({ orderId });
        
        // Ghi nhận việc sử dụng coupon SAU KHI thanh toán thành công
        await recordCouponUsage(orderId);
        
        // Xóa giỏ hàng
        localStorage.removeItem('cart');
        
        // Chuyển về trang chủ sau 5 giây
        setTimeout(() => {
          navigate('/');
        }, 5000);
      } else {
        setStatus('failed');
        setOrderInfo({ orderId, responseCode, message });
        
        // Thanh toán thất bại - KHÔNG ghi nhận coupon
        // Giữ nguyên pendingCoupon để user có thể thử lại
      }
    };

    handlePaymentResult();
  }, [location, navigate]);

  const recordCouponUsage = async (orderId) => {
    const pendingCoupon = localStorage.getItem('pendingCoupon');
    const userId = localStorage.getItem('userID');
    
    if (pendingCoupon && userId && orderId) {
      try {
        const couponData = JSON.parse(pendingCoupon);
        
        console.log('Ghi nhận coupon cho đơn hàng:', orderId);
        
        // Ghi nhận việc sử dụng coupon
        await axios.post('http://localhost:4000/api/coupons/use', {
          coupon_id: couponData.coupon_id,
          user_id: userId,
          order_id: orderId,
          discount_amount: couponData.discount_amount
        });
        
        console.log('✅ Đã ghi nhận sử dụng mã giảm giá thành công');
        
        // Lưu số tiền tiết kiệm để hiển thị
        setSavingsAmount(couponData.discount_amount || 0);
        
        // Xóa coupon pending sau khi ghi nhận thành công
        localStorage.removeItem('pendingCoupon');
      } catch (error) {
        console.error('❌ Lỗi khi ghi nhận coupon:', error);
        
        // Nếu lỗi, vẫn giữ pendingCoupon để user có thể liên hệ hỗ trợ
        if (error.response) {
          console.error('Error response:', error.response.data);
        }
      }
    } else {
      console.log('Không có coupon để ghi nhận hoặc thiếu thông tin');
    }
  };

  const getErrorMessage = (code) => {
    const errorMessages = {
      '07': 'Giao dịch bị nghi ngờ (liên quan tới lừa đảo, giao dịch bất thường)',
      '09': 'Thẻ/Tài khoản chưa đăng ký dịch vụ InternetBanking',
      '10': 'Xác thực thông tin thẻ/tài khoản không đúng quá 3 lần',
      '11': 'Đã hết hạn chờ thanh toán',
      '12': 'Thẻ/Tài khoản bị khóa',
      '13': 'Nhập sai mật khẩu OTP',
      '24': 'Khách hàng hủy giao dịch',
      '51': 'Tài khoản không đủ số dư',
      '65': 'Vượt quá hạn mức giao dịch trong ngày',
      '75': 'Ngân hàng đang bảo trì',
      '79': 'Nhập sai mật khẩu quá số lần quy định',
      '99': 'Lỗi không xác định',
      'invalid_signature': 'Chữ ký không hợp lệ'
    };
    return errorMessages[code] || 'Giao dịch thất bại. Vui lòng thử lại sau.';
  };

  const handleRetry = () => {
    // Giữ nguyên pendingCoupon khi thử lại
    navigate('/thanhtoan');
  };

  return (
    <div>
      <Header />
      
      <div className="payment-result-page">
        <div className="payment-result-container">
          {status === 'loading' && (
            <div className="payment-result-loading">
              <div className="spinner"></div>
              <p>Đang xử lý kết quả thanh toán...</p>
              <p className="loading-subtext">Vui lòng không tắt trang này...</p>
            </div>
          )}

          {status === 'success' && (
            <div className="payment-result-success">
              <div className="success-icon">✓</div>
              <h1>Thanh toán thành công!</h1>
              <p className="success-message">
                Cảm ơn bạn đã mua hàng. Đơn hàng #{orderInfo.orderId} của bạn đang được xử lý.
              </p>
              
              {savingsAmount > 0 && (
                <div className="coupon-success-badge">
                  🎉 Bạn đã tiết kiệm được{' '}
                  <strong>
                    {new Intl.NumberFormat("vi-VN", {
                      style: "currency",
                      currency: "VND",
                    }).format(savingsAmount)}
                  </strong>
                  {' '}từ mã giảm giá!
                </div>
              )}
              
              <div className="success-info">
                <div className="info-box">
                  <div className="info-item">
                    <span className="info-icon">📦</span>
                    <span>Đơn hàng sẽ được xử lý trong 24h</span>
                  </div>
                  <div className="info-item">
                    <span className="info-icon">🚚</span>
                    <span>Theo dõi đơn hàng trong mục "Lịch sử đơn hàng"</span>
                  </div>
                </div>
                <p className="redirect-message">Bạn sẽ được chuyển về trang chủ sau 5 giây...</p>
              </div>
              
              <div className="action-buttons">
                <button onClick={() => navigate('/donhang')} className="btn-orders">
                  Xem đơn hàng
                </button>
                <button onClick={() => navigate('/')} className="btn-home">
                  Về trang chủ
                </button>
              </div>
            </div>
          )}

          {status === 'failed' && (
            <div className="payment-result-failed">
              <div className="failed-icon">✕</div>
              <h1>Thanh toán thất bại!</h1>
              <p className="failed-message">
                {orderInfo.message === 'invalid_signature' 
                  ? getErrorMessage('invalid_signature')
                  : orderInfo.responseCode 
                    ? getErrorMessage(orderInfo.responseCode)
                    : 'Đã có lỗi xảy ra trong quá trình thanh toán.'}
              </p>
              {orderInfo.orderId && (
                <p className="order-info">Mã đơn hàng: #{orderInfo.orderId}</p>
              )}
              
              <div className="failed-info">
                <div className="info-note">
                  <span className="note-icon">ℹ️</span>
                  <div>
                    <strong>Lưu ý:</strong> Mã giảm giá của bạn vẫn còn hiệu lực và có thể sử dụng khi thử thanh toán lại.
                  </div>
                </div>
                
                <p><strong>Bạn có thể:</strong></p>
                <ul>
                  <li>✓ Thử thanh toán lại bằng thẻ khác</li>
                  <li>✓ Chọn phương thức thanh toán khi nhận hàng (COD)</li>
                  <li>✓ Kiểm tra lại số dư tài khoản</li>
                  <li>✓ Liên hệ với chúng tôi nếu cần hỗ trợ</li>
                </ul>
              </div>
              
              <div className="action-buttons">
                <button onClick={handleRetry} className="btn-retry">
                  Thử lại thanh toán
                </button>
                <button onClick={() => navigate('/')} className="btn-home-outline">
                  Về trang chủ
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
      
      <Footer />
    </div>
  );
}

export default PaymentResult;