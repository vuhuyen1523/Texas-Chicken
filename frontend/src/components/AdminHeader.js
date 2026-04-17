import React from 'react';
import './AdminHeader.css';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPowerOff } from '@fortawesome/free-solid-svg-icons';
import { useLocation, useNavigate } from 'react-router-dom';

function AdminHeader() {
  const navigate = useNavigate();

  const handleLogoutAdmin = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('role');

    navigate('/login');
  };
  
  const location = useLocation();
  
  const getTitle = () => {
    switch (location.pathname) {
      case '/home':
        return 'TRANG CHỦ';
      case '/category':
        return 'DANH MỤC';
      case '/product':
        return 'SẢN PHẨM';
      case '/orderlist':
        return 'ĐƠN HÀNG';
      case '/offer':
        return 'KHUYẾN MÃI';
      case '/news':
        return 'TIN TỨC';
      case '/customer':
        return 'KHÁCH HÀNG';
      case '/staff':
        return 'NHÂN VIÊN';
      default:
        return 'TRANG CÁ NHÂN';
    }
  };

  return (
    <div className='bg-ad-head'>
      <div className='ad-title-head'>
        <span>{getTitle()}</span>
      </div>
      <div className='icon-container'>
        <FontAwesomeIcon onClick={handleLogoutAdmin} icon={faPowerOff} className="head-icon-ad" />
      </div>
    </div>
  );
}

export default AdminHeader;