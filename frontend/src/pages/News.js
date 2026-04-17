import React, { useEffect, useState } from 'react';
import './News.css';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import Banner from '../images/banner-news.jpg';
import Header from '../components/Header';
import Sidetool from '../components/Sidetool';
import Footer from '../components/Footer';

function News() {
  const [newsList, setNewsList] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const navigate = useNavigate();
  const itemsPerPage = 4;

  useEffect(() => {
    window.scrollTo(0, 0);
    fetchNews();
  }, []);

  const fetchNews = async () => {
    try {
      const response = await axios.get('http://localhost:4000/api/news');
      setNewsList(response.data);
    } catch (error) {
      console.error('Error fetching news:', error);
    }
  };

  // Tính toán số trang
  const totalPages = Math.ceil(newsList.length / itemsPerPage);

  // Lấy tin tức cho trang hiện tại
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentNews = newsList.slice(indexOfFirstItem, indexOfLastItem);

  // Chuyển trang
  const paginate = (pageNumber) => {
    setCurrentPage(pageNumber);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Chuyển đến trang chi tiết
  const handleNewsClick = (newsId) => {
    navigate(`/tintuc/${newsId}`);
  };

  return (
    <div>
      <div className='head'>
        <Header />
      </div>
      <div className='inner-banner'>
        <a href='/'><img src={Banner} alt='' /></a>
        <p>TIN TỨC</p>
      </div>
      <div className="news-list">
        {currentNews.map((item) => (
          <div 
            key={item.news_id} 
            className="news-item"
            onClick={() => handleNewsClick(item.news_id)}
          >
            <img
              src={`http://localhost:4000/uploads/news/${item.news_image}`}
              alt={item.news_title}
              className="news-image"
            />
            <div className="news-content">
              <h3 className="news-title">{item.news_title}</h3>
              <p className="news-summary">{item.news_summary}</p>
              <span className="news-date">
                {new Date(item.news_date).toLocaleDateString('vi-VN')}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Phân trang */}
      {totalPages > 1 && (
        <div className="pagination-news">
          <button
            onClick={() => paginate(currentPage - 1)}
            disabled={currentPage === 1}
            className="pagination-btn"
          >
            &laquo; Trước
          </button>

          {[...Array(totalPages)].map((_, index) => (
            <button
              key={index + 1}
              onClick={() => paginate(index + 1)}
              className={`pagination-btn ${currentPage === index + 1 ? 'active' : ''}`}
            >
              {index + 1}
            </button>
          ))}

          <button
            onClick={() => paginate(currentPage + 1)}
            disabled={currentPage === totalPages}
            className="pagination-btn"
          >
            Sau &raquo;
          </button>
        </div>
      )}

      <Sidetool />
      <Footer />
    </div>
  );
}

export default News;