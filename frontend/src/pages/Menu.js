import React, { useEffect, useState } from 'react';
import './Menu.css';
import Header from '../components/Header';
import Sidebar from '../components/Sidebar';
import Footer from '../components/Footer';
import Sidetool from '../components/Sidetool';
import axios from 'axios';
import { NavLink, useLocation } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faSearch } from '@fortawesome/free-solid-svg-icons';

function Menu() {
  const location = useLocation();
  const [products, setProducts] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 9;
  const [searchTerm, setSearchTerm] = useState("");
  const [searchResult, setSearchResult] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [allProducts, setAllProducts] = useState([]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    fetchProducts();
    handleFilter(allProducts); // lọc products mỗi khi URL (category) đổi
    setIsSearching(false);
  }, [location.search]);

  const fetchProducts = async () => {
    try {
      const response = await axios.get('http://localhost:4000/api/products');
      const data = response.data.filter(p => p.product_display === 1);
  
      setAllProducts(data); // Lưu sản phẩm đầy đủ
      handleFilter(data);   // Gọi hàm lọc
    } catch (error) {
      console.error('Error fetching products:', error);
    }
  };
  
  const handleFilter = (allData) => {
    const params = new URLSearchParams(location.search);
    const categoryId = params.get('category');
  
    let filtered = allData;
    if (categoryId) {
      filtered = allData.filter(p => p.category_id === parseInt(categoryId));
    }
    setProducts(filtered);
    setCurrentPage(1);
  };

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentProducts = products.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = searchTerm.trim() !== ""
    ? Math.ceil(searchResult.length / itemsPerPage)
    : Math.ceil(products.length / itemsPerPage);

  const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber);
    window.scrollTo(0, 0);
  };
 
  const handleSearch = () => {
    const keyword = searchTerm.toLowerCase();
    const result = allProducts.filter(p =>
      p.product_name.toLowerCase().includes(keyword)
    );
    setSearchResult(result);
    setCurrentPage(1);
    setIsSearching(true);
  };  
  const displayProducts = isSearching ? searchResult : currentProducts;

  return (
    <div>
      <div className='head'>
        <Header />
      </div>

      <div className='container-pro'>
        <Sidebar />

        <div className='content-pro'>
          <div className="search-box">
            <input
              type="text"
              placeholder="Tìm kiếm sản phẩm..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSearch()}
              className="search-input"
            />

            <button className="search-btn" onClick={handleSearch}>
              <FontAwesomeIcon icon={faSearch} />
            </button>
          </div>

          <h1>THỰC ĐƠN</h1>

          <div className="product-list">
            {displayProducts.length === 0 ? (
              <p className="no-product">Không tìm thấy sản phẩm phù hợp.</p>
            ) : (
              displayProducts.map((product) => (
                <div key={product.product_id} className="product-item-pro">
                  <img
                    src={`http://localhost:4000/uploads/product/${product.product_image}`}
                    alt={product.product_name}
                    className="product-image-home"
                  />
                  <NavLink to={`/thucdon/${product.product_id}`} className="product-name">
                    <h3>{product.product_name}</h3>
                  </NavLink>
                  <span className='product-price'>
                    Giá bán:{' '}
                    {new Intl.NumberFormat('vi-VN', {
                      style: 'currency',
                      currency: 'VND',
                    }).format(product.product_price)}
                  </span>
                  <NavLink className='product-home-btn' to={`/thucdon/${product.product_id}`}>
                    XEM CHI TIẾT
                  </NavLink>
                </div>
              ))
            )}
          </div>

          {!isSearching && totalPages > 1 && (
            <div className="pagination">
              {/* Nút quay về trang trước */}
              {currentPage > 1 && (
                <button
                  className="page-btn"
                  onClick={() => handlePageChange(currentPage - 1)}
                >
                  &laquo;
                </button>
              )}

              {/* Các số trang */}
              {Array.from({ length: totalPages }, (_, index) => (
                <button
                  key={index + 1}
                  className={`page-btn ${currentPage === index + 1 ? 'active' : ''}`}
                  onClick={() => handlePageChange(index + 1)}
                >
                  {index + 1}
                </button>
              ))}

              {/* Nút sang trang tiếp theo */}
              {currentPage < totalPages && (
                <button
                  className="page-btn"
                  onClick={() => handlePageChange(currentPage + 1)}
                >
                  &raquo;
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      <Sidetool />
      <Footer />
    </div>
  );
}

export default Menu;
