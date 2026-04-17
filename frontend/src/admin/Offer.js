// import React, { useState, useEffect } from 'react'
// import axios from 'axios'
// import './Offer.css'
// import AdminSidebar from '../components/AdminSidebar'
// import AdminHeader from '../components/AdminHeader'
// import PageNumber from '../components/PageNumber'
// import BulkActionButtons from "../components/BulkActionButtons"
// import * as XLSX from 'xlsx';
// import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
// import { faAdd, faEye, faFileExport, faPencilAlt, faRotateBack, faSearch, faTrash } from '@fortawesome/free-solid-svg-icons'

// function Offer() {
//   const [coupons, setCoupons] = useState([]);
//   const [selectedCoupon, setSelectedCoupon] = useState(null);
//   const [isModalOpen, setIsModalOpen] = useState(false);
//   const [modalMode, setModalMode] = useState('add');
//   const [errorMessage, setErrorMessage] = useState('');
//   const [selectedIds, setSelectedIds] = useState([]);

//   useEffect(() => {
//     fetchCoupons();
//   }, []);

//   // Tick chọn hoặc bỏ chọn 1 hàng
//   const handleSelectOne = (id) => {
//     if (selectedIds.includes(id)) {
//       setSelectedIds(selectedIds.filter(item => item !== id));
//     } else {
//       setSelectedIds([...selectedIds, id]);
//     }
//   };

//   // Tick chọn tất cả hoặc bỏ chọn tất cả
//   const handleSelectAll = () => {
//     if (selectedIds.length === filteredCoupons.length) {
//       setSelectedIds([]);
//     } else {
//       setSelectedIds(filteredCoupons.map(item => item.coupon_id));
//     }
//   };

//   const fetchCoupons = async () => {
//     try {
//       const response = await axios.get('http://localhost:4000/api/coupons');
//       const couponsData = response.data;
      
//       // Tự động cập nhật trạng thái cho các coupon hết hạn hoặc hết lượt
//       const now = new Date();
//       const updatedCoupons = couponsData.map(coupon => {
//         const endDate = new Date(coupon.end_date);
//         const isExpired = now > endDate;
//         const isUsedUp = coupon.usage_limit && coupon.used_count >= coupon.usage_limit;
        
//         // Nếu hết hạn hoặc hết lượt mà vẫn đang active, tự động tắt
//         if ((isExpired || isUsedUp) && coupon.is_active === 1) {
//           return { ...coupon, is_active: 0, auto_disabled: true };
//         }
//         return coupon;
//       });
      
//       setCoupons(updatedCoupons);
      
//       // Gọi API để cập nhật database cho các coupon bị tắt tự động
//       const autoDisabledCoupons = updatedCoupons.filter(c => c.auto_disabled);
//       if (autoDisabledCoupons.length > 0) {
//         autoDisabledCoupons.forEach(async (coupon) => {
//           try {
//             await axios.patch(`http://localhost:4000/api/coupons/${coupon.coupon_id}/auto-disable`);
//           } catch (error) {
//             console.error(`Error auto-disabling coupon ${coupon.coupon_id}:`, error);
//           }
//         });
//       }
//     } catch (error) {
//       console.error('Error fetching coupons:', error);
//     }
//   };

//   const checkCouponCodeExists = (code) => {
//     return coupons.some((coupon) => 
//       coupon.coupon_code && coupon.coupon_code.toLowerCase() === code.toLowerCase()
//     );
//   };  

//   const addCoupon = async (coupon) => {
//     if (checkCouponCodeExists(coupon.coupon_code)) {
//       setErrorMessage('Mã khuyến mãi đã tồn tại!');
//       return;
//     }
    
//     if (new Date(coupon.start_date) > new Date(coupon.end_date)) {
//       setErrorMessage('Ngày bắt đầu phải trước ngày kết thúc!');
//       return;
//     }

//     try {
//       // Format dates to MySQL datetime format
//       const formattedCoupon = {
//         ...coupon,
//         start_date: coupon.start_date ? coupon.start_date.replace('T', ' ') + ':00' : null,
//         end_date: coupon.end_date ? coupon.end_date.replace('T', ' ') + ':00' : null
//       };
      
//       const response = await axios.post('http://localhost:4000/api/coupons', formattedCoupon);
//       setCoupons((prevCoupons) => [...prevCoupons, response.data]);
//       closeModal();
//     } catch (error) {
//       console.error('Error adding coupon:', error);
//       if (error.response && error.response.data && error.response.data.error) {
//         setErrorMessage(error.response.data.error);
//       }
//     }
//   };  

//   const updateCoupon = async (coupon) => {
//     const existingCode = coupon.coupon_code.toLowerCase();
//     const originalCode = selectedCoupon.coupon_code.toLowerCase();
  
//     if (existingCode !== originalCode && checkCouponCodeExists(coupon.coupon_code)) {
//       setErrorMessage('Mã khuyến mãi đã tồn tại!');
//       return;
//     }

//     if (new Date(coupon.start_date) > new Date(coupon.end_date)) {
//       setErrorMessage('Ngày bắt đầu phải trước ngày kết thúc!');
//       return;
//     }
    
//     try {
//       // Format dates to MySQL datetime format
//       const formattedCoupon = {
//         ...coupon,
//         start_date: coupon.start_date ? coupon.start_date.replace('T', ' ') + ':00' : null,
//         end_date: coupon.end_date ? coupon.end_date.replace('T', ' ') + ':00' : null
//       };
      
//       await axios.put(`http://localhost:4000/api/coupons/${coupon.coupon_id}`, formattedCoupon);
//       fetchCoupons();
//       closeModal();
//     } catch (error) {
//       console.error('Error updating coupon:', error);
//       if (error.response && error.response.data && error.response.data.error) {
//         setErrorMessage(error.response.data.error);
//       }
//     }
//   };  

//   const deleteCoupon = async (coupon_id) => {
//     console.log("Deleting coupon with ID:", coupon_id);
//     try {
//       await axios.delete(`http://localhost:4000/api/coupons/${coupon_id}`);
//       fetchCoupons();
//       closeModal();
//     } catch (error) {
//       console.error('Error deleting coupon:', error);
//     }
//   };

//   const openModal = (mode, coupon = null) => {
//     setModalMode(mode);
//     setSelectedCoupon(coupon || { 
//       coupon_code: '', 
//       coupon_description: '', 
//       discount_type: 'percentage',
//       discount_value: 0,
//       min_order_amount: 0,
//       max_discount_amount: null,
//       usage_limit: null,
//       start_date: '',
//       end_date: '',
//       is_active: 1
//     });
//     setIsModalOpen(true);
//   };      

//   const closeModal = () => {
//     setIsModalOpen(false);
//     setSelectedCoupon(null);
//     setErrorMessage('');
//   };

