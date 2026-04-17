import React, { useState, useEffect } from 'react'
import axios from 'axios'
import './Category.css'
import AdminSidebar from '../components/AdminSidebar'
import AdminHeader from '../components/AdminHeader'
import PageNumber from '../components/PageNumber'
import BulkActionButtons from "../components/BulkActionButtons"
import * as XLSX from 'xlsx';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faAdd, faEye, faFileExport, faPencilAlt, faRotateBack, faSearch, faTrash } from '@fortawesome/free-solid-svg-icons'

function Category() {
  const [category, setCategory] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('add');
  const [errorMessage, setErrorMessage] = useState('');
  const [selectedIds, setSelectedIds] = useState([]);

  useEffect(() => {
    fetchCategory();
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
    if (selectedIds.length === filteredCategory.length) {
      setSelectedIds([]); // bỏ chọn hết
    } else {
      setSelectedIds(filteredCategory.map(item => item.category_id)); // chọn hết
    }
  };

  const fetchCategory = async () => {
    try {
      const response = await axios.get('http://localhost:4000/api/category');
      setCategory(response.data);
    } catch (error) {
      console.error('Error fetching category:', error);
    }
  };

  const checkCategoryNameExists = (name) => {
    return category.some((category) => 
      category.category_name.toLowerCase() === name.toLowerCase()
    );
  };  

  const addCategory = async (category) => {
    if (checkCategoryNameExists(category.category_name)) {
      setErrorMessage('Tên phân loại đã tồn tại!');
      return;
    }
    try {
      const response = await axios.post('http://localhost:4000/api/category', category);
      setCategory((prevCategories) => [...prevCategories, response.data]); // Thêm phân loại mới vào state
      closeModal(); // Đóng modal
    } catch (error) {
      console.error('Error adding category:', error);
    }
  };  

  const updateCategory = async (category) => {
    const existingCategory = category.category_name.toLowerCase();
    const originalCategory = selectedCategory.category_name.toLowerCase();
  
    if (existingCategory !== originalCategory && checkCategoryNameExists(category.category_name)) {
      setErrorMessage('Tên phân loại đã tồn tại!');
      return;
    }
    
    try {
      await axios.put(`http://localhost:4000/api/category/${category.category_id}`, category);
      fetchCategory();
      closeModal();
    } catch (error) {
      console.error('Error updating category:', error);
    }
  };  

  const deleteCategory = async (category_id) => {
    console.log("Deleting category with ID:", category_id);
    try {
      await axios.delete(`http://localhost:4000/api/category/${category_id}`);
      fetchCategory();
      closeModal();
    } catch (error) {
      console.error('Error deleting category:', error);
    }
  };

  const openModal = (mode, category = null) => {
    setModalMode(mode);
    setSelectedCategory(category || { category_name: '' });
    setIsModalOpen(true);
  };      

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedCategory(null);
    setErrorMessage('');
  };

  function AddModal({ closeModal, addCategory }) {
    const [selectedCategory, setSelectedCategory] = useState({});
  
    const handleChange = (e) => {
      const value = e.target.value.toUpperCase();
      setSelectedCategory((prev) => ({
        ...prev,
        category_name: value,
      }));
    };
  
    const handleAdd = () => {
      if (!selectedCategory.category_name || selectedCategory.category_name.trim() === '') {
        setErrorMessage('Tên phân loại không được để trống!');
        return;
      }
      addCategory(selectedCategory);
    };
  
    return (
      <div>
        <div className="overlay-modal-ad"></div>
        <div className="modal-add">
          <h2>THÊM PHÂN LOẠI</h2>
          <div>
            <label>Tên phân loại:</label>
            <input
              type="text"
              name="category_name"
              value={selectedCategory?.category_name || ''}
              onChange={handleChange}
            />
            {errorMessage && <p className="error-message">{errorMessage}</p>}
          </div>
          <div className="modal-add-btn">
            <button onClick={handleAdd}>Thêm</button>
            <button onClick={closeModal}>Hủy</button>
          </div>
        </div>
      </div>
    );
  }  

  function DetailsModal({ closeModal }) {
    return (
      <>
        <div className="overlay-modal-ad"></div>
        <div className="modal-add">
          <h2>CHI TIẾT PHÂN LOẠI</h2>
          <div className="modal-details-content">
            <p>
              <strong>Mã phân loại:</strong> {selectedCategory.category_id}
            </p>
            <p>
              <strong>Tên phân loại:</strong> {selectedCategory.category_name}
            </p>
          </div>
          <div className="modal-add-btn">
            <button onClick={closeModal}>Đóng</button>
          </div>
        </div>
      </>
    );
  }

  function EditModal({ closeModal, updateCategory, selectedCategory }) {
    const [localCategory, setLocalCategory] = useState(selectedCategory);
  
    const handleChange = (e) => {
      const { name, value } = e.target;
      setLocalCategory({
        ...localCategory,
        [name]: value.toUpperCase(), // Chuyển thành chữ in hoa
      });
    };
  
    const handleUpdate = () => {
      if (!localCategory.category_name || localCategory.category_name.trim() === '') {
        alert('Tên phân loại không được để trống!');
        return;
      }
      updateCategory(localCategory);
    };
  
    return (
      <div>
        <div className="overlay-modal-ad"></div>
        <div className="modal-add">
          <h2>SỬA PHÂN LOẠI</h2>
          <label>Tên phân loại:</label>
          <input
            type="text"
            name="category_name"
            value={localCategory?.category_name || ''}
            onChange={handleChange}
          />
          {errorMessage && <p className="error-message">{errorMessage}</p>}
          <div className="modal-add-btn">
            <button onClick={handleUpdate}>Lưu</button>
            <button onClick={closeModal}>Hủy</button>
          </div>
        </div>
      </div>
    );
  }    

  function DeleteModal({ closeModal, deleteCategory, selectedCategory }) {
    return (
      <div>
        <div className="overlay-modal-ad"></div>
        <div className="modal-add">
          <h2>XÓA PHÂN LOẠI</h2>
          <p style={{ marginBottom: '10px' }}>
            Bạn có chắc muốn <strong>xóa</strong> phân loại
            <b> {selectedCategory.category_name}</b> không?
          </p>
          <div className="modal-add-btn">
            <button
              onClick={() => deleteCategory(selectedCategory.category_id)}
              style={{ backgroundColor: '#cc1f1f' }}
            >
              Xóa
            </button>
            <button onClick={closeModal}>Hủy</button>
          </div>
        </div>
      </div>
    );
  } 

  const [searchTerm, setSearchTerm] = useState('');

  const filteredCategory = category.filter((category) => {
    return (
      (category.category_name.toLowerCase().includes(searchTerm.toLowerCase()))
    );
  });      

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const totalPages = Math.ceil(filteredCategory.length / itemsPerPage);

  const handlePageChange = (pageNumber) => {
    if (pageNumber > 0 && pageNumber <= totalPages) {
      setCurrentPage(pageNumber);
    }
  };

  function exportToExcel(filteredCategory) {
    const formattedCategory = filteredCategory.map((category) => {
      return { ...category };
    });
  
    const ws = XLSX.utils.json_to_sheet(formattedCategory);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Category");
    XLSX.writeFile(wb, "filtered_category.xlsx");
  }

  const [isActive] = useState(false);

  const toggleSearch = () => {
    const searchElement = document.querySelector('.ad-search-pro');
    searchElement.classList.toggle('active');
  };

  return (
    <div className="page-container-cate">
      <AdminSidebar />
      <div>
        <div className='head-admin-cate'>
          <AdminHeader />
        </div>
        <div className="admin-page">
          <div className='ad-filter-search'>
            <div className={`ad-search-pro ${isActive ? 'active' : ''}`}>
              <input
                type="text"
                placeholder="Tìm theo tên"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="admin-pro-search"
              />
              <FontAwesomeIcon
                icon={faSearch}
                className="icon-pro-ad"
                onClick={toggleSearch}
              />
            </div>
          </div>
          <div className='ad-filter-btn-cate'>
            <button onClick={() => openModal('add')}><FontAwesomeIcon icon={faAdd} /></button>
            <button onClick={() => exportToExcel(filteredCategory)}><FontAwesomeIcon icon={faFileExport} /></button>
            <button onClick={() => window.location.reload()}><FontAwesomeIcon icon={faRotateBack} /></button>
          </div>
          <table>
            <thead>
              <tr>
                <th>
                  <input
                    type="checkbox"
                    onChange={handleSelectAll}
                    checked={selectedIds.length === filteredCategory.length && filteredCategory.length > 0}
                  />
                </th>
                <th className='border-top-left'>Mã phân loại</th>
                <th>Tên phân loại</th>
                <th className='border-top-right'>Hành động</th>
              </tr>
            </thead>
            <tbody>
              {filteredCategory
                .slice(indexOfFirstItem, indexOfLastItem)
                .map((category) => (
                  <tr key={category.category_id}>
                    <td>
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(category.category_id)}
                        onChange={() => handleSelectOne(category.category_id)}
                      />
                    </td>
                    <td>{category.category_id}</td>
                    <td>{category.category_name}</td>
                    <td>
                      <button className='btn-table' onClick={() => openModal('details', category)}><FontAwesomeIcon icon={faEye} /></button>
                      <button className='btn-table' onClick={() => openModal('edit', category)}><FontAwesomeIcon icon={faPencilAlt} /></button>
                      <button className='btn-table' onClick={() => openModal('delete', category)}><FontAwesomeIcon icon={faTrash} /></button>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
          <BulkActionButtons
            data={category}
            selectedIds={selectedIds}
            onDelete={deleteCategory}
            onClearSelection={setSelectedIds}
            idField="category_id"
            exportFileName="categories"
            sheetName="Categories"
            minSelection={1}
            messages={{
              selectExport: 'Vui lòng chọn ít nhất 1 phân loại để xuất!',
              selectDelete: 'Vui lòng chọn ít nhất 1 phân loại để xóa!',
              confirmDelete: 'Bạn có chắc muốn xóa các phân loại đã chọn không?'
            }}
          />
          <PageNumber
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={handlePageChange}
          />

          {isModalOpen && (
            <div className="modal">
              <div>
                {modalMode === 'details' && <DetailsModal closeModal={closeModal} />}
                {modalMode === 'edit' && (
                  <EditModal
                    closeModal={closeModal}
                    updateCategory={updateCategory}
                    selectedCategory={selectedCategory}
                  />
                )}
                {modalMode === 'add' && (
                  <AddModal closeModal={closeModal} addCategory={addCategory} selectedCategory={selectedCategory} />
                )}
                {modalMode === 'delete' && (
                  <DeleteModal closeModal={closeModal} deleteCategory={deleteCategory} selectedCategory={selectedCategory} />
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default Category