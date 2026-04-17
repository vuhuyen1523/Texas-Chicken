import React, { useEffect, useState } from 'react'
import './Product.css'
import AdminSidebar from '../components/AdminSidebar'
import AdminHeader from '../components/AdminHeader'
import EmployeeSidebar from '../components/EmployeeSidebar'
import PageNumber from '../components/PageNumber'
import BulkActionButtons from "../components/BulkActionButtons"
import Select from "react-select"
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faAdd, faEye, faFileExport, faPencilAlt, faRotateBack, faSearch, faTrash, faXmark } from '@fortawesome/free-solid-svg-icons';
import * as XLSX from 'xlsx';
import axios from 'axios';

function Product() {
  const role = localStorage.getItem('role');
  const [product, setProduct] = useState([]);
  const [category, setCategory] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('add');
  const [errorMessage, setErrorMessage] = useState('');
  const [selectedIds, setSelectedIds] = useState([]);
  const options = category.map((cat) => ({
    value: cat.category_id,
    label: cat.category_name
  }));

  useEffect(() => {
    fetchProduct();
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
    if (selectedIds.length === filteredProduct.length) {
      setSelectedIds([]); // bỏ chọn hết
    } else {
      setSelectedIds(filteredProduct.map(item => item.product_id)); // chọn hết
    }
  };

  const fetchProduct = async () => {
    try {
      const response = await axios.get('http://localhost:4000/api/products');
      setProduct(response.data);
    } catch (error) {
      console.error('Error fetching product:', error);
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

  const deleteProduct = async (product_id) => {
    console.log("Deleting product with ID:", product_id);
    try {
      await axios.delete(`http://localhost:4000/api/products/${product_id}`);
      fetchProduct();
      closeModal();
    } catch (error) {
      console.error('Error deleting product:', error);
    }
  };

  const openModal = (mode, product = null) => {
    setModalMode(mode);
    setSelectedProduct(product || { product_name: '' });
    setIsModalOpen(true);
  };      

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedProduct(null);
    setErrorMessage('');
  };

  function AddModal({ closeModal }) {
    const [imgproduct, setImgproduct] = useState("");
    const [nameproduct, setNameproduct] = useState("");
    const [priceproduct, setPriceproduct] = useState("");
    const [desproduct, setDesproduct] = useState("");
    const [categoryproduct, setCategoryproduct] = useState("");

    const handleImageChange = (e) => {
      const file = e.target.files[0];
      
      if (file) {
        const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml', 'image/gif', 'image/bmp'];
        const maxSize = 5 * 1024 * 1024; // 5MB

        // Kiểm tra định dạng
        if (!allowedTypes.includes(file.type)) {
          setErrorMessage('⚠️ Chỉ chấp nhận file ảnh định dạng: JPEG, PNG, WebP, SVG, GIF, BMP');
          setImgproduct(null);
          e.target.value = ''; // Reset input
          return;
        }

        // Kiểm tra kích thước
        if (file.size > maxSize) {
          setErrorMessage('⚠️ Kích thước file không được vượt quá 5MB');
          setImgproduct(null);
          e.target.value = ''; // Reset input
          return;
        }

        // File hợp lệ
        setImgproduct(file);
        setErrorMessage(''); // Xóa lỗi cũ
      }
    };
  
    const handleAdd = async (e) => {
      e.preventDefault();

      if (!nameproduct || !nameproduct.trim()) {
        setErrorMessage('Không được bỏ trống tên sản phẩm.');
        return;
      }
      if (!priceproduct) {
        setErrorMessage('Không được bỏ trống giá sản phẩm.');
        return;
      }
      if (!categoryproduct) {
        setErrorMessage('Không được bỏ trống phân loại sản phẩm.');
        return;
      }

      if (nameproduct.length <= 5) {
        setErrorMessage('Tên sản phẩm phải lớn hơn 5 ký tự.');
        return;
      }
      if (nameproduct.length > 255) {
        setErrorMessage('Tên sản phẩm không được quá 255 ký tự.');
        return;
      }

      if (desproduct && desproduct.length > 1000) {
        setErrorMessage('Mô tả đã bị quá giới hạn ký tự được nhập.');
        return;
      }

      const price = parseFloat(priceproduct);
      if (price <= 0) {
        setErrorMessage('Giá bán phải lớn hơn 0.');
        return;
      }
      if (price > 99999999.99) {
        setErrorMessage('Giá bán quá lớn. Tối đa: 99,999,999 VNĐ');
        return;
      }

      // ✅ KIỂM TRA TRÙNG TÊN SẢN PHẨM
      const isDuplicate = product.some(
        (p) => p.product_name.toLowerCase().trim() === nameproduct.toLowerCase().trim()
      );
      
      if (isDuplicate) {
        setErrorMessage('⚠️ Tên sản phẩm đã tồn tại. Vui lòng nhập tên khác!');
        return;
      }

      if (imgproduct) {
        const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml', 'image/gif', 'image/bmp'];
        
        if (!allowedTypes.includes(imgproduct.type)) {
          setErrorMessage('⚠️ Chỉ chấp nhận file ảnh định dạng: JPEG, PNG, WebP, SVG, GIF, BMP');
          return;
        }

        // Kiểm tra kích thước file (max 5MB)
        const maxSize = 5 * 1024 * 1024; // 5MB
        if (imgproduct.size > maxSize) {
          setErrorMessage('⚠️ Kích thước file không được vượt quá 5MB');
          return;
        }
      }

      const formData = new FormData();

      formData.append("image",imgproduct)
      formData.append('product_name',nameproduct)
      formData.append('product_price',priceproduct)
      formData.append('product_description',desproduct)
      formData.append('category_id',categoryproduct)

      try {
        const response = await axios.post('http://localhost:4000/api/products', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        setErrorMessage(response.data.message)
          setNameproduct('');
          setPriceproduct('');
          setDesproduct('');
          setCategoryproduct('');
          setImgproduct(null);
          fetchProduct(); 
          closeModal();
        } catch (error) {
          console.error('Error adding product:', error);

          // ✅ XỬ LÝ LỖI TỪ BACKEND
          if (error.response?.data?.message) {
            setErrorMessage(error.response.data.message);
          } else if (error.response?.status === 409) {
            setErrorMessage('⚠️ Tên sản phẩm đã tồn tại!');
          } else {
            setErrorMessage('❌ Có lỗi xảy ra khi thêm sản phẩm!');
          }
        }
    };
  
    return (
      <div>
        <div className="overlay-modal-ad-pro"></div>
        <div className="modal-add-ad-pro" data-cy="product-modal">
          {errorMessage && <p className="error-message" data-cy="error-msg">{errorMessage}</p>}
          <h2>THÊM SẢN PHẨM</h2>
          <form onSubmit={handleAdd}>
          <div>
            <div className="input-upload">
              <label>Hình ảnh sản phẩm:</label>
              <div className="custom-file-upload">
                <span className="upload-text" data-cy="upload-img-txt">
                  {imgproduct ? imgproduct.name : ""}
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
                  name="product_image"
                  onChange={handleImageChange}
                  data-cy="upload-img-input"
                  // accept="image/*"
                  accept="image/jpeg, image/png, image/webp, image/svg, image/gif, image/bmp"
                  style={{ display: "none" }}
                />
              </div>
            </div>
            <label>Tên sản phẩm:</label>
            <input
              className='input-field'
              type="text"
              name="product_name"
              value={nameproduct}
              data-cy="product-name-input"
              onChange={(e)=>{
                console.log(e.target.value)
                setNameproduct(e.target.value)
              }}
            />
            <div className="form-row">
              <div className="form-group half" data-cy="product-category-select">
                <label>Phân loại:</label>
                <Select
                  options={options}
                  placeholder="Chọn danh mục"
                  classNamePrefix="react-select"
                  menuPortalTarget={document.body}
                  menuPosition="fixed"

                  value={options.find((opt) => opt.value === categoryproduct) || null}
                  onChange={(selectedOption) =>
                    setCategoryproduct(selectedOption?.value || "")
                  }

                  styles={{
                    menuPortal: (base) => ({
                      ...base,
                      zIndex: 10000,
                    }),

                    menu: (base) => ({
                      ...base,
                      zIndex: 10000,
                    }),

                    control: (base) => ({
                      ...base,
                      minHeight: "36px",
                    }),
                  }}
                />
              </div>
              <div className="form-group half">
                <label>Giá bán:</label>
                <input
                  type="number"
                  name="product_price"
                  value={priceproduct}
                  data-cy="product-price-input"
                  onChange={(e) => setPriceproduct(e.target.value)}
                  onKeyDown={(e) => {
                    if (["e", "E", "+", "-"].includes(e.key)) e.preventDefault();
                  }}
                />
              </div>
            </div>
            <div className="form-group full">
              <label>Mô tả sản phẩm:</label>
              <textarea
                name="product_description"
                value={desproduct}
                data-cy="product-summary-input"
                onChange={(e) => setDesproduct(e.target.value)}
                rows="4"
              />
            </div>
          </div>
          </form>
          <div className="modal-add-btn">
            <button onClick={handleAdd} data-cy="add-product-btn">Thêm</button>
            <button onClick={closeModal} data-cy="cancel-product-btn">Hủy</button>
          </div>
        </div>
      </div>
    );
  }

  function DetailsModal({ product, closeModal }) {
    if (!product) return null;

    return (
      <div>
        <div className="overlay-modal-ad"></div>
        <div className='modal-add-pro' data-cy="detail-product-modal">
          <div className="details-card horizontal">
            <button className="close-btn" onClick={closeModal} data-cy="close-detail-product-modal">
              <FontAwesomeIcon icon={faXmark} />
            </button>

            <div className="details-content">
              <div className="details-left">
                <img
                  src={`http://localhost:4000/uploads/product/${product.product_image}`}
                  alt={product.product_name}
                />
              </div>

              <div className="details-right">
                <div className="info-row">
                  <div className="info-column">
                    <p><strong>Mã SP:</strong> {product.product_id}</p>
                    <p><strong>Tên:</strong> {product.product_name}</p>
                    <p><strong>Phân loại:</strong> {product.category_name}</p>
                    <p>
                      <strong>Giá bán:</strong>{" "}
                      {new Intl.NumberFormat("vi-VN", {
                        style: "currency",
                        currency: "VND",
                      }).format(product.product_price)}
                    </p>
                    <p>
                      <strong>Trạng thái:</strong>{" "}
                      <span
                        className={
                          product.product_status === "Còn hàng"
                            ? "status-active"
                            : "status-inactive"
                        }
                      >
                        {product.product_status}
                      </span>
                    </p>
                  </div>

                  <div className="info-column">
                    <p style={{ whiteSpace: "pre-line" }}>
                      <strong>Mô tả:</strong> {product.product_description}
                    </p>
                    <p>
                      <strong>Hiển thị:</strong>{" "}
                      <span className={product.product_display ? "status-active" : "status-hidden"}>
                        {product.product_display ? "Đang hiển thị" : "Đang ẩn"}
                      </span>
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  function EditModal({ closeModal, selectedProduct, categoryListOptions }) {
    const [imgproduct, setImgproduct] = useState(null);
    const [nameproduct, setNameproduct] = useState(selectedProduct?.product_name || "");
    const [priceproduct, setPriceproduct] = useState(selectedProduct?.product_price || "");
    const [desproduct, setDesproduct] = useState(selectedProduct?.product_description || "");
    const [categoryproduct, setCategoryproduct] = useState(selectedProduct?.category_id || "");
    const [statusproduct, setStatusproduct] = useState(selectedProduct?.product_status || "Còn hàng");
    const [displayproduct, setDisplayproduct] = useState(
      selectedProduct?.product_display !== undefined
        ? Number(selectedProduct.product_display)
        : 1
    );    
    const [errorMessage, setErrorMessage] = useState("");
    const [oldImageName, setOldImageName] = useState("");


    useEffect(() => {
      if (selectedProduct?.product_image) {
        const filename = selectedProduct.product_image.split('/').pop(); // lấy tên file từ đường dẫn
        setImgproduct(null); // reset file upload
        setOldImageName(filename);
      }
    }, [selectedProduct]);
    

    const handleImageChange = (e) => {
      const file = e.target.files[0];
      if (file) {
        const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml', 'image/gif', 'image/bmp'];
        const maxSize = 5 * 1024 * 1024;

        if (!allowedTypes.includes(file.type)) {
          setErrorMessage('⚠️ Chỉ chấp nhận file ảnh định dạng: JPEG, PNG, WebP, SVG, GIF, BMP');
          setImgproduct(null);
          e.target.value = '';
          return;
        }

        if (file.size > maxSize) {
          setErrorMessage('⚠️ Kích thước file không được vượt quá 5MB');
          setImgproduct(null);
          e.target.value = '';
          return;
        }

        setImgproduct(file);
        setErrorMessage('');
      }
    };

    const handleUpdate = async (e) => {
      e.preventDefault();

      if (!nameproduct || !nameproduct.trim()) {
        setErrorMessage('Không được bỏ trống tên sản phẩm.');
        return;
      }

      if (desproduct && desproduct.length > 1000) {
        setErrorMessage('Mô tả đã bị quá giới hạn ký tự được nhập.');
        return;
      }

      if (!priceproduct) {
        setErrorMessage('Không được bỏ trống giá sản phẩm.');
        return;
      }
      if (!categoryproduct) {
        setErrorMessage('Không được bỏ trống phân loại sản phẩm.');
        return;
      }

      if (nameproduct.length <= 5) {
        setErrorMessage('Tên sản phẩm phải lớn hơn 5 ký tự.');
        return;
      }
      if (nameproduct.length > 255) {
        setErrorMessage('Tên sản phẩm không được quá 255 ký tự.');
        return;
      }

      if (priceproduct === 0) {
        setErrorMessage('Giá bán phải lớn hơn 0.');
        return;
      }

      // ✅ KIỂM TRA TRÙNG TÊN SẢN PHẨM
      const isDuplicate = product.some(
        (p) => 
          p.product_name.toLowerCase().trim() === nameproduct.toLowerCase().trim() && 
          p.product_id !== selectedProduct.product_id  // Bỏ qua sản phẩm đang edit
      );
      
      if (isDuplicate) {
        setErrorMessage('⚠️ Tên sản phẩm đã tồn tại. Vui lòng nhập tên khác!');
        return;
      }

      if (imgproduct) {
        const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml', 'image/gif', 'image/bmp'];
        
        if (!allowedTypes.includes(imgproduct.type)) {
          setErrorMessage('⚠️ Chỉ chấp nhận file ảnh định dạng: JPEG, PNG, WebP, SVG, GIF, BMP');
          return;
        }

        // Kiểm tra kích thước file (max 5MB)
        const maxSize = 5 * 1024 * 1024; // 5MB
        if (imgproduct.size > maxSize) {
          setErrorMessage('⚠️ Kích thước file không được vượt quá 5MB');
          return;
        }
      }

      const formData = new FormData();
      if (imgproduct) formData.append("image", imgproduct);
      formData.append("product_name", nameproduct);
      formData.append("product_price", priceproduct);
      formData.append("product_status", statusproduct);
      formData.append("product_description", desproduct);
      formData.append("category_id", categoryproduct);
      formData.append("product_display", displayproduct);

      try {
        const response = await axios.put(
          `http://localhost:4000/api/products/${selectedProduct.product_id}`,
          formData,
          { headers: { "Content-Type": "multipart/form-data" } }
        );
        alert(response.data.message);
        closeModal();
        window.location.reload();
      } catch (error) {
        console.error("Error updating product:", error);
        
        // ✅ XỬ LÝ LỖI TỪ BACKEND
        if (error.response?.data?.message) {
          setErrorMessage(error.response.data.message);
        } else if (error.response?.status === 409) {
          setErrorMessage('⚠️ Tên sản phẩm đã tồn tại!');
        } else {
          setErrorMessage("❌ Có lỗi khi cập nhật sản phẩm!");
        }
      }
    };
  
    return (
      <div>
        <div className="overlay-modal-ad"></div>
        <div className="modal-add" data-cy="update-product-modal">
          {errorMessage && <p className="error-message">{errorMessage}</p>}
          <h2>CẬP NHẬT SẢN PHẨM</h2>
          <form onSubmit={handleUpdate}>
            <div className="input-upload">
              <label>Hình ảnh sản phẩm:</label>
              <div className="custom-file-upload">
                <span className="upload-text">
                  {imgproduct ? imgproduct.name : oldImageName}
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
                  name="product_image"
                  onChange={handleImageChange}
                  // accept="image/*"
                  accept="image/jpeg, image/png, image/webp, image/svg, image/gif, image/bmp"
                  style={{ display: "none" }}
                />
              </div>
            </div>

            <label>Tên sản phẩm:</label>
            <input
              type="text"
              value={nameproduct}
              data-cy="update-pro-name-input"
              onChange={(e) => setNameproduct(e.target.value)}
            />

            <div className="form-row">
              <div className="form-group half">
                <label>Phân loại:</label>
                <Select
                  options={categoryListOptions}
                  classNamePrefix="react-select-up"
                  placeholder="Chọn danh mục"
                  value={
                    categoryListOptions.find(
                      (opt) => opt.value === categoryproduct
                    ) || null
                  }
                  onChange={(opt) => setCategoryproduct(opt?.value || "")}
                />
              </div>

              <div className="form-group half">
                <label>Giá bán:</label>
                <input
                  type="number"
                  value={priceproduct}
                  data-cy="update-pro-price-input"
                  onChange={(e) => setPriceproduct(e.target.value)}
                />
              </div>
            </div>

            <div className="form-group full">
              <label>Mô tả:</label>
              <textarea
                value={desproduct}
                onChange={(e) => setDesproduct(e.target.value)}
                rows="4"
              />
            </div>

            <div className="form-row">
              <div className="form-group half">
                <label>Trạng thái:</label>
                <select
                  value={statusproduct}
                  onChange={(e) => setStatusproduct(e.target.value)}
                >
                  <option value="Còn hàng">Còn hàng</option>
                  <option value="Hết hàng">Hết hàng</option>
                </select>
              </div>

              <div className="form-group half">
                <label>Hiển thị:</label>
                <select
                  value={displayproduct}
                  onChange={(e) => setDisplayproduct(Number(e.target.value))}
                >
                  <option value={1}>Hiển thị</option>
                  <option value={0}>Ẩn sản phẩm</option>
                </select>
              </div>
            </div>
          </form>

          <div className="modal-add-btn">
            <button onClick={handleUpdate} data-cy="update-product-button">Cập nhật</button>
            <button onClick={closeModal}>Hủy</button>
          </div>
        </div>
      </div>
    );
  }    

  function DeleteModal({ closeModal, deleteProduct, selectedProduct }) {
    if (!selectedProduct) return null;
  
    return (
      <div className="delete-modal-overlay">
        <div className="delete-modal" >
          <h2>Xác nhận xóa sản phẩm</h2>
          <p>
            Bạn có chắc chắn muốn xóa sản phẩm{" "}
            <strong>{selectedProduct.product_name}</strong> không?
          </p>
          <div className="modal-actions">
            <button data-cy="confirm-delete-btn" className="btn-delete" onClick={() => deleteProduct(selectedProduct.product_id)}>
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

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("");
  const [selectedDisplay, setSelectedDisplay] = useState("");

  const filteredProduct = product.filter((p) => {
    const matchName = p.product_name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchCategory = selectedCategory ? p.category_name === selectedCategory : true;
    const matchStatus = selectedStatus ? p.product_status === selectedStatus : true;
    const matchDisplay = selectedDisplay
      ? p.product_display === Number(selectedDisplay)
      : true;
    return matchName && matchCategory && matchStatus && matchDisplay;
  });  

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const totalPages = Math.ceil(filteredProduct.length / itemsPerPage);

  const handlePageChange = (pageNumber) => {
    if (pageNumber > 0 && pageNumber <= totalPages) {
      setCurrentPage(pageNumber);
    }
  };

  function exportToExcel(filteredProduct) {
    const formattedProduct = filteredProduct.map((product) => {
      return { ...product };
    });
  
    const ws = XLSX.utils.json_to_sheet(formattedProduct);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Product");
    XLSX.writeFile(wb, "filtered_product.xlsx");
  }

  return (
    <div className="page-container-duct">
      {role === 'admin' ? <AdminSidebar /> : <EmployeeSidebar />}
      <div>
        <div className='head-admin_duct'>
          <AdminHeader />
        </div>
        <div className='admin-page-duct'>
          <div className='ad-filter-search-duct'>
            <div className="ad-search-pro-duct">
              <input
                type="text"
                placeholder="Tìm theo tên"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              <FontAwesomeIcon
                icon={faSearch}
                className="icon-pro-ad-duct"
              />
            </div>

            {/* Bộ lọc phân loại */}
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="ad-filter-select"
            >
              <option value="">Tất cả phân loại</option>
              {category.map((cat) => (
                <option key={cat.category_id} value={cat.category_name}>
                  {cat.category_name}
                </option>
              ))}
            </select>

            {/* Bộ lọc trạng thái */}
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="ad-filter-select"
            >
              <option value="">Tất cả trạng thái</option>
              <option value="Còn hàng">Còn hàng</option>
              <option value="Hết hàng">Hết hàng</option>
            </select>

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
          </div>
          <div className='ad-filter-btn-duct'>
            <button 
              onClick={() => openModal('add')} 
              disabled={role !== 'admin'} 
              className={role !== 'admin' ? 'btn-disabled' : 'btn-duct-only'}
              data-cy="add-product-modal"
              title="Thêm sản phẩm"
            >
              <FontAwesomeIcon icon={faAdd} />
            </button>

            <button 
              onClick={() => exportToExcel(filteredProduct)} 
              disabled={role !== 'admin'} 
              className={role !== 'admin' ? 'btn-disabled' : 'btn-duct-only'}
              title="Xuất file"
            >
              <FontAwesomeIcon icon={faFileExport} />
            </button>

            <button title="Tải lại trang" className='btn-duct-only' onClick={() => window.location.reload()}>
              <FontAwesomeIcon icon={faRotateBack} />
            </button>
          </div>
          <table>
            <thead>
              <tr>
                <th>
                  <input
                    data-cy="product-checkbox"
                    type="checkbox"
                    onChange={handleSelectAll}
                    checked={selectedIds.length === filteredProduct.length && filteredProduct.length > 0}
                  />
                </th>
                <th className='border-top-left'>Mã</th>
                <th>Hình ảnh</th>
                <th>Tên</th>
                <th>Phân loại</th>
                <th>Giá bán</th>
                <th>Trạng thái</th>
                <th className='border-top-right'>Hành động</th>
              </tr>
            </thead>
            <tbody>
              {filteredProduct
                .slice(indexOfFirstItem, indexOfLastItem)
                .map((product, index) => (
                  <tr key={product.product_id}>
                    <td>
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(product.product_id)}
                        onChange={() => handleSelectOne(product.product_id)}
                      />
                    </td>
                    <td>{product.product_id}</td>
                    <td>
                      <img 
                        src={`http://localhost:4000/uploads/product/${product.product_image}`}
                        alt={product.product_name} 
                        className="product-image"
                      />
                    </td>
                    <td>{product.product_name}</td>
                    <td>{product.category_name}</td>
                    <td>{new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(product.product_price)}</td>
                    <td>{product.product_status}</td>
                    <td>
                      <button data-cy="detail-product-btn" className='btn-table' onClick={() => openModal('details', product)}>
                        <FontAwesomeIcon icon={faEye} />
                      </button>

                      <button 
                        data-cy="update-product-btn"
                        onClick={() => openModal('edit', product)} 
                        disabled={role !== 'admin'} 
                        className={role !== 'admin' ? 'btn-disabled' : 'btn-table'}
                      >
                        <FontAwesomeIcon icon={faPencilAlt} />
                      </button>

                      <button 
                        data-cy="delete-product-btn"
                        onClick={() => openModal('delete', product)} 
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
            data={product}                      // ✅ Truyền danh sách sản phẩm
            selectedIds={selectedIds}
            onDelete={deleteProduct}            // ✅ Đúng tên prop
            onClearSelection={setSelectedIds}   // ✅ Đúng tên prop
            idField="product_id"                // ✅ Chỉ định field ID của sản phẩm
            exportFileName="selected_products"  // ✅ Tên file xuất Excel
            sheetName="Products"                // ✅ Tên sheet Excel
            messages={{
              selectExport: 'Vui lòng chọn ít nhất 1 sản phẩm để xuất!',
              selectDelete: 'Vui lòng chọn ít nhất 1 sản phẩm để xóa!',
              confirmDelete: 'Bạn có chắc muốn xóa các sản phẩm đã chọn không?'
            }}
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
                selectedProduct={selectedProduct}
                categoryListOptions={options}
              />
            ) : modalMode === 'details' ? (
              <DetailsModal
                product={selectedProduct}
                closeModal={closeModal}
              />
            ) : modalMode === 'delete' ? (
              <DeleteModal
                closeModal={closeModal}
                deleteProduct={deleteProduct}
                selectedProduct={selectedProduct}
              />
            ) : null
          )}
        </div>
      </div>
    </div>
  );
}

export default Product;