//   function AddModal({ closeModal, addCoupon }) {
//     const [selectedCoupon, setSelectedCoupon] = useState({
//       coupon_code: '',
//       coupon_description: '',
//       discount_type: 'percentage',
//       discount_value: 0,
//       min_order_amount: 0,
//       max_discount_amount: null,
//       usage_limit: null,
//       start_date: '',
//       end_date: '',
//       is_active: 1
//     });
  
//     const handleChange = (e) => {
//       const { name, value, type, checked } = e.target;
//       setSelectedCoupon((prev) => ({
//         ...prev,
//         [name]: type === 'checkbox' ? (checked ? 1 : 0) : 
//                 name === 'coupon_code' ? value.toUpperCase() : value,
//       }));
//     };
  
//     const handleAdd = () => {
//       if (!selectedCoupon.coupon_code || selectedCoupon.coupon_code.trim() === '') {
//         setErrorMessage('Mã khuyến mãi không được để trống!');
//         return;
//       }
//       if (selectedCoupon.discount_value <= 0) {
//         setErrorMessage('Giá trị giảm giá phải lớn hơn 0!');
//         return;
//       }
//       if (selectedCoupon.discount_type === 'percentage' && selectedCoupon.discount_value > 100) {
//         setErrorMessage('Phần trăm giảm giá không được vượt quá 100%!');
//         return;
//       }
//       if (!selectedCoupon.start_date || !selectedCoupon.end_date) {
//         setErrorMessage('Vui lòng chọn ngày bắt đầu và kết thúc!');
//         return;
//       }
//       addCoupon(selectedCoupon);
//     };
  
//     return (
//       <div>
//         <div className="overlay-modal-ad"></div>
//         <div className="modal-add modal-add-offer">
//           <h2>THÊM MÃ GIẢM GIÁ</h2>
//           <div>
//             <label>Mã giảm giá: <span style={{color: 'red'}}>*</span></label>
//             <input
//               type="text"
//               name="coupon_code"
//               value={selectedCoupon?.coupon_code || ''}
//               onChange={handleChange}
//               placeholder="VD: SUMMER2024"
//             />
//           </div>
//           <div>
//             <label>Mô tả:</label>
//             <textarea
//               name="coupon_description"
//               value={selectedCoupon?.coupon_description || ''}
//               onChange={handleChange}
//               rows="2"
//               placeholder="Mô tả về mã giảm giá"
//             />
//           </div>
//           <div>
//             <label>Loại giảm giá: <span style={{color: 'red'}}>*</span></label>
//             <select
//               name="discount_type"
//               value={selectedCoupon?.discount_type || 'percentage'}
//               onChange={handleChange}
//             >
//               <option value="percentage">Phần trăm (%)</option>
//               <option value="fixed">Số tiền cố định (VNĐ)</option>
//             </select>
//           </div>
//           <div>
//             <label>Giá trị giảm: <span style={{color: 'red'}}>*</span></label>
//             <input
//               type="number"
//               name="discount_value"
//               value={selectedCoupon?.discount_value || ''}
//               onChange={handleChange}
//               min="0"
//               placeholder={selectedCoupon?.discount_type === 'percentage' ? 'VD: 25' : 'VD: 50000'}
//             />
//           </div>
//           <div>
//             <label>Đơn hàng tối thiểu (VNĐ):</label>
//             <input
//               type="number"
//               name="min_order_amount"
//               value={selectedCoupon?.min_order_amount || ''}
//               onChange={handleChange}
//               min="0"
//               placeholder="VD: 500000"
//             />
//           </div>
//           <div>
//             <label>Giảm tối đa (VNĐ):</label>
//             <input
//               type="number"
//               name="max_discount_amount"
//               value={selectedCoupon?.max_discount_amount || ''}
//               onChange={handleChange}
//               min="0"
//               placeholder="VD: 200000"
//             />
//           </div>
//           <div>
//             <label>Giới hạn số lần sử dụng:</label>
//             <input
//               type="number"
//               name="usage_limit"
//               value={selectedCoupon?.usage_limit || ''}
//               onChange={handleChange}
//               min="0"
//               placeholder="Để trống nếu không giới hạn"
//             />
//           </div>
//           <div>
//             <label>Ngày bắt đầu: <span style={{color: 'red'}}>*</span></label>
//             <input
//               type="datetime-local"
//               name="start_date"
//               value={selectedCoupon?.start_date || ''}
//               onChange={handleChange}
//             />
//           </div>
//           <div>
//             <label>Ngày kết thúc: <span style={{color: 'red'}}>*</span></label>
//             <input
//               type="datetime-local"
//               name="end_date"
//               value={selectedCoupon?.end_date || ''}
//               onChange={handleChange}
//             />
//           </div>
//           <div>
//             <label>
//               <input
//                 type="checkbox"
//                 name="is_active"
//                 checked={selectedCoupon?.is_active === 1}
//                 onChange={handleChange}
//               />
//               Kích hoạt ngay
//             </label>
//           </div>
//           {errorMessage && <p className="error-message">{errorMessage}</p>}
//           <div className="modal-add-btn">
//             <button onClick={handleAdd}>Thêm</button>
//             <button onClick={closeModal}>Hủy</button>
//           </div>
//         </div>
//       </div>
//     );
//   }  

//   function DetailsModal({ closeModal }) {
//     const formatDate = (dateString) => {
//       if (!dateString) return '';
//       const date = new Date(dateString);
//       return date.toLocaleString('vi-VN');
//     };

//     const formatCurrency = (value) => {
//       return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(value);
//     };

//     return (
//       <>
//         <div className="overlay-modal-ad"></div>
//         <div className="modal-add modal-add-offer">
//           <h2>CHI TIẾT MÃ GIẢM GIÁ</h2>
//           <div className="modal-details-content">
//             <p><strong>Mã:</strong> {selectedCoupon.coupon_code}</p>
//             <p><strong>Mô tả:</strong> {selectedCoupon.coupon_description || 'Không có'}</p>
//             <p><strong>Loại giảm:</strong> {selectedCoupon.discount_type === 'percentage' ? 'Phần trăm' : 'Số tiền cố định'}</p>
//             <p><strong>Giá trị giảm:</strong> {selectedCoupon.discount_type === 'percentage' ? `${selectedCoupon.discount_value}%` : formatCurrency(selectedCoupon.discount_value)}</p>
//             <p><strong>Đơn tối thiểu:</strong> {formatCurrency(selectedCoupon.min_order_amount)}</p>
//             <p><strong>Giảm tối đa:</strong> {selectedCoupon.max_discount_amount ? formatCurrency(selectedCoupon.max_discount_amount) : 'Không giới hạn'}</p>
//             <p><strong>Giới hạn sử dụng:</strong> {selectedCoupon.usage_limit || 'Không giới hạn'}</p>
//             <p><strong>Đã sử dụng:</strong> {selectedCoupon.used_count || 0} lần</p>
//             <p><strong>Ngày bắt đầu:</strong> {formatDate(selectedCoupon.start_date)}</p>
//             <p><strong>Ngày kết thúc:</strong> {formatDate(selectedCoupon.end_date)}</p>
//             <p><strong>Trạng thái:</strong> {selectedCoupon.is_active ? '✅ Đang kích hoạt' : '❌ Đã tắt'}</p>
//           </div>
//           <div className="modal-add-btn">
//             <button onClick={closeModal}>Đóng</button>
//           </div>
//         </div>
//       </>
//     );
//   }

