import React, { useEffect, useState } from 'react'
import './Customer.css'
import AdminSidebar from '../components/AdminSidebar'
import AdminHeader from '../components/AdminHeader'
import axios from 'axios'
import * as XLSX from 'xlsx'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faEye, faFileExport, faRotateBack, faSearch, faTrash, faXmark } from '@fortawesome/free-solid-svg-icons'
import BulkActionButtons from '../components/BulkActionButtons'
import PageNumber from '../components/PageNumber'

function Customer() {
  const [customers, setCustomers] = useState([]);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('');
  const [selectedIds, setSelectedIds] = useState([]);
  const [customerOrders, setCustomerOrders] = useState([]);
  const [orderStats, setOrderStats] = useState({ totalOrders: 0, totalSpent: 0 });

  // AUTO REFRESH mỗi 30 giây
  useEffect(() => {
    fetchCustomers();
    
    const interval = setInterval(() => {
      fetchCustomers();
    }, 30000); // 30 giây

    return () => clearInterval(interval);
  }, []);

  const handleSelectOne = (id) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter(item => item !== id));
    } else {
      setSelectedIds([...selectedIds, id]);
    }
  };

  const handleSelectAll = () => {
    if (selectedIds.length === filteredCustomers.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredCustomers.map(item => item.id));
    }
  };

  const fetchCustomers = async () => {
    try {
      const response = await axios.get('http://localhost:4000/api/customers');
      setCustomers(response.data);
    } catch (error) {
      console.error('Error fetching customers:', error);
    }
  };

  const fetchCustomerOrders = async (customerId) => {
    try {
      const response = await axios.get(`http://localhost:4000/api/customers/${customerId}/orders`);
      setCustomerOrders(response.data.orders);
      setOrderStats({
        totalOrders: response.data.totalOrders,
        totalSpent: response.data.totalSpent
      });
    } catch (error) {
      console.error('Error fetching customer orders:', error);
      setCustomerOrders([]);
      setOrderStats({ totalOrders: 0, totalSpent: 0 });
    }
  };

  const deleteCustomer = async (id) => {
    try {
      await axios.delete(`http://localhost:4000/api/customers/${id}`);
      fetchCustomers(); // Refresh danh sách
      closeModal();
    } catch (error) {
      console.error('Error deleting customer:', error);
    }
  };

  const openModal = async (mode, customer = null) => {
    setModalMode(mode);
    setSelectedCustomer(customer);
    if (mode === 'details' && customer) {
      await fetchCustomerOrders(customer.id);
    }
    setIsModalOpen(true);
  };     

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedCustomer(null);
    setCustomerOrders([]);
    setOrderStats({ totalOrders: 0, totalSpent: 0 });
  };

  function DetailsModal({ customer, closeModal }) {
    if (!customer) return null;

    const getOrderStatusText = (status) => {
      const statusMap = {
        'pending': 'Chờ xác nhận',
        'confirmed': 'Đã xác nhận',
        'shipping': 'Đang giao',
        'delivered': 'Đã giao',
        'cancelled': 'Đã hủy'
      };
      return statusMap[status] || status;
    };

    const getOrderStatusClass = (status) => {
      const classMap = {
        'pending': 'status-pending',
        'confirmed': 'status-confirmed',
        'shipping': 'status-shipping',
        'delivered': 'status-delivered',
        'cancelled': 'status-cancelled'
      };
      return classMap[status] || '';
    };

    const getPaymentStatusClass = (status) => {
      const classMap = {
        'Chưa thanh toán': 'payment-unpaid',
        'Đã thanh toán': 'payment-paid',
        'Hoàn tiền': 'payment-refund'
      };
      return classMap[status] || '';
    };

    return (
      <div>
        <div className="overlay-modal-ad" onClick={closeModal}></div>
        <div className='modal-customer-detail'>
          <div className="details-card-customer">
            <button className="close-btn" onClick={closeModal}>
              <FontAwesomeIcon icon={faXmark} />
            </button>

            <div className="details-body-customer">
              {/* Phần 1: Thông tin cá nhân */}
              <div className="customer-info-section">
                <h2 className="section-title">Thông tin khách hàng</h2>
                
                <div className="customer-avatar">
                  {customer.user_image ? (
                    <img 
                      src={`http://localhost:4000${customer.user_image}`}
                      alt={customer.user_name}
                      className="avatar-image"
                      onError={(e) => {
                        e.target.style.display = 'none';
                        e.target.nextSibling.style.display = 'flex';
                      }}
                    />
                  ) : null}
                  <div className="avatar-circle" style={{display: customer.user_image ? 'none' : 'flex'}}>
                    {customer.user_name ? customer.user_name.charAt(0).toUpperCase() : '?'}
                  </div>
                </div>

                <div className="info-grid-customer">
                  <div className="info-item-customer">
                    <div className="info-icon-customer">👤</div>
                    <div className="info-text-customer">
                      <div className="info-label-customer">Họ và tên</div>
                      <div className="info-value-customer">{customer.user_name || 'Chưa cập nhật'}</div>
                    </div>
                  </div>

                  <div className="info-item-customer">
                    <div className="info-icon-customer">📧</div>
                    <div className="info-text-customer">
                      <div className="info-label-customer">Email</div>
                      <div className="info-value-customer">{customer.user_email || 'Chưa cập nhật'}</div>
                    </div>
                  </div>

                  <div className="info-item-customer">
                    <div className="info-icon-customer">📱</div>
                    <div className="info-text-customer">
                      <div className="info-label-customer">Số điện thoại</div>
                      <div className="info-value-customer">{customer.user_phone || 'Chưa cập nhật'}</div>
                    </div>
                  </div>

                  <div className="info-item-customer">
                    <div className="info-icon-customer">⚥</div>
                    <div className="info-text-customer">
                      <div className="info-label-customer">Giới tính</div>
                      <div className="info-value-customer">{customer.user_gender || 'Chưa cập nhật'}</div>
                    </div>
                  </div>

                  <div className="info-item-customer">
                    <div className="info-icon-customer">🎂</div>
                    <div className="info-text-customer">
                      <div className="info-label-customer">Ngày sinh</div>
                      <div className="info-value-customer">
                        {customer.user_birth ? new Date(customer.user_birth).toLocaleDateString('vi-VN') : 'Chưa cập nhật'}
                      </div>
                    </div>
                  </div>

                  <div className="info-item-customer full-width">
                    <div className="info-icon-customer">📍</div>
                    <div className="info-text-customer">
                      <div className="info-label-customer">Địa chỉ</div>
                      <div className="info-value-customer">{customer.user_address || 'Chưa cập nhật'}</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Phần 2: Thống kê đơn hàng */}
              <div className="order-stats-section">
                <h2 className="section-title">Thống kê đơn hàng</h2>

                <div className="stats-cards">
                  <div className="stat-card">
                    <div className="stat-icon">🛍️</div>
                    <div className="stat-content">
                      <div className="stat-label">Tổng đơn hàng</div>
                      <div className="stat-value">{orderStats.totalOrders}</div>
                    </div>
                  </div>

                  <div className="stat-card">
                    <div className="stat-icon">💰</div>
                    <div className="stat-content">
                      <div className="stat-label">Tổng chi tiêu</div>
                      <div className="stat-value">
                        {new Intl.NumberFormat('vi-VN', { 
                          style: 'currency', 
                          currency: 'VND' 
                        }).format(orderStats.totalSpent)}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="orders-table-container">
                  <h3 className="orders-table-title">Danh sách đơn hàng</h3>
                  {customerOrders.length > 0 ? (
                    <table className="orders-table">
                      <thead>
                        <tr>
                          <th>Mã đơn</th>
                          <th>Ngày đặt</th>
                          <th>Tổng tiền</th>
                          <th>Thanh toán</th>
                          <th>Trạng thái</th>
                        </tr>
                      </thead>
                      <tbody>
                        {customerOrders.map((order) => (
                          <tr key={order.order_id}>
                            <td>#{order.order_id}</td>
                            <td>{new Date(order.created_at).toLocaleDateString('vi-VN')}</td>
                            <td>
                              {new Intl.NumberFormat('vi-VN', { 
                                style: 'currency', 
                                currency: 'VND' 
                              }).format(order.total_amount)}
                            </td>
                            <td>
                              <span className={`payment-badge ${getPaymentStatusClass(order.payment_status)}`}>
                                {order.payment_status}
                              </span>
                            </td>
                            <td>
                              <span className={`status-badge ${getOrderStatusClass(order.order_status)}`}>
                                {getOrderStatusText(order.order_status)}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  ) : (
                    <div className="no-orders">
                      <p>Khách hàng chưa có đơn hàng nào</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  function DeleteModal({ closeModal, deleteCustomer, selectedCustomer }) {
    if (!selectedCustomer) return null;
  
    return (
      <div className="delete-modal-overlay">
        <div className="delete-modal">
          <h2>Xác nhận xóa khách hàng</h2>
          <p>
            Bạn có chắc chắn muốn xóa khách hàng{" "}
            <strong>{selectedCustomer.user_name}</strong> không?
          </p>
          <div className="modal-actions">
            <button className="btn-delete" onClick={() => deleteCustomer(selectedCustomer.id)}>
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

  const filteredCustomers = customers.filter((customer) => {
    return (
      customer.user_name && customer.user_name.toLowerCase().includes(searchTerm.toLowerCase())
    );
  });

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const totalPages = Math.ceil(filteredCustomers.length / itemsPerPage);

  const handlePageChange = (pageNumber) => {
    if (pageNumber > 0 && pageNumber <= totalPages) {
      setCurrentPage(pageNumber);
    }
  };

  function exportToExcel(filteredCustomers) {
    const formattedCustomers = filteredCustomers.map((customer) => {
      return { ...customer };
    });
  
    const ws = XLSX.utils.json_to_sheet(formattedCustomers);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Customers");
    XLSX.writeFile(wb, "customers.xlsx");
  }

  const formatDate = (date) => {
    if (!date) return 'Chưa cập nhật';
    const newDate = new Date(date);
    const year = newDate.getFullYear();
    const month = String(newDate.getMonth() + 1).padStart(2, '0');
    const day = String(newDate.getDate()).padStart(2, '0');
    return `${day}/${month}/${year}`;
  };

  return (
    <div>
      <div className="page-container-ingre">
        <AdminSidebar />
        <div className='head-admin'>
          <AdminHeader />
          <div className="admin-page">
            <div className='ad-filter-search'>
              <div className="ad-search-cus">
                <input
                  type="text"
                  placeholder="Tìm theo tên"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
                <FontAwesomeIcon
                  icon={faSearch}
                  className="icon-pro-ad"
                />
              </div>
            </div>
            <div className='ad-filter-btn'>
              <button onClick={() => exportToExcel(filteredCustomers)}><FontAwesomeIcon icon={faFileExport} /></button>
              <button onClick={fetchCustomers}><FontAwesomeIcon icon={faRotateBack} /></button>
            </div>
            <table>
              <thead>
                <tr>
                  <th>
                    <input
                      type="checkbox"
                      onChange={handleSelectAll}
                      checked={selectedIds.length === filteredCustomers.length && filteredCustomers.length > 0}
                    />
                  </th>
                  <th className='border-top-left'>Mã</th>
                  <th>Họ tên</th>
                  <th>Email</th>
                  <th>Số điện thoại</th>
                  <th>Giới tính</th>
                  <th>Ngày sinh</th>
                  <th className='border-top-right'>Hành động</th>
                </tr>
              </thead>
              <tbody>
                {filteredCustomers
                  .slice(indexOfFirstItem, indexOfLastItem)
                  .map((customer) => (
                    <tr key={customer.id}>
                      <td>
                        <input
                          type="checkbox"
                          checked={selectedIds.includes(customer.id)}
                          onChange={() => handleSelectOne(customer.id)}
                        />
                      </td>
                      <td>{customer.id}</td>
                      <td>{customer.user_name || 'Chưa cập nhật'}</td>
                      <td>{customer.user_email || 'Chưa cập nhật'}</td>
                      <td>{customer.user_phone || 'Chưa cập nhật'}</td>
                      <td>{customer.user_gender || 'Chưa cập nhật'}</td>
                      <td>{formatDate(customer.user_birth)}</td>
                      <td>
                        <button className='btn-table' onClick={() => openModal('details', customer)}><FontAwesomeIcon icon={faEye} /></button>
                        <button className='btn-table' onClick={() => openModal('delete', customer)}><FontAwesomeIcon icon={faTrash} /></button>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
            <BulkActionButtons
              data={customers}
              selectedIds={selectedIds}
              onDelete={deleteCustomer}
              onClearSelection={setSelectedIds}
              idField="id"
              exportFileName="customers"
              sheetName="Customers"
              messages={{
                selectExport: 'Vui lòng chọn ít nhất 1 khách hàng để xuất!',
                selectDelete: 'Vui lòng chọn ít nhất 1 khách hàng để xóa!',
                confirmDelete: 'Bạn có chắc muốn xóa các khách hàng đã chọn không?'
              }}
            />
            <PageNumber
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={handlePageChange}
            />

            {isModalOpen && (
              modalMode === 'details' ? (
                <DetailsModal
                  customer={selectedCustomer}
                  closeModal={closeModal}
                />
              ) : modalMode === 'delete' ? (
                <DeleteModal
                  closeModal={closeModal}
                  deleteCustomer={deleteCustomer}
                  selectedCustomer={selectedCustomer}
                />
              ) : null
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Customer