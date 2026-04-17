import React, { useEffect, useState } from 'react';
import './DetailNews.css';
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import Sidetool from '../components/Sidetool';
import Footer from '../components/Footer';

function DetailNews() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [news, setNews] = useState(null);
  const [relatedNews, setRelatedNews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    window.scrollTo(0, 0);
    fetchNewsDetail();
  }, [id]);

  const fetchNewsDetail = async () => {
    try {
      setLoading(true);
      // Lấy chi tiết tin tức
      const response = await axios.get(`http://localhost:4000/api/tintuc/${id}`);
      setNews(response.data);

      // Lấy tin tức liên quan (trừ tin hiện tại)
      const allNewsResponse = await axios.get('http://localhost:4000/api/news');
      const related = allNewsResponse.data
        .filter(item => item.news_id !== parseInt(id))
        .slice(0, 5);
      setRelatedNews(related);
      
      setLoading(false);
    } catch (error) {
      console.error('Error fetching news detail:', error);
      setLoading(false);
    }
  };

  const handleNewsClick = (newsId) => {
    navigate(`/tintuc/${newsId}`);
  };

  if (loading) {
    return (
      <div>
        <div className='head'>
          <Header />
        </div>
        <div className="loading-container">
          <p>Đang tải...</p>
        </div>
        <Footer />
      </div>
    );
  }

  if (!news) {
    return (
      <div>
        <div className='head'>
          <Header />
        </div>
        <div className="error-container">
          <p>Không tìm thấy tin tức</p>
          <button onClick={() => navigate('/tintuc')} className="back-btn">
            Quay lại trang tin tức
          </button>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div>
      <div className='head'>
        <Header />
      </div>

      <div className="detail-news-container">
        <div className="detail-news-main">
          {/* Breadcrumb */}
          <div className="breadcrumb">
            <a href="/">Trang chủ</a>
            <span> / </span>
            <a href="/tintuc">Tin tức</a>
            <span> / </span>
            <span>{news.news_title}</span>
          </div>

          {/* Tiêu đề */}
          <h1 className="detail-news-title">{news.news_title}</h1>

          {/* Thông tin meta */}
          <div className="detail-news-meta">
            <span className="detail-news-date">
              <i className="far fa-calendar-alt"></i>
              {new Date(news.news_date).toLocaleDateString('vi-VN', {
                day: '2-digit',
                month: '2-digit',
                year: 'numeric'
              })}
            </span>
          </div>

          {/* Ảnh chính */}
          <div className="detail-news-image-wrapper">
            <img
              src={`http://localhost:4000/uploads/news/${news.news_image}`}
              alt={news.news_title}
              className="detail-news-image"
            />
          </div>

          {/* Nội dung */}
          <div 
            className="detail-news-content"
            dangerouslySetInnerHTML={{ __html: news.news_content }}
          />

          {/* Nút quay lại */}
          <div className="detail-news-actions">
            <button onClick={() => navigate('/tintuc')} className="back-to-list-btn">
              <i className="fas fa-arrow-left"></i> Quay lại danh sách tin tức
            </button>
          </div>
        </div>

        {/* Sidebar - Tin liên quan */}
        <div className="detail-news-sidebar">
          <h3 className="sidebar-title">Tin tức liên quan</h3>
          <div className="related-news-list">
            {relatedNews.map((item) => (
              <div
                key={item.news_id}
                className="related-news-item"
                onClick={() => handleNewsClick(item.news_id)}
              >
                <img
                  src={`http://localhost:4000/uploads/news/${item.news_image}`}
                  alt={item.news_title}
                  className="related-news-image"
                />
                <div className="related-news-info">
                  <h4 className="related-news-title">{item.news_title}</h4>
                  <span className="related-news-date">
                    {new Date(item.news_date).toLocaleDateString('vi-VN')}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <Sidetool />
      <Footer />
    </div>
  );
}

export default DetailNews;