//   function EditModal({ closeModal, updateCoupon, selectedCoupon }) {
//     const [localCoupon, setLocalCoupon] = useState({
//       ...selectedCoupon,
//       start_date: selectedCoupon.start_date ? selectedCoupon.start_date.replace(' ', 'T').slice(0, 16) : '',
//       end_date: selectedCoupon.end_date ? selectedCoupon.end_date.replace(' ', 'T').slice(0, 16) : ''
//     });
  
//     const handleChange = (e) => {
//       const { name, value, type, checked } = e.target;
//       setLocalCoupon({
//         ...localCoupon,
//         [name]: type === 'checkbox' ? (checked ? 1 : 0) :
//                 name === 'coupon_code' ? value.toUpperCase() : value,
//       });
//     };
  
//     const handleUpdate = () => {
//       if (!localCoupon.coupon_code || localCoupon.coupon_code.trim() === '') {
//         setErrorMessage('Mã khuyến mãi không được để trống!');
//         return;
//       }
//       if (localCoupon.discount_value <= 0) {
//         setErrorMessage('Giá trị giảm giá phải lớn hơn 0!');
//         return;
//       }
//       if (localCoupon.discount_type === 'percentage' && localCoupon.discount_value > 100) {
//         setErrorMessage('Phần trăm giảm giá không được vượt quá 100%!');
//         return;
//       }
//       if (!localCoupon.start_date || !localCoupon.end_date) {
//         setErrorMessage('Vui lòng chọn ngày bắt đầu và kết thúc!');
//         return;
//       }
//       updateCoupon(localCoupon);
//     };
  
//     return (
//       <div>
//         <div className="overlay-modal-ad"></div>
//         <div className="modal-add modal-add-offer">
//           <h2>SỬA MÃ GIẢM GIÁ</h2>
//           <div>
//             <label>Mã giảm giá:</label>
//             <input
//               type="text"
//               name="coupon_code"
//               value={localCoupon?.coupon_code || ''}
//               onChange={handleChange}
//             />
//           </div>
//           <div>
//             <label>Mô tả:</label>
//             <textarea
//               name="coupon_description"
//               value={localCoupon?.coupon_description || ''}
//               onChange={handleChange}
//               rows="2"
//             />
//           </div>
//           <div>
//             <label>Loại giảm giá:</label>
//             <select
//               name="discount_type"
//               value={localCoupon?.discount_type || 'percentage'}
//               onChange={handleChange}
//             >
//               <option value="percentage">Phần trăm (%)</option>
//               <option value="fixed">Số tiền cố định (VNĐ)</option>
//             </select>
//           </div>
//           <div>
//             <label>Giá trị giảm:</label>
//             <input
//               type="number"
//               name="discount_value"
//               value={localCoupon?.discount_value || ''}
//               onChange={handleChange}
//               min="0"
//             />
//           </div>
//           <div>
//             <label>Đơn hàng tối thiểu (VNĐ):</label>
//             <input
//               type="number"
//               name="min_order_amount"
//               value={localCoupon?.min_order_amount || ''}
//               onChange={handleChange}
//               min="0"
//             />
//           </div>
//           <div>
//             <label>Giảm tối đa (VNĐ):</label>
//             <input
//               type="number"
//               name="max_discount_amount"
//               value={localCoupon?.max_discount_amount || ''}
//               onChange={handleChange}
//               min="0"
//             />
//           </div>
//           <div>
//             <label>Giới hạn số lần sử dụng:</label>
//             <input
//               type="number"
//               name="usage_limit"
//               value={localCoupon?.usage_limit || ''}
//               onChange={handleChange}
//               min="0"
//             />
//           </div>
//           <div>
//             <label>Ngày bắt đầu:</label>
//             <input
//               type="datetime-local"
//               name="start_date"
//               value={localCoupon?.start_date || ''}
//               onChange={handleChange}
//             />
//           </div>
//           <div>
//             <label>Ngày kết thúc:</label>
//             <input
//               type="datetime-local"
//               name="end_date"
//               value={localCoupon?.end_date || ''}
//               onChange={handleChange}
//             />
//           </div>
//           <div>
//             <label>
//               <input
//                 type="checkbox"
//                 name="is_active"
//                 checked={localCoupon?.is_active === 1}
//                 onChange={handleChange}
//               />
//               Kích hoạt
//             </label>
//           </div>
//           {errorMessage && <p className="error-message">{errorMessage}</p>}
//           <div className="modal-add-btn">
//             <button onClick={handleUpdate}>Lưu</button>
//             <button onClick={closeModal}>Hủy</button>
//           </div>
//         </div>
//       </div>
//     );
//   }    

//   function DeleteModal({ closeModal, deleteCoupon, selectedCoupon }) {
//     return (
//       <div>
//         <div className="overlay-modal-ad"></div>
//         <div className="modal-add">
//           <h2>XÓA MÃ GIẢM GIÁ</h2>
//           <p style={{ marginBottom: '10px' }}>
//             Bạn có chắc muốn <strong>xóa</strong> mã giảm giá
//             <b> {selectedCoupon.coupon_code}</b> không?
//           </p>
//           <div className="modal-add-btn">
//             <button
//               onClick={() => deleteCoupon(selectedCoupon.coupon_id)}
//               style={{ backgroundColor: '#cc1f1f' }}
//             >
//               Xóa
//             </button>
//             <button onClick={closeModal}>Hủy</button>
//           </div>
//         </div>
//       </div>
//     );
//   } 

//   const [searchTerm, setSearchTerm] = useState('');

//   const filteredCoupons = coupons.filter((coupon) => {
//     const code = coupon.coupon_code || '';
//     const description = coupon.coupon_description || '';
//     const search = searchTerm.toLowerCase();
    
//     return (
//       code.toLowerCase().includes(search) ||
//       description.toLowerCase().includes(search)
//     );
//   });      

