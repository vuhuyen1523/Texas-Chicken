import React, { useState, useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import './Header.css';
import logo from '../images/logo.png';

// ẢNH CATEGORY
import comga from '../images/Com_ga_sot_chua_ngot1.jpg'
import myy from '../images/My_y_ga_khong_xuong1.jpg'
import botoi from '../images/botoi_1.jfif';
import cbgg from '../images/combo_ga.webp';
import cbgb from '../images/combo_ga_banh1.webp';
import cbgd from '../images/combo_gd1.webp';
import grg from '../images/ga_ran_gion1.webp';
import gkxvkc from '../images/ga_ko_xuong3.webp';
import nuoc from '../images/coca.webp';
import burger from '../images/b_1.png';
import cuon from '../images/cuon_2.png';
import kem from '../images/khoai_pho_mai.webp';

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBars, faBasketShopping, faPowerOff, faTimes, faUser } from '@fortawesome/free-solid-svg-icons';

function Header() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [submenuOpen, setSubmenuOpen] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('loggedIn');
    setIsLoggedIn(!!token);
  }, []);

  // Ánh xạ slug → hình ảnh
  const categoryImages = {
    1: comga,
    2: myy,
    3: botoi,
    4: cbgg,
    5: cbgb,
    6: cbgd,
    8: grg,
    9: gkxvkc,
    10: burger,
    11: cuon,
    12: kem,
    20: nuoc,
  };

  // Danh sách category
  const categories = [
    { slug: "1", name: "CƠM GÀ" },
    { slug: "2", name: "MỲ Ý" },
    { slug: "3", name: "GÀ SỐT BƠ TỎI & THẢO MỘC" },
    { slug: "4", name: "COMBO GÀ RÁN GIÒN" },
    { slug: "5", name: "COMBO GÀ RÁN VÀ BÁNH CUỘN" },
    { slug: "6", name: "COMBO GIA ĐÌNH & BẠN BÈ" },
    { slug: "8", name: "GÀ RÁN GIÒN" },
    { slug: "9", name: "GÀ GIÒN KHÔNG XƯƠNG VÀ KHUỶU CÁNH GÀ" },
    { slug: "10", name: "BURGER" },
    { slug: "11", name: "BÁNH CUỘN" },
    { slug: "12", name: "CÁC MÓN ĂN KÈM" },
    { slug: "20", name: "NƯỚC UỐNG" },
  ];

  const handleLogout = () => {
    // localStorage.removeItem('userType');
    localStorage.removeItem('loggedIn');
    setIsLoggedIn(false);
    window.location.href = '/dangnhap';
  };

  const navigate = useNavigate();

  const handleUserIconClick = () => {
    if (isLoggedIn) {
      navigate('/trangcanhan');
    } else {
      navigate('/dangnhap');
    }
  };
  
  const handleBasketIconClick = () => {
    if (isLoggedIn) {
      navigate('/giohang');
    } else {
      navigate('/dangnhap');
    }
  };

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  };

  const toggleMobileMenu = () => {
    setMobileMenuOpen(!mobileMenuOpen);
    setSubmenuOpen(false);
  };

  const toggleSubmenu = () => {
    setSubmenuOpen(!submenuOpen);
  };

  const handleNavClick = () => {
    scrollToTop();
    setMobileMenuOpen(false);
    setSubmenuOpen(false);
  };

  return (
    <>
      <div className='bg'>
        <NavLink to='/' onClick={handleNavClick}>
          <img src={logo} alt='Texas Chicken' className='logo'/>
        </NavLink>

        <button 
          className="mobile-menu-toggle" 
          onClick={toggleMobileMenu}
          aria-label="Toggle menu"
        >
          <FontAwesomeIcon icon={mobileMenuOpen ? faTimes : faBars} />
        </button>

        <nav className={mobileMenuOpen ? 'mobile-active' : ''}>
          <ul className="menu">
            <li>
              <NavLink
                onClick={handleNavClick}
                to="/"
                className={({ isActive }) => (isActive ? "active" : "")}
              >
                TRANG CHỦ
              </NavLink>
            </li>

            <li className={`menu-dropdown ${submenuOpen ? 'active' : ''}`}>
              <NavLink
                onClick={(e) => {
                  if (window.innerWidth <= 992) {
                    e.preventDefault();
                    toggleSubmenu();
                  } else {
                    handleNavClick();
                    window.location.href = "/thucdon";
                  }
                }} 
                to="/thucdon"
                className={({ isActive }) => (isActive ? "active" : "")}
              >
                THỰC ĐƠN
              </NavLink>
              
              <ul className="submenu">
                {categories.map(cat => (
                  <li key={cat.slug}>
                    <NavLink onClick={handleNavClick} to={`/thucdon?category=${cat.slug}`}>
                      <img 
                        src={categoryImages[cat.slug]} 
                        alt={cat.name} 
                        className="submenu-img" 
                      />
                      <span>{cat.name}</span>
                    </NavLink>
                  </li>
                ))}
              </ul>
            </li>

            <li>
              <NavLink onClick={handleNavClick} to="/tintuc">
                TIN TỨC
              </NavLink>
            </li>
            <li>
              <NavLink onClick={handleNavClick} to="/nhahang">
                NHÀ HÀNG
              </NavLink>
            </li>
            <li>
              <NavLink onClick={handleNavClick} to="/gioithieu">
                GIỚI THIỆU
              </NavLink>
            </li>

            <li>
              <button onClick={handleBasketIconClick} aria-label="Giỏ hàng">
                <FontAwesomeIcon icon={faBasketShopping} />
              </button>
            </li>
            <li>
              <button onClick={handleUserIconClick} aria-label="Tài khoản">
                <FontAwesomeIcon icon={faUser} />
              </button>
            </li>

            {isLoggedIn && (
              <li>
                <button onClick={handleLogout} aria-label="Đăng xuất" data-cy="logout-btn">
                  <FontAwesomeIcon icon={faPowerOff} />
                </button>
              </li>
            )}
          </ul>
        </nav>
      </div>

      {mobileMenuOpen && (
        <div 
          className="mobile-menu-overlay active" 
          onClick={() => setMobileMenuOpen(false)}
        />
      )}
    </>
  );
}

export default Header;