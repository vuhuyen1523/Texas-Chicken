import React, { useEffect, useState } from 'react'
import './News.css'
import AdminSidebar from '../components/AdminSidebar'
import AdminHeader from '../components/AdminHeader'
import EmployeeSidebar from '../components/EmployeeSidebar'
import PageNumber from '../components/PageNumber'
import BulkActionButtons from "../components/BulkActionButtons"
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faAdd, faEye, faFileExport, faPencilAlt, faRotateBack, faSearch, faTrash, faXmark } from '@fortawesome/free-solid-svg-icons';
import * as XLSX from 'xlsx';
import axios from 'axios';

function News() {
  const role = localStorage.getItem('role');
  const [news, setNews] = useState([]);
  const [selectedNews, setSelectedNews] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('add');
  const [errorMessage, setErrorMessage] = useState('');
  const [selectedIds, setSelectedIds] = useState([]);

  useEffect(() => {
    fetchNews();
  }, []);

  // Tick chọn hoặc bỏ chọn 1 hàng
  const handleSelectOne = (id) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter(item => item !== id));
    } else {
      setSelectedIds([...selectedIds, id]);
    }
  };

  // Tick chọn tất cả hoặc bỏ chọn tất cả
  const handleSelectAll = () => {
    if (selectedIds.length === filteredNews.length) {
      setSelectedIds([]); // bỏ chọn hết
    } else {
      setSelectedIds(filteredNews.map(item => item.news_id)); // chọn hết
    }
  };

  const fetchNews = async () => {
    try {
      const response = await axios.get('http://localhost:4000/api/news');
      setNews(response.data);
    } catch (error) {
      console.error('Error fetching news:', error);
    }
  };

  const deleteNews = async (news_id) => {
    console.log("Deleting news with ID:", news_id);
    try {
      await axios.delete(`http://localhost:4000/api/news/${news_id}`);
      fetchNews();
      closeModal();
    } catch (error) {
      console.error('Error deleting news:', error);
    }
  };

  const openModal = (mode, newsItem = null) => {
    setModalMode(mode);
    setSelectedNews(newsItem || { news_title: '' });
    setIsModalOpen(true);
  };      

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedNews(null);
    setErrorMessage('');
  };

  function AddModal({ closeModal }) {
    const [imgnews, setImgnews] = useState("");
    const [titlenews, setTitlenews] = useState("");
    const [contentnews, setContentnews] = useState("");
  
    const handleAdd = async (e) => {
      e.preventDefault();

      if (!titlenews || !contentnews) {
        setErrorMessage('Vui lòng nhập đầy đủ thông tin.');
        return;
      }

      const formData = new FormData();

      formData.append("images", imgnews)
      formData.append('news_title', titlenews)
      formData.append('news_content', contentnews)

      try {
        const response = await axios.post('http://localhost:4000/api/news', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        setErrorMessage(response.data.message)
          setTitlenews('');
          setContentnews('');
          setImgnews(null);
          fetchNews(); 
          closeModal();
        } catch (error) {
            console.error('Error adding news:', error);
            console.error('Response data:', error.response.data);
        }
    };
  
    return (
      <div>
        <div className="overlay-modal-ad"></div>
        <div className="modal-add">
          {errorMessage && <p className="error-message">{errorMessage}</p>}
          <h2>THÊM TIN TỨC</h2>
          <form onSubmit={handleAdd}>
          <div>
            <div className="input-upload">
              <label>Hình ảnh tin tức:</label>
              <div className="custom-file-upload">
                <span className="upload-text">
                  {imgnews ? imgnews.name : ""}
                </span>
                <button
                  type="button"
                  className="browse-btn"
                  onClick={() => document.getElementById("fileInput").click()}
                >
                  Tải hình ảnh
                </button>
                <input
                  id="fileInput"
                  type="file"
                  name="news_image"
                  onChange={(e) => setImgnews(e.target.files[0])}
                  accept="image/*"
                  style={{ display: "none" }}
                />
              </div>
            </div>
            <label>Tiêu đề tin tức:</label>
            <input
              className='input-field'
              type="text"
              name="news_title"
              value={titlenews}
              onChange={(e) => setTitlenews(e.target.value)}
            />
            
            <div className="form-group full">
              <label>Nội dung tin tức:</label>
              <textarea
                name="news_content"
                value={contentnews}
                onChange={(e) => setContentnews(e.target.value)}
                rows="6"
              />
            </div>

            
          </div>
          </form>
          <div className="modal-add-btn">
            <button onClick={handleAdd}>Thêm</button>
            <button onClick={closeModal}>Hủy</button>
          </div>
        </div>
      </div>
    );
  }

  function DetailsModal({ newsItem, closeModal }) {
    if (!newsItem) return null;
  
    return (
      <div>
        <div className="overlay-modal-ad" onClick={closeModal}></div>
        <div className='modal-news-detail'>
          <div className="details-card-news">
            <button className="close-btn" onClick={closeModal}>
              <FontAwesomeIcon icon={faXmark} />
            </button>
  
            <div className="details-body">
              {/* Ảnh bên trái */}
              <div className="details-left">
                <div className="image-wrapper">
                  <img
                    src={`http://localhost:4000/uploads/news/${newsItem.news_image}`}
                    alt={newsItem.news_title}
                  />
                </div>
              </div>
  
              {/* Thông tin bên phải */}
              <div className="details-right">
                {/* Tiêu đề */}
                <div className="news-title-section">
                  <h2>{newsItem.news_title}</h2>
                </div>
  
                {/* Thông tin */}
                <div className="info-grid">
                  <div className="info-item">
                    <div className="info-icon">#</div>
                    <div className="info-text">
                      <div className="info-label">Mã tin tức</div>
                      <div className="info-value">{newsItem.news_id}</div>
                    </div>
                  </div>
  
                  <div className="info-item">
                    <div className="info-icon">📅</div>
                    <div className="info-text">
                      <div className="info-label">Ngày đăng</div>
                      <div className="info-value">
                        {new Date(newsItem.news_date).toLocaleDateString('vi-VN')}
                      </div>
                    </div>
                  </div>
  
                  <div className="info-item">
                    <div className="info-icon">👁️</div>
                    <div className="info-text">
                      <div className="info-label">Trạng thái</div>
                      <div className="info-value">
                        <span className={newsItem.news_display ? "status-active-news" : "status-hidden-news"}>
                          {newsItem.news_display ? "Đang hiển thị" : "Đang ẩn"}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
  
                {/* Nội dung */}
                <div className="content-section">
                  <h3 className="content-section-title">Nội dung chi tiết</h3>
                  <div className="content-box">
                    {newsItem.news_content}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  function EditModal({ closeModal, selectedNews }) {
    const [imgnews, setImgnews] = useState(null);
    const [titlenews, setTitlenews] = useState(selectedNews?.news_title || "");
    const [contentnews, setContentnews] = useState(selectedNews?.news_content || "");
    const [displaynews, setDisplaynews] = useState(
      selectedNews?.news_display !== undefined
        ? Number(selectedNews.news_display)
        : 1
    );    
    const [errorMessage, setErrorMessage] = useState("");
    const [oldImageName, setOldImageName] = useState("");

    useEffect(() => {
      if (selectedNews?.news_image) {
        const filename = selectedNews.news_image.split('/').pop();
        setImgnews(null);
        setOldImageName(filename);
      }
    }, [selectedNews]);

    const handleImageChange = (e) => {
      const file = e.target.files[0];
      if (file) {
        setImgnews(file);
      }
    };

    const handleUpdate = async (e) => {
      e.preventDefault();

      if (!titlenews || !contentnews) {
        setErrorMessage("Vui lòng nhập đầy đủ thông tin!");
        return;
      }

      const formData = new FormData();
      if (imgnews) formData.append("images", imgnews);
      formData.append("news_title", titlenews);
      formData.append("news_content", contentnews);
      formData.append("news_display", displaynews);

      try {
        const response = await axios.put(
          `http://localhost:4000/api/news/${selectedNews.news_id}`,
          formData,
          { headers: { "Content-Type": "multipart/form-data" } }
        );
        alert(response.data.message);
        closeModal();
        window.location.reload();
      } catch (error) {
        console.error("Error updating news:", error);
        setErrorMessage("Có lỗi khi cập nhật tin tức!");
      }
    };
  
    return (
      <div>
        <div className="overlay-modal-ad"></div>
        <div className="modal-add">
          {errorMessage && <p className="error-message">{errorMessage}</p>}
          <h2>CẬP NHẬT TIN TỨC</h2>
          <form onSubmit={handleUpdate}>
            <div className="input-upload">
              <label>Hình ảnh tin tức:</label>
              <div className="custom-file-upload">
                <span className="upload-text">
                  {imgnews ? imgnews.name : oldImageName}
                </span>
                <button
                  type="button"
                  className="browse-btn"
                  onClick={() => document.getElementById("editFileInput").click()}
                >
                  Tải hình ảnh
                </button>
                <input
                  id="editFileInput"
                  type="file"
                  name="news_image"
                  onChange={handleImageChange}
                  accept="image/*"
                  style={{ display: "none" }}
                />
              </div>
            </div>

            <label>Tiêu đề tin tức:</label>
            <input
              type="text"
              value={titlenews}
              onChange={(e) => setTitlenews(e.target.value)}
            />

            <div className="form-group full">
              <label>Nội dung:</label>
              <textarea
                value={contentnews}
                onChange={(e) => setContentnews(e.target.value)}
                rows="6"
              />
            </div>

            <div className="form-row">
              

              <div className="form-group half">
                <label>Hiển thị:</label>
                <select
                  value={displaynews}
                  onChange={(e) => setDisplaynews(Number(e.target.value))}
                >
                  <option value={1}>Hiển thị</option>
                  <option value={0}>Ẩn tin tức</option>
                </select>
              </div>
            </div>
          </form>

          <div className="modal-add-btn">
            <button onClick={handleUpdate}>Cập nhật</button>
            <button onClick={closeModal}>Hủy</button>
          </div>
        </div>
      </div>
    );
  }    

  function DeleteModal({ closeModal, deleteNews, selectedNews }) {
    if (!selectedNews) return null;
  
    return (
      <div className="delete-modal-overlay">
        <div className="delete-modal">
          <h2>Xác nhận xóa tin tức</h2>
          <p>
            Bạn có chắc chắn muốn xóa tin tức{" "}
            <strong>{selectedNews.news_title}</strong> không?
          </p>
          <div className="modal-actions">
            <button className="btn-delete" onClick={() => deleteNews(selectedNews.news_id)}>
              Xóa
            </button>
            <button className="btn-cancel" onClick={closeModal}>
              Hủy
            </button>
          </div>
        </div>
      </div>
    );
  }
  
  const [selectedDate, setSelectedDate] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDisplay, setSelectedDisplay] = useState("");
  
  const filteredNews = news.filter((n) => {
    const matchTitle = n.news_title.toLowerCase().includes(searchTerm.toLowerCase());
    const matchDisplay = selectedDisplay
      ? n.news_display === Number(selectedDisplay)
      : true;
  
    // --- LỌC NGÀY ---
    const matchDate = !selectedDate || 
    new Date(n.news_date).toISOString().split('T')[0] === selectedDate;
  
    return matchTitle && matchDisplay && matchDate;
  });  

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const totalPages = Math.ceil(filteredNews.length / itemsPerPage);

  const handlePageChange = (pageNumber) => {
    if (pageNumber > 0 && pageNumber <= totalPages) {
      setCurrentPage(pageNumber);
    }
  };

  function exportToExcel(filteredNews) {
    const formattedNews = filteredNews.map((newsItem) => {
      return { ...newsItem };
    });
  
    const ws = XLSX.utils.json_to_sheet(formattedNews);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "News");
    XLSX.writeFile(wb, "filtered_news.xlsx");
  }

  return (
    <div className="page-container-news">
      {role === 'admin' ? <AdminSidebar /> : <EmployeeSidebar />}
      <div>
        <div className='head-admin_news'>
          <AdminHeader />
        </div>
        <div className='admin-page-news'>
          <div className='ad-filter-search-news'>
            <div className="ad-search-pro-news">
              <input
                type="text"
                placeholder="Tìm theo tiêu đề"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              <FontAwesomeIcon
                icon={faSearch}
                className="icon-pro-ad-news"
              />
            </div>

            {/* Bộ lọc hiển thị */}
            <select
              value={selectedDisplay}
              onChange={(e) => setSelectedDisplay(e.target.value)}
              className="ad-filter-select"
            >
              <option value="">Tất cả hiển thị</option>
              <option value="1">Đang hiển thị</option>
              <option value="0">Đang ẩn</option>
            </select>

            {/* Bộ lọc ngày - CHỈ 1 NGÀY */}
            <div className="ad-filter-date-news">
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                max={new Date().toISOString().split("T")[0]}
              />
            </div>
          </div>
          <div className='ad-filter-btn-news'>
            <button 
              onClick={() => openModal('add')} 
              disabled={role !== 'admin'} 
              className={role !== 'admin' ? 'btn-disabled' : 'btn-news-only'}
              title="Thêm tin tức"
            >
              <FontAwesomeIcon icon={faAdd} />
            </button>

            <button 
              onClick={() => exportToExcel(filteredNews)} 
              disabled={role !== 'admin'} 
              className={role !== 'admin' ? 'btn-disabled' : 'btn-news-only'}
              title="Xuất file"
            >
              <FontAwesomeIcon icon={faFileExport} />
            </button>

            <button title="Tải lại trang" className='btn-news-only' onClick={() => window.location.reload()}>
              <FontAwesomeIcon icon={faRotateBack} />
            </button>
          </div>
          <table>
            <thead>
              <tr>
                <th>
                  <input
                    type="checkbox"
                    onChange={handleSelectAll}
                    checked={selectedIds.length === filteredNews.length && filteredNews.length > 0}
                  />
                </th>
                <th className='border-top-left'>Mã</th>
                <th>Hình ảnh</th>
                <th>Tiêu đề</th>
                <th>Ngày đăng</th>
                <th>Hiển thị</th>
                <th className='border-top-right'>Hành động</th>
              </tr>
            </thead>
            <tbody>
              {filteredNews
                .slice(indexOfFirstItem, indexOfLastItem)
                .map((newsItem) => (
                  <tr key={newsItem.news_id}>
                    <td>
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(newsItem.news_id)}
                        onChange={() => handleSelectOne(newsItem.news_id)}
                      />
                    </td>
                    <td>{newsItem.news_id}</td>
                    <td>
                      <img 
                        src={`http://localhost:4000/uploads/news/${newsItem.news_image}`}
                        alt={newsItem.news_title} 
                        className="news-image"
                      />
                    </td>
                    <td>{newsItem.news_title}</td>
                    <td>{new Date(newsItem.news_date).toLocaleDateString('vi-VN')}</td>
                    <td>
                      <span className={newsItem.news_display ? "status-active" : "status-hidden"}>
                        {newsItem.news_display ? "Đang hiển thị" : "Đang ẩn"}
                      </span>
                    </td>
                    <td>
                      <button className='btn-table' onClick={() => openModal('details', newsItem)}>
                        <FontAwesomeIcon icon={faEye} />
                      </button>

                      <button 
                        onClick={() => openModal('edit', newsItem)} 
                        disabled={role !== 'admin'} 
                        className={role !== 'admin' ? 'btn-disabled' : 'btn-table'}
                      >
                        <FontAwesomeIcon icon={faPencilAlt} />
                      </button>

                      <button 
                        onClick={() => openModal('delete', newsItem)} 
                        disabled={role !== 'admin'} 
                        className={role !== 'admin' ? 'btn-disabled' : 'btn-table'}
                      >
                        <FontAwesomeIcon icon={faTrash} />
                      </button>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
          <BulkActionButtons
            selectedIds={selectedIds}
            deleteCategory={deleteNews}
            setSelectedIds={setSelectedIds}
          />
          <PageNumber
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={handlePageChange}
          />
          
          {isModalOpen && (
            modalMode === 'add' ? (
              <AddModal closeModal={closeModal} />
            ) : modalMode === 'edit' ? (
              <EditModal
                closeModal={closeModal}
                selectedNews={selectedNews}
              />
            ) : modalMode === 'details' ? (
              <DetailsModal
                newsItem={selectedNews}
                closeModal={closeModal}
              />
            ) : modalMode === 'delete' ? (
              <DeleteModal
                closeModal={closeModal}
                deleteNews={deleteNews}
                selectedNews={selectedNews}
              />
            ) : null
          )}
        </div>
      </div>
    </div>
  );
}

export default News;