//   const [currentPage, setCurrentPage] = useState(1);
//   const itemsPerPage = 5;
//   const indexOfLastItem = currentPage * itemsPerPage;
//   const indexOfFirstItem = indexOfLastItem - itemsPerPage;
//   const totalPages = Math.ceil(filteredCoupons.length / itemsPerPage);

//   const handlePageChange = (pageNumber) => {
//     if (pageNumber > 0 && pageNumber <= totalPages) {
//       setCurrentPage(pageNumber);
//     }
//   };

//   function exportToExcel(filteredCoupons) {
//     const formattedCoupons = filteredCoupons.map((coupon) => {
//       return { 
//         'Mã giảm giá': coupon.coupon_code,
//         'Mô tả': coupon.coupon_description || '',
//         'Loại giảm': coupon.discount_type === 'percentage' ? 'Phần trăm' : 'Số tiền',
//         'Giá trị': coupon.discount_value,
//         'Đơn tối thiểu': coupon.min_order_amount,
//         'Giảm tối đa': coupon.max_discount_amount || '',
//         'Giới hạn': coupon.usage_limit || 'Không giới hạn',
//         'Đã dùng': coupon.used_count || 0,
//         'Ngày bắt đầu': new Date(coupon.start_date).toLocaleString('vi-VN'),
//         'Ngày kết thúc': new Date(coupon.end_date).toLocaleString('vi-VN'),
//         'Trạng thái': coupon.is_active ? 'Kích hoạt' : 'Tắt'
//       };
//     });
  
//     const ws = XLSX.utils.json_to_sheet(formattedCoupons);
//     const wb = XLSX.utils.book_new();
//     XLSX.utils.book_append_sheet(wb, ws, "Coupons");
//     XLSX.writeFile(wb, "coupons.xlsx");
//   }

//   const [isActive] = useState(false);

//   const toggleSearch = () => {
//     const searchElement = document.querySelector('.ad-search-pro');
//     searchElement.classList.toggle('active');
//   };

//   const formatDate = (dateString) => {
//     if (!dateString) return '';
//     const date = new Date(dateString);
//     return date.toLocaleDateString('vi-VN');
//   };

//   return (
//     <div className="page-container-offer">
//       <AdminSidebar />
//       <div>
//         <div className='head-admin-offer'>
//           <AdminHeader />
//         </div>
//         <div className="admin-page">
//           <div className='ad-filter-search'>
//             <div className={`ad-search-pro ${isActive ? 'active' : ''}`}>
//               <input
//                 type="text"
//                 placeholder="Tìm theo mã hoặc mô tả"
//                 value={searchTerm}
//                 onChange={(e) => setSearchTerm(e.target.value)}
//                 className="admin-pro-search"
//               />
//               <FontAwesomeIcon
//                 icon={faSearch}
//                 className="icon-pro-ad"
//                 onClick={toggleSearch}
//               />
//             </div>
//           </div>
//           <div className='ad-filter-btn-offer'>
//             <button onClick={() => openModal('add')}><FontAwesomeIcon icon={faAdd} /></button>
//             <button onClick={() => exportToExcel(filteredCoupons)}><FontAwesomeIcon icon={faFileExport} /></button>
//             <button onClick={() => window.location.reload()}><FontAwesomeIcon icon={faRotateBack} /></button>
//           </div>
//           <table>
//             <thead>
//               <tr>
//                 <th>
//                   <input
//                     type="checkbox"
//                     onChange={handleSelectAll}
//                     checked={selectedIds.length === filteredCoupons.length && filteredCoupons.length > 0}
//                   />
//                 </th>
//                 <th className='border-top-left'>Mã</th>
//                 <th>Loại</th>
//                 <th>Giá trị</th>
//                 <th>Đã dùng</th>
//                 <th>Bắt đầu</th>
//                 <th>Kết thúc</th>
//                 <th>Trạng thái</th>
//                 <th className='border-top-right'>Hành động</th>
//               </tr>
//             </thead>
//             <tbody>
//               {filteredCoupons
//                 .slice(indexOfFirstItem, indexOfLastItem)
//                 .map((coupon) => (
//                   <tr key={coupon.coupon_id}>
//                     <td>
//                       <input
//                         type="checkbox"
//                         checked={selectedIds.includes(coupon.coupon_id)}
//                         onChange={() => handleSelectOne(coupon.coupon_id)}
//                       />
//                     </td>
//                     <td>{coupon.coupon_code}</td>
//                     <td>{coupon.discount_type === 'percentage' ? '%' : 'VNĐ'}</td>
//                     <td>{coupon.discount_type === 'percentage' ? `${coupon.discount_value}%` : `${coupon.discount_value.toLocaleString('vi-VN')}đ`}</td>
//                     <td>{coupon.used_count || 0}/{coupon.usage_limit || '∞'}</td>
//                     <td>{formatDate(coupon.start_date)}</td>
//                     <td>{formatDate(coupon.end_date)}</td>
//                     <td>{coupon.is_active ? '✅' : '❌'}</td>
//                     <td>
//                       <button className='btn-table' onClick={() => openModal('details', coupon)}><FontAwesomeIcon icon={faEye} /></button>
//                       <button className='btn-table' onClick={() => openModal('edit', coupon)}><FontAwesomeIcon icon={faPencilAlt} /></button>
//                       <button className='btn-table' onClick={() => openModal('delete', coupon)}><FontAwesomeIcon icon={faTrash} /></button>
//                     </td>
//                   </tr>
//                 ))}
//             </tbody>
//           </table>
//           <BulkActionButtons
//             data={coupons}
//             selectedIds={selectedIds}
//             onDelete={deleteCoupon}
//             onClearSelection={setSelectedIds}
//             idField="coupon_id"
//             exportFileName="coupons"
//             sheetName="Coupons"
//             minSelection={1}
//             messages={{
//               selectExport: 'Vui lòng chọn ít nhất 1 mã giảm giá để xuất!',
//               selectDelete: 'Vui lòng chọn ít nhất 1 mã giảm giá để xóa!',
//               confirmDelete: 'Bạn có chắc muốn xóa các mã giảm giá đã chọn không?'
//             }}
//           />
//           <PageNumber
//             currentPage={currentPage}
//             totalPages={totalPages}
//             onPageChange={handlePageChange}
//           />

//           {isModalOpen && (
//             <div className="modal">
//               <div>
//                 {modalMode === 'details' && <DetailsModal closeModal={closeModal} />}
//                 {modalMode === 'edit' && (
//                   <EditModal
//                     closeModal={closeModal}
//                     updateCoupon={updateCoupon}
//                     selectedCoupon={selectedCoupon}
//                   />
//                 )}
//                 {modalMode === 'add' && (
//                   <AddModal closeModal={closeModal} addCoupon={addCoupon} selectedCoupon={selectedCoupon} />
//                 )}
//                 {modalMode === 'delete' && (
//                   <DeleteModal closeModal={closeModal} deleteCoupon={deleteCoupon} selectedCoupon={selectedCoupon} />
//                 )}
//               </div>
//             </div>
//           )}
//         </div>
//       </div>
//     </div>
//   )
// }

