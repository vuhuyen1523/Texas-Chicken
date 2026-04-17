import React, { useEffect, useState } from 'react';
import './Sidebar.css';
import { NavLink, useLocation } from 'react-router-dom';
import BG from '../images/bgall.png';
import axios from 'axios';

function Sidebar() {
  const [categories, setCategories] = useState([]);
  const location = useLocation();

  const params = new URLSearchParams(location.search);
  const activeCategory = params.get('category');

  useEffect(() => {
    axios.get('http://localhost:4000/api/category')
      .then(response => setCategories(response.data))
      .catch(error => console.error('Lỗi khi lấy danh mục:', error));
  }, []);

  // 🔥 Hàm scroll to top
  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  };

  return (
    <div className='bg-side'>
      <nav>
        <ul className='bg-sidebar'>
          {categories.map(category => (
            <li key={category.category_id}>
              
              <NavLink
                to={`/thucdon?category=${category.category_id}`}
                onClick={scrollToTop}   // ← thêm dòng này
              >
                {category.category_name}
              </NavLink>

            </li>
          ))}
        </ul>
      </nav>

      <img src={BG} alt='Background' className="side-bg-img" />
    </div>
  );
}

export default Sidebar;