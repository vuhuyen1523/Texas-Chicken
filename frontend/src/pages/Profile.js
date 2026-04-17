import React, { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import './Profile.css'
import axios from 'axios'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faArrowLeftLong, faPen, faUser, faKey, faRightFromBracket, faEyeSlash, faEye, faClipboardList, faChevronDown, faChevronUp, faTimes } from '@fortawesome/free-solid-svg-icons'
import city from '../tinh_tp.json'
import district from '../quan_huyen.json'
import ward from '../xa_phuong.json'
import dfu from '../images/default-user.jpg'

function Profile() {
  const navigate = useNavigate();
  const location = useLocation();
  const [activeTab, setActiveTab] = useState('info');
  const [showAddress, setShowAddress] = useState(false);
  const [selectedCity, setSelectedCity] = useState('');
  const [districtData, setDistrictData] = useState([]);
  const [selectedDistrict, setSelectedDistrict] = useState('');
  const [wardData, setWardData] = useState([]);
  const [selectedWard, setSelectedWard] = useState('');
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [houseNumber, setHouseNumber] = useState('');
  const [houseError, setHouseError] = useState(false);
  const [orders, setOrders] = useState([]);
  const [expandedOrders, setExpandedOrders] = useState({});

  useEffect(() => {
    const loggedIn = localStorage.getItem('loggedIn');
    const userId = localStorage.getItem('userID');
    
    if (!loggedIn || loggedIn !== 'true' || !userId) {
      navigate('/dangnhap');
      return;
    }
    
    setIsLoggedIn(true);

    // Kiểm tra query parameter để set active tab
    const searchParams = new URLSearchParams(location.search);
    const tabParam = searchParams.get('tab');
    if (tabParam === 'orders') {
      setActiveTab('orders');
    }
  }, [navigate, location]);

  const [userData, setUserData] = useState({
    name: '',
    email: '',
    phone: '',
    gender: '',
    birth: '',
    address: '',
    image: ''
  });

  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  // LẤY DANH SÁCH ĐỐN HÀNG
  useEffect(() => {
    if (!isLoggedIn) return;
    
    const storedUserId = localStorage.getItem('userID');
    if (!storedUserId) return;

    if (activeTab === 'orders') {
      axios.get(`http://localhost:4000/api/orders/customer/${storedUserId}`)
        .then((response) => {
          setOrders(response.data);
        })
        .catch((error) => {
          console.error('Error fetching orders:', error);
        });
    }
  }, [isLoggedIn, activeTab]);

  const handleCityChange = (event) => {
    const cityCode = event.target.value;
    setSelectedCity(cityCode);
  
    if (cityCode) {
      const filteredDistricts = district.filter(
        (getdistrict) => getdistrict.countrycode === cityCode
      );
      setDistrictData(filteredDistricts);
    } else {
      setDistrictData([]);
      setWardData([]);
    }
    setSelectedDistrict('');
    setSelectedWard('');
  };  
  
  const handleDistrictChange = (event) => {
    const districtCode = event.target.value;
    setSelectedDistrict(districtCode);
  
    if (districtCode) {
      const filteredWards = ward.filter(
        (getward) => getward.parent_code === districtCode
      );
      setWardData(filteredWards);
    } else {
      setWardData([]);
    }
    setSelectedWard('');
  };   
  
  const handleWardChange = (event) => {
    setSelectedWard(event.target.value);
  };

  const [cityError, setCityError] = useState(false);
  const [districtError, setDistrictError] = useState(false);
  const [wardError, setWardError] = useState(false);
  
  const updateAddress = async () => {
    let hasError = false;
  
    if (!houseNumber.trim()) {
      setHouseError(true);
      hasError = true;
    } else setHouseError(false);
  
    if (!selectedCity) {
      setCityError(true);
      hasError = true;
    } else setCityError(false);
  
    if (!selectedDistrict) {
      setDistrictError(true);
      hasError = true;
    } else setDistrictError(false);
  
    if (!selectedWard) {
      setWardError(true);
      hasError = true;
    } else setWardError(false);
  
    if (hasError) return;
  
    const cityName = city.find(c => c.code === selectedCity)?.name || '';
    const districtName = district.find(d => d.code === selectedDistrict)?.name || '';
    const wardName = ward.find(w => w.code === selectedWard)?.name || '';
  
    const fullAddress = `${houseNumber}, ${wardName}, ${districtName}, ${cityName}`;
  
    const userId = localStorage.getItem('userID');
  
    try {
      await axios.put(`http://localhost:4000/api/clients/${userId}`, {
        ...userData,
        address: fullAddress
      });
  
      setUserData(prev => ({
        ...prev,
        address: fullAddress
      }));
  
      alert('Cập nhật địa chỉ thành công!');
      setShowAddress(false);
    } catch (err) {
      console.error(err);
      alert('Lỗi khi cập nhật địa chỉ!');
    }
  };    

  const toggleAddress = () => {
    setShowAddress(!showAddress);
    setSelectedCity('');
    setSelectedDistrict('');
    setSelectedWard('');
    setHouseNumber('');
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setUserData((prevData) => ({
      ...prevData,
      [name]: value
    }));
  };

  const handlePasswordChange = (e) => {
    const { name, value } = e.target;
    setPasswordData((prevData) => ({
      ...prevData,
      [name]: value
    }));
  };

  // LẤY THÔNG TIN USER
  useEffect(() => {
    if (!isLoggedIn) return;
    
    const storedUserId = localStorage.getItem('userID');
    if (!storedUserId) return;
  
    axios.get(`http://localhost:4000/api/clients/${storedUserId}`)
      .then((response) => {
        const data = response.data;
        
        let formattedBirth = '';
        if (data.birth) {
          const dateStr = data.birth.split('T')[0];
          formattedBirth = dateStr;
        }

        setUserData({
          name: data.name || '',
          email: data.email || '',
          phone: data.phone || '',
          gender: data.gender || 'Khác',
          birth: formattedBirth,
          address: data.address || '',
          image: data.image || ''
        });
      })
      .catch((error) => {
        console.error('Error fetching client data:', error);
      });
  }, [isLoggedIn]);  

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const phoneRegex = /^[0-9]{10}$/;
  
  const handleSave = () => {
    if (!emailRegex.test(userData.email)) {
      alert('Email không đúng định dạng!');
      return;
    }
  
    if (!phoneRegex.test(userData.phone)) {
      alert('Số điện thoại phải có đúng 10 chữ số!');
      return;
    }
  
    if (!userData.birth) {
      alert('Vui lòng chọn ngày sinh hợp lệ!');
      return;
    }
  
    if (!userData.name || !userData.email || !userData.address || !userData.phone) {
      alert('Vui lòng điền đầy đủ thông tin trước khi lưu!');
      return;
    }
  
    const storedUserId = localStorage.getItem('userID');

    axios.put(`http://localhost:4000/api/clients/${storedUserId}`, userData)
      .then((response) => {
        alert('Cập nhật thông tin thành công!');
      })
      .catch((error) => {
        console.error('Error saving user data:', error);
        alert('Có lỗi xảy ra khi lưu thông tin.');
      });
  };

  const handleChangePassword = () => {
    if (!passwordData.currentPassword || !passwordData.newPassword || !passwordData.confirmPassword) {
      alert('Vui lòng điền đầy đủ thông tin!');
      return;
    }

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      alert('Mật khẩu mới và xác nhận mật khẩu không khớp!');
      return;
    }

    if (passwordData.newPassword.length < 6) {
      alert('Mật khẩu mới phải có ít nhất 6 ký tự!');
      return;
    }

    const storedUserId = localStorage.getItem('userID');

    axios.put(`http://localhost:4000/api/clients/${storedUserId}/password`, {
      currentPassword: passwordData.currentPassword,
      newPassword: passwordData.newPassword
    })
      .then((response) => {
        alert('Đổi mật khẩu thành công!');
        setPasswordData({
          currentPassword: '',
          newPassword: '',
          confirmPassword: ''
        });
      })
      .catch((error) => {
        console.error('Error changing password:', error);
        alert(error.response?.data?.error || 'Có lỗi xảy ra khi đổi mật khẩu.');
      });
  };

  const handleLogout = () => {
    if (window.confirm('Bạn có chắc chắn muốn đăng xuất?')) {
      localStorage.removeItem('userType');
      localStorage.removeItem('loggedIn');
      localStorage.removeItem('userID');
      localStorage.removeItem('token');
      localStorage.removeItem('role');
      setIsLoggedIn(false);
      navigate('/dangnhap');
    }
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const formData = new FormData();
      formData.append('image', file);
      
      const storedUserId = localStorage.getItem('userID');
      
      axios.post(`http://localhost:4000/api/clients/${storedUserId}/upload-image`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      })
        .then((response) => {
          setUserData((prevData) => ({
            ...prevData,
            image: response.data.imageUrl
          }));
          alert('Cập nhật ảnh đại diện thành công!');
        })
        .catch((error) => {
          console.error('Error uploading image:', error);
          alert('Có lỗi xảy ra khi tải ảnh lên.');
        });
    }
  };

  const [showPassword, setShowPassword] = useState({
    current: false,
    new: false,
    confirm: false,
  });

  // Hàm chuyển đổi trạng thái đơn hàng sang tiếng Việt
  const getOrderStatusText = (status) => {
    const statusMap = {
      'pending': 'Chờ xác nhận',
      'confirmed': 'Đã xác nhận',
      'shipping': 'Đang giao',
      'delivered': 'Đã giao',
      'cancelled': 'Đã hủy'
    };
    return statusMap[status] || status;
  };

  // Hàm lấy class CSS cho trạng thái
  const getOrderStatusClass = (status) => {
    const classMap = {
      'pending': 'status-pending',
      'confirmed': 'status-confirmed',
      'shipping': 'status-shipping',
      'delivered': 'status-delivered',
      'cancelled': 'status-cancelled'
    };
    return classMap[status] || '';
  };

  // Toggle chi tiết đơn hàng
  const toggleOrderDetails = (orderId) => {
    setExpandedOrders(prev => ({
      ...prev,
      [orderId]: !prev[orderId]
    }));
  };

  // Format ngày
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Format tiền
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND'
    }).format(amount);
  };

  // Hủy đơn hàng  ← HÀM NÀY ĐÂY
  const handleCancelOrder = async (orderId) => {
    if (!window.confirm('Bạn có chắc chắn muốn hủy đơn hàng này?')) {
      return;
    }
  
    try {
      const response = await axios.put(`http://localhost:4000/api/orders/${orderId}/cancel`);
  
      if (response.status === 200) {
        // Cập nhật lại danh sách đơn hàng
        const storedUserId = localStorage.getItem('userID');
        const ordersResponse = await axios.get(`http://localhost:4000/api/orders/customer/${storedUserId}`);
        setOrders(ordersResponse.data);
        alert('Đơn hàng đã được hủy thành công!');
      }
    } catch (error) {
      console.error('Error cancelling order:', error);
      alert(error.response?.data?.error || 'Không thể hủy đơn hàng. Vui lòng thử lại!');
    }
  };

  if (!isLoggedIn) {
    return null;
  }

  return (
    <div className='bg-profile'>
      <div className='profile-container'>
        {/* Left Sidebar */}
        <div className='profile-sidebar'>
          <button className='back-to-home-pro' onClick={() => navigate('/')}>
            <FontAwesomeIcon className='icon-back-pro' icon={faArrowLeftLong} />
            <span>Trang chủ</span>
          </button>
          
          <div className='profile-avatar-section'>
            <div className='profile-avatar'>
              <img 
                src={userData.image || dfu} 
                alt="Avatar" 
              />
              <label htmlFor="avatar-upload" className='avatar-upload-label'>
                <FontAwesomeIcon icon={faPen} />
              </label>
              <input 
                id="avatar-upload" 
                type="file" 
                accept="image/*" 
                onChange={handleImageUpload}
                style={{ display: 'none' }}
              />
            </div>
            <h3 className='profile-username'>{userData.name || 'Người dùng'}</h3>
          </div>

          <nav className='profile-menu'>
            <button 
              className={`menu-item ${activeTab === 'info' ? 'active' : ''}`}
              onClick={() => setActiveTab('info')}
            >
              <FontAwesomeIcon icon={faUser} />
              <span>Thông tin cá nhân</span>
            </button>
            <button 
              className={`menu-item ${activeTab === 'orders' ? 'active' : ''}`}
              onClick={() => setActiveTab('orders')}
            >
              <FontAwesomeIcon icon={faClipboardList} />
              <span>Lịch sử đơn hàng</span>
            </button>
            <button 
              className={`menu-item ${activeTab === 'password' ? 'active' : ''}`}
              onClick={() => setActiveTab('password')}
            >
              <FontAwesomeIcon icon={faKey} />
              <span>Thay đổi mật khẩu</span>
            </button>
            <button 
              className='menu-item logout-btn'
              onClick={handleLogout}
            >
              <FontAwesomeIcon icon={faRightFromBracket} />
              <span>Đăng xuất</span>
            </button>
          </nav>
        </div>

        {/* Right Content */}
        <div className='profile-content'>
          {activeTab === 'info' && (
            <div className='info-section'>
              <h2>Thông tin cá nhân</h2>
              <form className='info-form' onSubmit={(e) => e.preventDefault()}>
                <div className='form-row'>
                  <div className='form-group'>
                    <label>Họ và tên</label>
                    <input name="name" value={userData.name} onChange={handleInputChange} />
                  </div>
                  <div className='form-group'>
                    <label>Số điện thoại</label>
                    <input name="phone" value={userData.phone} onChange={handleInputChange} />
                  </div>
                  <div className='form-group'>
                    <label>Email</label>
                    <input name="email" value={userData.email} onChange={handleInputChange} readOnly disabled />
                  </div>
                </div>

                <div className='form-row'>
                  <div className='form-group'>
                    <label>Giới tính</label>
                    <select name="gender" value={userData.gender} onChange={handleInputChange}>
                      <option value="Nam">Nam</option>
                      <option value="Nữ">Nữ</option>
                    </select>
                  </div>
                  <div className='form-group'>
                    <label>Ngày sinh</label>
                    <input type="date" name="birth" value={userData.birth} onChange={handleInputChange} />
                  </div>
                </div>

                <div className='form-group full-width'>
                  <label>Địa chỉ ship</label>
                  <div className='address-input-wrapper'>
                    <input name="address" value={userData.address} onChange={handleInputChange} readOnly disabled />
                    <button type='button' className='edit-address-btn' onClick={toggleAddress}>
                      <FontAwesomeIcon icon={faPen} />
                    </button>
                  </div>
                </div>

                <button className='btn-update' onClick={handleSave}>Cập nhật</button>
              </form>
            </div>
          )}

          {activeTab === 'orders' && (
            <div className='orders-section'>
              <h2>Lịch sử đơn hàng</h2>
              {orders.length === 0 ? (
                <div className='no-orders'>
                  <p>Bạn chưa có đơn hàng nào</p>
                </div>
              ) : (
                <div className='orders-list'>
                  {orders.map((order) => (
                    <div key={order.order_id} className='order-card'>
                      <div className='order-header' onClick={() => toggleOrderDetails(order.order_id)}>
                        <div className='order-header-left'>
                          <h3>Đơn hàng #{order.order_id}</h3>
                          <span className='order-date'>{formatDate(order.order_date)}</span>
                        </div>
                        <div className='order-header-right'>
                          <span className={`order-status ${getOrderStatusClass(order.order_status)}`}>
                            {getOrderStatusText(order.order_status)}
                          </span>
                          <FontAwesomeIcon 
                            icon={expandedOrders[order.order_id] ? faChevronUp : faChevronDown} 
                            className='toggle-icon'
                          />
                        </div>
                      </div>

                      {expandedOrders[order.order_id] && (
                        <div className='order-details'>
                          <div className='order-info-grid'>
                            <div className='order-info-item'>
                              <strong>Người nhận:</strong>
                              <span>{order.customer_name}</span>
                            </div>
                            <div className='order-info-item'>
                              <strong>Số điện thoại:</strong>
                              <span>{order.customer_phone}</span>
                            </div>
                            <div className='order-info-item'>
                              <strong>Địa chỉ giao hàng:</strong>
                              <span>{order.shipping_address}</span>
                            </div>
                            <div className='order-info-item'>
                              <strong>Phương thức thanh toán:</strong>
                              <span>{order.payment_method}</span>
                            </div>
                            <div className='order-info-item'>
                              <strong>Trạng thái thanh toán:</strong>
                              <span className={`payment-status ${order.payment_status === 'Đã thanh toán' ? 'paid' : 'unpaid'}`}>
                                {order.payment_status}
                              </span>
                            </div>
                            {order.order_note && (
                              <div className='order-info-item full-width'>
                                <strong>Ghi chú:</strong>
                                <span>{order.order_note}</span>
                              </div>
                            )}
                          </div>

                          {order.items && order.items.length > 0 && (
                            <div className='order-items'>
                              <h4>Sản phẩm:</h4>
                              {order.items.map((item, index) => (
                                <div key={index} className='order-item'>
                                  <div className='item-info'>
                                    <span className='item-name'>{item.product_name || `Sản phẩm #${item.product_id}`}</span>
                                    {item.selected_options && (() => {
                                      try {
                                        const options = JSON.parse(item.selected_options);
                                        return (
                                          <div className='item-options'>
                                            {options.map((opt, idx) => (
                                              <div key={idx} className='option-item'>
                                                <span className='option-label'>{opt.group_name}:</span>
                                                <span className='option-value'>{opt.option_name}</span>
                                              </div>
                                            ))}
                                          </div>
                                        );
                                      } catch (e) {
                                        return <span className='item-options'>{item.selected_options}</span>;
                                      }
                                    })()}
                                  </div>
                                  <div className='item-quantity'>x{item.quantity}</div>
                                  <div className='item-price'>{formatCurrency(item.total_price)}</div>
                                </div>
                              ))}
                            </div>
                          )}

<div className='order-total'>
                            <strong>Tổng tiền:</strong>
                            <span className='total-amount'>{formatCurrency(order.total_amount)}</span>
                          </div>

                          <div className='order-actions'>
                            {order.order_status === 'cancelled' ? (
                              <div className='cancelled-badge'>
                                <FontAwesomeIcon icon={faTimes} />
                                <span>Đơn hàng đã bị hủy</span>
                              </div>
                            ) : (
                              <button 
                                className='cancel-order-btn'
                                onClick={() => handleCancelOrder(order.order_id)}
                                disabled={order.order_status === 'shipping' || order.order_status === 'delivered'}
                              >
                                <FontAwesomeIcon icon={faTimes} />
                                {order.order_status === 'shipping' || order.order_status === 'delivered' 
                                  ? 'Không thể hủy' 
                                  : 'Hủy đơn hàng'}
                              </button>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'password' && (
            <div className='password-section'>
              <h2>Thay đổi mật khẩu</h2>
              <form className='password-form' onSubmit={(e) => e.preventDefault()}>
                <div className='form-group'>
                  <label>Mật khẩu hiện tại</label>
                  <div className="password-input-wrapper">
                    <input 
                      type={showPassword.current ? "text" : "password"} 
                      name="currentPassword" 
                      value={passwordData.currentPassword} 
                      onChange={handlePasswordChange} 
                    />
                    <button
                      type="button"
                      className="toggle-password"
                      onClick={() =>
                        setShowPassword((prev) => ({ ...prev, current: !prev.current }))
                      }
                    >
                      <FontAwesomeIcon 
                        icon={showPassword.current ? faEyeSlash : faEye} 
                      />
                    </button>
                  </div>
                </div>

                <div className='form-group'>
                  <label>Mật khẩu mới</label>
                  <div className="password-input-wrapper">
                    <input 
                      type={showPassword.new ? "text" : "password"} 
                      name="newPassword" 
                      value={passwordData.newPassword} 
                      onChange={handlePasswordChange} 
                    />
                    <button
                      type="button"
                      className="toggle-password"
                      onClick={() =>
                        setShowPassword((prev) => ({ ...prev, new: !prev.new }))
                      }
                    >
                      <FontAwesomeIcon 
                        icon={showPassword.new ? faEyeSlash : faEye} 
                      />
                    </button>
                  </div>
                </div>

                <div className='form-group'>
                  <label>Xác nhận mật khẩu mới</label>
                  <div className="password-input-wrapper">
                    <input 
                      type={showPassword.confirm ? "text" : "password"} 
                      name="confirmPassword" 
                      value={passwordData.confirmPassword} 
                      onChange={handlePasswordChange} 
                    />
                    <button
                      type="button"
                      className="toggle-password"
                      onClick={() =>
                        setShowPassword((prev) => ({ ...prev, confirm: !prev.confirm }))
                      }
                    >
                      <FontAwesomeIcon 
                        icon={showPassword.confirm ? faEyeSlash : faEye} 
                      />
                    </button>
                  </div>
                </div>

                <button className='btn-update' onClick={handleChangePassword}>
                  Đổi mật khẩu
                </button>
              </form>
            </div>
          )}
        </div>

        {showAddress && (
          <div>
            <div className='overlay-pro' onClick={toggleAddress}></div>
            <div className='select-address-form'>
              <h2>ĐỊA CHỈ CỦA BẠN</h2>
              <div className='select-address-pro'>
                <select className={`form-address-pro ${cityError ? 'error' : ''}`} value={selectedCity} onChange={handleCityChange}>
                  <option value="">Tỉnh / Thành phố</option>
                  {
                    city.map((getcity, index) => (
                      <option value={getcity.code} key={index}>{getcity.name}</option>
                    ))
                  }
                </select>
              </div>
              <div className='select-address-pro'>
                <select className={`form-address-pro ${districtError ? 'error' : ''}`} value={selectedDistrict} onChange={handleDistrictChange}>
                  <option value="">Quận / Huyện</option>
                  {
                    districtData.map((getdistrict, index) => (
                      <option value={getdistrict.code} key={index}>{getdistrict.name}</option>
                    ))
                  }
                </select>
              </div>
              <div className='select-address-pro'>
                <select className={`form-address-pro ${wardError ? 'error' : ''}`} value={selectedWard} onChange={handleWardChange}>
                  <option value="">Xã / Phường</option>
                  {
                    wardData.map((getward, index) => (
                      <option value={getward.code} key={index}>{getward.name}</option>
                    ))
                  }
                </select>
              </div>
              <div className='select-address-pro'>
                <input
                  type="text"
                  placeholder="Số nhà, tên đường"
                  className={`form-address-pro ${houseError ? 'error' : ''}`}
                  value={houseNumber}
                  onChange={(e) => setHouseNumber(e.target.value)}
                />
              </div>
              <div className='update-address-btn'>
                <button type='button' onClick={updateAddress}>Cập nhật</button>
                <button type='button' onClick={toggleAddress}>Đóng</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default Profile