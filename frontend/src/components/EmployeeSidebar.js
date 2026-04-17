import React from 'react';
import { NavLink } from 'react-router-dom';
import './AdminSidebar.css';
import logo from '../images/logo.png';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBurger, faHome, faTableList } from '@fortawesome/free-solid-svg-icons';

function AdminSidebar() {
  return (
    <div className='bg-admin'>
      <NavLink to='/home'>
        <img src={logo} alt='' className='logo' />
      </NavLink>

      <nav>
        <ul className='admin-sidebar'>
          <li>
            <NavLink to="/home">
              <FontAwesomeIcon icon={faHome} />
              <span>Trang chủ</span>
            </NavLink>
          </li>
          <li>
            <NavLink to="/product">
              <FontAwesomeIcon icon={faBurger} />
              <span>Món ăn</span>
            </NavLink>
          </li>
          <li>
            <NavLink to="/orderlist">
              <FontAwesomeIcon icon={faTableList} />
              <span>Đơn hàng</span>
            </NavLink>
          </li>
        </ul>
      </nav>
    </div>
  );
}

export default AdminSidebar;