// export default Offer

import React, { useState, useEffect } from 'react'
import axios from 'axios'
import './Offer.css'
import AdminSidebar from '../components/AdminSidebar'
import AdminHeader from '../components/AdminHeader'
import PageNumber from '../components/PageNumber'
import BulkActionButtons from "../components/BulkActionButtons"
import * as XLSX from 'xlsx';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faAdd, faEye, faFileExport, faPencilAlt, faRotateBack, faSearch, faTrash } from '@fortawesome/free-solid-svg-icons'

function Offer() {
  const [coupons, setCoupons] = useState([]);
  const [selectedCoupon, setSelectedCoupon] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('add');
  const [errorMessage, setErrorMessage] = useState('');
  const [selectedIds, setSelectedIds] = useState([]);

  useEffect(() => {
    fetchCoupons();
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
    if (selectedIds.length === filteredCoupons.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredCoupons.map(item => item.coupon_id));
    }
  };

  const fetchCoupons = async () => {
    try {
      const response = await axios.get('http://localhost:4000/api/coupons');
      const couponsData = response.data;
      
      // Tự động cập nhật trạng thái cho các coupon hết hạn hoặc hết lượt
      const now = new Date();
      const updatedCoupons = couponsData.map(coupon => {
        const endDate = new Date(coupon.end_date);
        const isExpired = now > endDate;
        const isUsedUp = coupon.usage_limit && coupon.used_count >= coupon.usage_limit;
        
        // Nếu hết hạn hoặc hết lượt mà vẫn đang active, tự động tắt
        if ((isExpired || isUsedUp) && coupon.is_active === 1) {
          return { ...coupon, is_active: 0, auto_disabled: true };
        }
        return coupon;
      });
      
      setCoupons(updatedCoupons);
      
      // Gọi API để cập nhật database cho các coupon bị tắt tự động
      const autoDisabledCoupons = updatedCoupons.filter(c => c.auto_disabled);
      if (autoDisabledCoupons.length > 0) {
        autoDisabledCoupons.forEach(async (coupon) => {
          try {
            await axios.patch(`http://localhost:4000/api/coupons/${coupon.coupon_id}/auto-disable`);
          } catch (error) {
            console.error(`Error auto-disabling coupon ${coupon.coupon_id}:`, error);
          }
        });
      }
    } catch (error) {
      console.error('Error fetching coupons:', error);
    }
  };

  const checkCouponCodeExists = (code) => {
    return coupons.some((coupon) => 
      coupon.coupon_code && coupon.coupon_code.toLowerCase() === code.toLowerCase()
    );
  };  

  const addCoupon = async (coupon) => {
    if (checkCouponCodeExists(coupon.coupon_code)) {
      setErrorMessage('Mã khuyến mãi đã tồn tại!');
      return;
    }
    
    if (new Date(coupon.start_date) > new Date(coupon.end_date)) {
      setErrorMessage('Ngày bắt đầu phải trước ngày kết thúc!');
      return;
    }

    try {
      // Format dates to MySQL datetime format
      const formattedCoupon = {
        ...coupon,
        start_date: coupon.start_date ? coupon.start_date.replace('T', ' ') + ':00' : null,
        end_date: coupon.end_date ? coupon.end_date.replace('T', ' ') + ':00' : null
      };
      
      const response = await axios.post('http://localhost:4000/api/coupons', formattedCoupon);
      setCoupons((prevCoupons) => [...prevCoupons, response.data]);
      closeModal();
    } catch (error) {
      console.error('Error adding coupon:', error);
      if (error.response && error.response.data && error.response.data.error) {
        setErrorMessage(error.response.data.error);
      }
    }
  };  

  const updateCoupon = async (coupon) => {
    const existingCode = coupon.coupon_code.toLowerCase();
    const originalCode = selectedCoupon.coupon_code.toLowerCase();
  
    if (existingCode !== originalCode && checkCouponCodeExists(coupon.coupon_code)) {
      setErrorMessage('Mã khuyến mãi đã tồn tại!');
      return;
    }

    if (new Date(coupon.start_date) > new Date(coupon.end_date)) {
      setErrorMessage('Ngày bắt đầu phải trước ngày kết thúc!');
      return;
    }
    
    try {
      // Format dates to MySQL datetime format
      const formattedCoupon = {
        ...coupon,
        start_date: coupon.start_date ? coupon.start_date.replace('T', ' ') + ':00' : null,
        end_date: coupon.end_date ? coupon.end_date.replace('T', ' ') + ':00' : null
      };
      
      await axios.put(`http://localhost:4000/api/coupons/${coupon.coupon_id}`, formattedCoupon);
      fetchCoupons();
      closeModal();
    } catch (error) {
      console.error('Error updating coupon:', error);
      if (error.response && error.response.data && error.response.data.error) {
        setErrorMessage(error.response.data.error);
      }
    }
  };  

  const deleteCoupon = async (coupon_id) => {
    console.log("Deleting coupon with ID:", coupon_id);
    try {
      await axios.delete(`http://localhost:4000/api/coupons/${coupon_id}`);
      fetchCoupons();
      closeModal();
    } catch (error) {
      console.error('Error deleting coupon:', error);
    }
  };

  const openModal = (mode, coupon = null) => {
    setModalMode(mode);
    setSelectedCoupon(coupon || { 
      coupon_code: '', 
      coupon_description: '', 
      discount_type: 'percentage',
      discount_value: 0,
      min_order_amount: 0,
      max_discount_amount: null,
      usage_limit: null,
      start_date: '',
      end_date: '',
      is_active: 1
    });
    setIsModalOpen(true);
  };      

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedCoupon(null);
    setErrorMessage('');
  };

  function AddModal({ closeModal, addCoupon }) {
    const [selectedCoupon, setSelectedCoupon] = useState({
      coupon_code: '',
      coupon_description: '',
      discount_type: 'percentage',
      discount_value: 0,
      min_order_amount: 0,
      max_discount_amount: null,
      usage_limit: null,
      start_date: '',
      end_date: '',
      is_active: 1
    });
  
    const handleChange = (e) => {
      const { name, value, type, checked } = e.target;
      setSelectedCoupon((prev) => ({
        ...prev,
        [name]: type === 'checkbox' ? (checked ? 1 : 0) : 
                name === 'coupon_code' ? value.toUpperCase() : value,
      }));
    };
  
    const handleAdd = () => {
      if (!selectedCoupon.coupon_code || selectedCoupon.coupon_code.trim() === '') {
        setErrorMessage('Mã khuyến mãi không được để trống!');
        return;
      }
      if (selectedCoupon.discount_value <= 0) {
        setErrorMessage('Giá trị giảm giá phải lớn hơn 0!');
        return;
      }
      if (selectedCoupon.discount_type === 'percentage' && selectedCoupon.discount_value > 100) {
        setErrorMessage('Phần trăm giảm giá không được vượt quá 100%!');
        return;
      }
      if (!selectedCoupon.start_date || !selectedCoupon.end_date) {
        setErrorMessage('Vui lòng chọn ngày bắt đầu và kết thúc!');
        return;
      }
      addCoupon(selectedCoupon);
    };
  
    return (
      <div>
        <div className="overlay-modal-ad"></div>
        <div className="modal-add modal-add-offer">
          <h2>THÊM MÃ GIẢM GIÁ</h2>
          <div>
            <label>Mã giảm giá: <span style={{color: 'red'}}>*</span></label>
            <input
              type="text"
              name="coupon_code"
              value={selectedCoupon?.coupon_code || ''}
              onChange={handleChange}
              placeholder="VD: SUMMER2024"
            />
          </div>
          <div>
            <label>Mô tả:</label>
            <textarea
              name="coupon_description"
              value={selectedCoupon?.coupon_description || ''}
              onChange={handleChange}
              rows="2"
              placeholder="Mô tả về mã giảm giá"
            />
          </div>
          <div>
            <label>Loại giảm giá: <span style={{color: 'red'}}>*</span></label>
            <select
              name="discount_type"
              value={selectedCoupon?.discount_type || 'percentage'}
              onChange={handleChange}
            >
              <option value="percentage">Phần trăm (%)</option>
              <option value="fixed">Số tiền cố định (VNĐ)</option>
            </select>
          </div>
          <div>
            <label>Giá trị giảm: <span style={{color: 'red'}}>*</span></label>
            <input
              type="number"
              name="discount_value"
              value={selectedCoupon?.discount_value || ''}
              onChange={handleChange}
              min="0"
              placeholder={selectedCoupon?.discount_type === 'percentage' ? 'VD: 25' : 'VD: 50000'}
            />
          </div>
          <div>
            <label>Đơn hàng tối thiểu (VNĐ):</label>
            <input
              type="number"
              name="min_order_amount"
              value={selectedCoupon?.min_order_amount || ''}
              onChange={handleChange}
              min="0"
              placeholder="VD: 500000"
            />
          </div>
          <div>
            <label>Giảm tối đa (VNĐ):</label>
            <input
              type="number"
              name="max_discount_amount"
              value={selectedCoupon?.max_discount_amount || ''}
              onChange={handleChange}
              min="0"
              placeholder="VD: 200000"
            />
          </div>
          <div>
            <label>Giới hạn số lần sử dụng:</label>
            <input
              type="number"
              name="usage_limit"
              value={selectedCoupon?.usage_limit || ''}
              onChange={handleChange}
              min="0"
              placeholder="Để trống nếu không giới hạn"
            />
          </div>
          <div>
            <label>Ngày bắt đầu: <span style={{color: 'red'}}>*</span></label>
            <input
              type="datetime-local"
              name="start_date"
              value={selectedCoupon?.start_date || ''}
              onChange={handleChange}
            />
          </div>
          <div>
            <label>Ngày kết thúc: <span style={{color: 'red'}}>*</span></label>
            <input
              type="datetime-local"
              name="end_date"
              value={selectedCoupon?.end_date || ''}
              onChange={handleChange}
            />
          </div>
          <div>
            <label>
              <input
                type="checkbox"
                name="is_active"
                checked={selectedCoupon?.is_active === 1}
                onChange={handleChange}
              />
              Kích hoạt ngay
            </label>
          </div>
          {errorMessage && <p className="error-message">{errorMessage}</p>}
          <div className="modal-add-btn">
            <button onClick={handleAdd}>Thêm</button>
            <button onClick={closeModal}>Hủy</button>
          </div>
        </div>
      </div>
    );
  }  

  function DetailsModal({ closeModal }) {
    const formatDate = (dateString) => {
      if (!dateString) return '';
      const date = new Date(dateString);
      return date.toLocaleString('vi-VN');
    };

    const formatCurrency = (value) => {
      return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(value);
    };

    return (
      <>
        <div className="overlay-modal-ad"></div>
        <div className="modal-add modal-add-offer">
          <h2>CHI TIẾT MÃ GIẢM GIÁ</h2>
          <div className="modal-details-content">
            <p><strong>Mã:</strong> {selectedCoupon.coupon_code}</p>
            <p><strong>Mô tả:</strong> {selectedCoupon.coupon_description || 'Không có'}</p>
            <p><strong>Loại giảm:</strong> {selectedCoupon.discount_type === 'percentage' ? 'Phần trăm' : 'Số tiền cố định'}</p>
            <p><strong>Giá trị giảm:</strong> {selectedCoupon.discount_type === 'percentage' ? `${selectedCoupon.discount_value}%` : formatCurrency(selectedCoupon.discount_value)}</p>
            <p><strong>Đơn tối thiểu:</strong> {formatCurrency(selectedCoupon.min_order_amount)}</p>
            <p><strong>Giảm tối đa:</strong> {selectedCoupon.max_discount_amount ? formatCurrency(selectedCoupon.max_discount_amount) : 'Không giới hạn'}</p>
            <p><strong>Giới hạn sử dụng:</strong> {selectedCoupon.usage_limit || 'Không giới hạn'}</p>
            <p><strong>Đã sử dụng:</strong> {selectedCoupon.used_count || 0} lần</p>
            <p><strong>Ngày bắt đầu:</strong> {formatDate(selectedCoupon.start_date)}</p>
            <p><strong>Ngày kết thúc:</strong> {formatDate(selectedCoupon.end_date)}</p>
            <p><strong>Trạng thái:</strong> {selectedCoupon.is_active ? '✅ Đang kích hoạt' : '❌ Đã tắt'}</p>
          </div>
          <div className="modal-add-btn">
            <button onClick={closeModal}>Đóng</button>
          </div>
        </div>
      </>
    );
  }

  function EditModal({ closeModal, updateCoupon, selectedCoupon }) {
    const [localCoupon, setLocalCoupon] = useState({
      ...selectedCoupon,
      start_date: selectedCoupon.start_date ? selectedCoupon.start_date.replace(' ', 'T').slice(0, 16) : '',
      end_date: selectedCoupon.end_date ? selectedCoupon.end_date.replace(' ', 'T').slice(0, 16) : ''
    });
  
    const handleChange = (e) => {
      const { name, value, type, checked } = e.target;
      setLocalCoupon({
        ...localCoupon,
        [name]: type === 'checkbox' ? (checked ? 1 : 0) :
                name === 'coupon_code' ? value.toUpperCase() : value,
      });
    };
  
    const handleUpdate = () => {
      if (!localCoupon.coupon_code || localCoupon.coupon_code.trim() === '') {
        setErrorMessage('Mã khuyến mãi không được để trống!');
        return;
      }
      if (localCoupon.discount_value <= 0) {
        setErrorMessage('Giá trị giảm giá phải lớn hơn 0!');
        return;
      }
      if (localCoupon.discount_type === 'percentage' && localCoupon.discount_value > 100) {
        setErrorMessage('Phần trăm giảm giá không được vượt quá 100%!');
        return;
      }
      if (!localCoupon.start_date || !localCoupon.end_date) {
        setErrorMessage('Vui lòng chọn ngày bắt đầu và kết thúc!');
        return;
      }
      updateCoupon(localCoupon);
    };
  
    return (
      <div>
        <div className="overlay-modal-ad"></div>
        <div className="modal-add modal-add-offer">
          <h2>SỬA MÃ GIẢM GIÁ</h2>
          <div>
            <label>Mã giảm giá:</label>
            <input
              type="text"
              name="coupon_code"
              value={localCoupon?.coupon_code || ''}
              onChange={handleChange}
            />
          </div>
          <div>
            <label>Mô tả:</label>
            <textarea
              name="coupon_description"
              value={localCoupon?.coupon_description || ''}
              onChange={handleChange}
              rows="2"
            />
          </div>
          <div>
            <label>Loại giảm giá:</label>
            <select
              name="discount_type"
              value={localCoupon?.discount_type || 'percentage'}
              onChange={handleChange}
            >
              <option value="percentage">Phần trăm (%)</option>
              <option value="fixed">Số tiền cố định (VNĐ)</option>
            </select>
          </div>
          <div>
            <label>Giá trị giảm:</label>
            <input
              type="number"
              name="discount_value"
              value={localCoupon?.discount_value || ''}
              onChange={handleChange}
              min="0"
            />
          </div>
          <div>
            <label>Đơn hàng tối thiểu (VNĐ):</label>
            <input
              type="number"
              name="min_order_amount"
              value={localCoupon?.min_order_amount || ''}
              onChange={handleChange}
              min="0"
            />
          </div>
          <div>
            <label>Giảm tối đa (VNĐ):</label>
            <input
              type="number"
              name="max_discount_amount"
              value={localCoupon?.max_discount_amount || ''}
              onChange={handleChange}
              min="0"
            />
          </div>
          <div>
            <label>Giới hạn số lần sử dụng:</label>
            <input
              type="number"
              name="usage_limit"
              value={localCoupon?.usage_limit || ''}
              onChange={handleChange}
              min="0"
            />
          </div>
          <div>
            <label>Ngày bắt đầu:</label>
            <input
              type="datetime-local"
              name="start_date"
              value={localCoupon?.start_date || ''}
              onChange={handleChange}
            />
          </div>
          <div>
            <label>Ngày kết thúc:</label>
            <input
              type="datetime-local"
              name="end_date"
              value={localCoupon?.end_date || ''}
              onChange={handleChange}
            />
          </div>
          <div>
            <label>
              <input
                type="checkbox"
                name="is_active"
                checked={localCoupon?.is_active === 1}
                onChange={handleChange}
              />
              Kích hoạt
            </label>
          </div>
          {errorMessage && <p className="error-message">{errorMessage}</p>}
          <div className="modal-add-btn">
            <button onClick={handleUpdate}>Lưu</button>
            <button onClick={closeModal}>Hủy</button>
          </div>
        </div>
      </div>
    );
  }    

  function DeleteModal({ closeModal, deleteCoupon, selectedCoupon }) {
    return (
      <div>
        <div className="overlay-modal-ad"></div>
        <div className="modal-add">
          <h2>XÓA MÃ GIẢM GIÁ</h2>
          <p style={{ marginBottom: '10px' }}>
            Bạn có chắc muốn <strong>xóa</strong> mã giảm giá
            <b> {selectedCoupon.coupon_code}</b> không?
          </p>
          <div className="modal-add-btn">
            <button
              onClick={() => deleteCoupon(selectedCoupon.coupon_id)}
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
  const [filterStatus, setFilterStatus] = useState('all'); // all, active, inactive, expired, used_up
  const [filterType, setFilterType] = useState('all'); // all, percentage, fixed
  const [sortBy, setSortBy] = useState('newest'); // newest, oldest, name_asc, name_desc, discount_high, discount_low

  const filteredCoupons = coupons.filter((coupon) => {
    const code = coupon.coupon_code || '';
    const description = coupon.coupon_description || '';
    const search = searchTerm.toLowerCase();
    
    // Tìm kiếm
    const matchSearch = code.toLowerCase().includes(search) || description.toLowerCase().includes(search);
    
    // Lọc theo trạng thái
    const now = new Date();
    const endDate = new Date(coupon.end_date);
    const isExpired = now > endDate;
    const isUsedUp = coupon.usage_limit && coupon.used_count >= coupon.usage_limit;
    
    let matchStatus = true;
    if (filterStatus === 'active') {
      matchStatus = coupon.is_active === 1 && !isExpired && !isUsedUp;
    } else if (filterStatus === 'inactive') {
      matchStatus = coupon.is_active === 0;
    } else if (filterStatus === 'expired') {
      matchStatus = isExpired;
    } else if (filterStatus === 'used_up') {
      matchStatus = isUsedUp;
    }
    
    // Lọc theo loại giảm giá
    let matchType = true;
    if (filterType !== 'all') {
      matchType = coupon.discount_type === filterType;
    }
    
    return matchSearch && matchStatus && matchType;
  }).sort((a, b) => {
    // Sắp xếp
    switch (sortBy) {
      case 'newest':
        return new Date(b.created_at) - new Date(a.created_at);
      case 'oldest':
        return new Date(a.created_at) - new Date(b.created_at);
      case 'name_asc':
        return a.coupon_code.localeCompare(b.coupon_code);
      case 'name_desc':
        return b.coupon_code.localeCompare(a.coupon_code);
      case 'discount_high':
        return b.discount_value - a.discount_value;
      case 'discount_low':
        return a.discount_value - b.discount_value;
      default:
        return 0;
    }
  });
  
  const resetFilters = () => {
    setSearchTerm('');
    setFilterStatus('all');
    setFilterType('all');
    setSortBy('newest');
  };      

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const totalPages = Math.ceil(filteredCoupons.length / itemsPerPage);

  const handlePageChange = (pageNumber) => {
    if (pageNumber > 0 && pageNumber <= totalPages) {
      setCurrentPage(pageNumber);
    }
  };

  function exportToExcel(filteredCoupons) {
    const formattedCoupons = filteredCoupons.map((coupon) => {
      return { 
        'Mã giảm giá': coupon.coupon_code,
        'Mô tả': coupon.coupon_description || '',
        'Loại giảm': coupon.discount_type === 'percentage' ? 'Phần trăm' : 'Số tiền',
        'Giá trị': coupon.discount_value,
        'Đơn tối thiểu': coupon.min_order_amount,
        'Giảm tối đa': coupon.max_discount_amount || '',
        'Giới hạn': coupon.usage_limit || 'Không giới hạn',
        'Đã dùng': coupon.used_count || 0,
        'Ngày bắt đầu': new Date(coupon.start_date).toLocaleString('vi-VN'),
        'Ngày kết thúc': new Date(coupon.end_date).toLocaleString('vi-VN'),
        'Trạng thái': coupon.is_active ? 'Kích hoạt' : 'Tắt'
      };
    });
  
    const ws = XLSX.utils.json_to_sheet(formattedCoupons);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Coupons");
    XLSX.writeFile(wb, "coupons.xlsx");
  }

  const [isActive] = useState(false);

  const toggleSearch = () => {
    const searchElement = document.querySelector('.ad-search-pro');
    searchElement.classList.toggle('active');
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('vi-VN');
  };

  return (
    <div className="page-container-offer">
      <AdminSidebar />
      <div>
        <div className='head-admin-offer'>
          <AdminHeader />
        </div>
        <div className="admin-page">
          <div className='ad-filter-container'>
            <div className='ad-filter-search'>
              <div className={`ad-search-pro ${isActive ? 'active' : ''}`}>
                <input
                  type="text"
                  placeholder="Tìm theo mã hoặc mô tả"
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
            
            <div className='ad-filters'>
              <select 
                className='filter-select' 
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
              >
                <option value="all">Tất cả trạng thái</option>
                <option value="active">✅ Đang hoạt động</option>
                <option value="inactive">❌ Đã tắt</option>
                <option value="expired">⏰ Hết hạn</option>
                <option value="used_up">🔒 Hết lượt</option>
              </select>
              
              <select 
                className='filter-select'
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
              >
                <option value="all">Tất cả loại</option>
                <option value="percentage">% Phần trăm</option>
                <option value="fixed">💰 Số tiền cố định</option>
              </select>
              
              <select 
                className='filter-select'
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="newest">Mới nhất</option>
                <option value="oldest">Cũ nhất</option>
                <option value="name_asc">Tên A-Z</option>
                <option value="name_desc">Tên Z-A</option>
                <option value="discount_high">Giảm giá cao → thấp</option>
                <option value="discount_low">Giảm giá thấp → cao</option>
              </select>
              
              
            </div>
          </div>
          
          <div className='ad-filter-btn-offer'>
            <button onClick={() => openModal('add')}><FontAwesomeIcon icon={faAdd} /></button>
            <button onClick={() => exportToExcel(filteredCoupons)}><FontAwesomeIcon icon={faFileExport} /></button>
            <button onClick={() => window.location.reload()}><FontAwesomeIcon icon={faRotateBack} /></button>
          </div>
          <table>
            <thead>
              <tr>
                <th>
                  <input
                    type="checkbox"
                    onChange={handleSelectAll}
                    checked={selectedIds.length === filteredCoupons.length && filteredCoupons.length > 0}
                  />
                </th>
                <th className='border-top-left'>Mã</th>
                <th>Loại</th>
                <th>Giá trị</th>
                <th>Đã dùng</th>
                <th>Bắt đầu</th>
                <th>Kết thúc</th>
                <th>Trạng thái</th>
                <th className='border-top-right'>Hành động</th>
              </tr>
            </thead>
            <tbody>
              {filteredCoupons
                .slice(indexOfFirstItem, indexOfLastItem)
                .map((coupon) => (
                  <tr key={coupon.coupon_id}>
                    <td>
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(coupon.coupon_id)}
                        onChange={() => handleSelectOne(coupon.coupon_id)}
                      />
                    </td>
                    <td>{coupon.coupon_code}</td>
                    <td>{coupon.discount_type === 'percentage' ? '%' : 'VNĐ'}</td>
                    <td>{coupon.discount_type === 'percentage' ? `${coupon.discount_value}%` : `${coupon.discount_value.toLocaleString('vi-VN')}đ`}</td>
                    <td>{coupon.used_count || 0}/{coupon.usage_limit || '∞'}</td>
                    <td>{formatDate(coupon.start_date)}</td>
                    <td>{formatDate(coupon.end_date)}</td>
                    <td>
                      {(() => {
                        const now = new Date();
                        const endDate = new Date(coupon.end_date);
                        const isExpired = now > endDate;
                        const isUsedUp = coupon.usage_limit && coupon.used_count >= coupon.usage_limit;
                        
                        if (isExpired || isUsedUp) {
                          return (
                            <span title={isExpired ? 'Đã hết hạn' : 'Đã hết lượt sử dụng'}>
                              ❌
                            </span>
                          );
                        }
                        return coupon.is_active ? '✅' : '❌';
                      })()}
                    </td>
                    <td>
                      <button className='btn-table' onClick={() => openModal('details', coupon)}><FontAwesomeIcon icon={faEye} /></button>
                      <button className='btn-table' onClick={() => openModal('edit', coupon)}><FontAwesomeIcon icon={faPencilAlt} /></button>
                      <button className='btn-table' onClick={() => openModal('delete', coupon)}><FontAwesomeIcon icon={faTrash} /></button>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
          <BulkActionButtons
            data={coupons}
            selectedIds={selectedIds}
            onDelete={deleteCoupon}
            onClearSelection={setSelectedIds}
            idField="coupon_id"
            exportFileName="coupons"
            sheetName="Coupons"
            minSelection={1}
            messages={{
              selectExport: 'Vui lòng chọn ít nhất 1 mã giảm giá để xuất!',
              selectDelete: 'Vui lòng chọn ít nhất 1 mã giảm giá để xóa!',
              confirmDelete: 'Bạn có chắc muốn xóa các mã giảm giá đã chọn không?'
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
                    updateCoupon={updateCoupon}
                    selectedCoupon={selectedCoupon}
                  />
                )}
                {modalMode === 'add' && (
                  <AddModal closeModal={closeModal} addCoupon={addCoupon} selectedCoupon={selectedCoupon} />
                )}
                {modalMode === 'delete' && (
                  <DeleteModal closeModal={closeModal} deleteCoupon={deleteCoupon} selectedCoupon={selectedCoupon} />
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default Offer