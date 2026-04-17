import React, { useEffect, useState } from 'react'
import './OrderList.css'
import AdminSidebar from '../components/AdminSidebar'
import AdminHeader from '../components/AdminHeader'
import EmployeeSidebar from '../components/EmployeeSidebar'
import PageNumber from '../components/PageNumber'
import BulkActionButtons from "../components/BulkActionButtons"
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEye, faFileExport, faPrint, faRotateBack, faSearch, faTrash, faXmark } from '@fortawesome/free-solid-svg-icons';
import * as XLSX from 'xlsx';
import { Document, Packer, Paragraph, TextRun, Table, TableCell, TableRow, WidthType, AlignmentType } from 'docx';
import { saveAs } from 'file-saver';
import axios from 'axios';

function OrderList() {
  const role = localStorage.getItem('role');
  const [orders, setOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('details');
  const [selectedIds, setSelectedIds] = useState([]);

  useEffect(() => {
    fetchOrders();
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
    if (selectedIds.length === filteredOrders.length) {
      setSelectedIds([]); // bỏ chọn hết
    } else {
      setSelectedIds(filteredOrders.map(item => item.order_id)); // chọn hết
    }
  };

  const fetchOrders = async () => {
    try {
      const response = await axios.get('http://localhost:4000/api/orders');
      setOrders(response.data);
    } catch (error) {
      console.error('Error fetching orders:', error);
    }
  };

  const deleteOrder = async (order_id) => {
    console.log("Deleting order with ID:", order_id);
    try {
      await axios.delete(`http://localhost:4000/api/orders/${order_id}`);
      fetchOrders();
      closeModal();
    } catch (error) {
      console.error('Error deleting order:', error);
    }
  };

  // Hàm update trạng thái đơn hàng
  const updateOrderStatus = async (orderId, newStatus) => {
    try {
      await axios.put(`http://localhost:4000/api/orders/${orderId}/status`, {
        order_status: newStatus
      });
      
      // Cập nhật state local
      setSelectedOrder(prev => ({ ...prev, order_status: newStatus }));
      
      // Refresh danh sách
      fetchOrders();
      
      console.log('Order status updated successfully');
    } catch (error) {
      console.error('Error updating order status:', error);
      alert('Có lỗi khi cập nhật trạng thái đơn hàng');
    }
  };

  // Hàm update trạng thái thanh toán
  const updatePaymentStatus = async (orderId, newStatus) => {
    try {
      await axios.put(`http://localhost:4000/api/orders/${orderId}/payment-status`, {
        payment_status: newStatus
      });
      
      // Cập nhật state local
      setSelectedOrder(prev => ({ ...prev, payment_status: newStatus }));
      
      // Refresh danh sách
      fetchOrders();
      
      console.log('Payment status updated successfully');
    } catch (error) {
      console.error('Error updating payment status:', error);
      alert('Có lỗi khi cập nhật trạng thái thanh toán');
    }
  };

  const openModal = (mode, orderItem = null) => {
    setModalMode(mode);
    setSelectedOrder(orderItem);
    setIsModalOpen(true);
  };      

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedOrder(null);
  };

  function DetailsModal({ orderItem, closeModal, onUpdateOrderStatus, onUpdatePaymentStatus }) {
    if (!orderItem) return null;

    const getStatusDisplay = (status) => {
      const statusMap = {
        'pending': 'Chờ xử lý',
        'confirmed': 'Đã xác nhận',
        'shipping': 'Đang giao',
        'delivered': 'Hoàn thành',
        'cancelled': 'Đã hủy'
      };
      return statusMap[status] || status;
    };

    const handlePrint = async () => {
      // Tạo các hàng cho bảng sản phẩm
        const productRows = orderItem.order_items && orderItem.order_items.length > 0
        ? orderItem.order_items.map((item, index) => {
            let options = [];
            try {
              options = JSON.parse(item.selected_options || '[]');
            } catch (e) {
              options = [];
            }
            const optionText = options.length > 0 
              ? options.map(opt => opt.option_name).join(', ')
              : 'Không có';

            return new TableRow({
              children: [
                new TableCell({
                  children: [new Paragraph({ text: (index + 1).toString(), alignment: AlignmentType.CENTER })],
                  width: { size: 10, type: WidthType.PERCENTAGE }
                }),
                new TableCell({
                  children: [new Paragraph(item.product_name)],
                  width: { size: 30, type: WidthType.PERCENTAGE }
                }),
                new TableCell({
                  children: [new Paragraph(optionText)],
                  width: { size: 20, type: WidthType.PERCENTAGE }
                }),
                new TableCell({
                  children: [new Paragraph({ text: `${item.price?.toLocaleString('vi-VN')} đ`, alignment: AlignmentType.RIGHT })],
                  width: { size: 15, type: WidthType.PERCENTAGE }
                }),
                new TableCell({
                  children: [new Paragraph({ text: item.quantity.toString(), alignment: AlignmentType.CENTER })],
                  width: { size: 10, type: WidthType.PERCENTAGE }
                }),
                new TableCell({
                  children: [new Paragraph({ text: `${item.total_price?.toLocaleString('vi-VN')} đ`, alignment: AlignmentType.RIGHT })],
                  width: { size: 15, type: WidthType.PERCENTAGE }
                })
              ]
            });
          })
        : [];

      const doc = new Document({
        sections: [{
          properties: {},
          children: [
            // Tiêu đề
            new Paragraph({
              children: [
                new TextRun({
                  text: 'CHI TIẾT ĐƠN HÀNG',
                  bold: true,
                  size: 32,
                  color: '9a3324'
                })
              ],
              alignment: AlignmentType.CENTER,
              spacing: { after: 300 }
            }),

            // Mã đơn hàng
            new Paragraph({
              children: [
                new TextRun({
                  text: `Mã đơn hàng: #${orderItem.order_id}`,
                  bold: true,
                  size: 24
                })
              ],
              spacing: { after: 200 }
            }),

            new Paragraph({
              children: [
                new TextRun({
                  text: `Ngày đặt: ${new Date(orderItem.order_date).toLocaleString('vi-VN')}`,
                  size: 22
                })
              ],
              spacing: { after: 200 }
            }),

            new Paragraph({
              children: [
                new TextRun({
                  text: `Trạng thái: ${getStatusDisplay(orderItem.order_status)}`,
                  size: 22
                })
              ],
              spacing: { after: 400 }
            }),

            // Thông tin khách hàng
            new Paragraph({
              children: [
                new TextRun({
                  text: 'THÔNG TIN KHÁCH HÀNG',
                  bold: true,
                  size: 26,
                  color: '9a3324'
                })
              ],
              spacing: { after: 200 }
            }),

            new Paragraph({
              children: [new TextRun({ text: `Mã khách hàng: ${orderItem.user_id || 'N/A'}`, size: 22 })],
              spacing: { after: 100 }
            }),

            new Paragraph({
              children: [new TextRun({ text: `Tên khách hàng: ${orderItem.customer_name}`, size: 22 })],
              spacing: { after: 100 }
            }),

            new Paragraph({
              children: [new TextRun({ text: `Số điện thoại: ${orderItem.customer_phone}`, size: 22 })],
              spacing: { after: 100 }
            }),

            new Paragraph({
              children: [new TextRun({ text: `Địa chỉ: ${orderItem.shipping_address}`, size: 22 })],
              spacing: { after: 400 }
            }),

            // Thông tin thanh toán
            new Paragraph({
              children: [
                new TextRun({
                  text: 'THÔNG TIN THANH TOÁN',
                  bold: true,
                  size: 26,
                  color: '9a3324'
                })
              ],
              spacing: { after: 200 }
            }),

            new Paragraph({
              children: [new TextRun({ text: `Phương thức: ${orderItem.payment_method}`, size: 22 })],
              spacing: { after: 100 }
            }),

            new Paragraph({
              children: [new TextRun({ text: `Tình trạng: ${orderItem.payment_status}`, size: 22 })],
              spacing: { after: 400 }
            }),

            // Bảng sản phẩm
            new Paragraph({
              children: [
                new TextRun({
                  text: 'SẢN PHẨM ĐÃ ĐẶT',
                  bold: true,
                  size: 26,
                  color: '9a3324'
                })
              ],
              spacing: { after: 200 }
            }),

            new Table({
              rows: [
                new TableRow({
                  children: [
                    new TableCell({
                      children: [new Paragraph({ text: 'STT', alignment: AlignmentType.CENTER, bold: true })],
                      width: { size: 10, type: WidthType.PERCENTAGE },
                      shading: { fill: 'f8b02d' }
                    }),
                    new TableCell({
                      children: [new Paragraph({ text: 'Sản phẩm', bold: true })],
                      width: { size: 30, type: WidthType.PERCENTAGE },
                      shading: { fill: 'f8b02d' }
                    }),
                    new TableCell({
                      children: [new Paragraph({ text: 'Tùy chọn', bold: true })],
                      width: { size: 20, type: WidthType.PERCENTAGE },
                      shading: { fill: 'f8b02d' }
                    }),
                    new TableCell({
                      children: [new Paragraph({ text: 'Đơn giá', alignment: AlignmentType.RIGHT, bold: true })],
                      width: { size: 15, type: WidthType.PERCENTAGE },
                      shading: { fill: 'f8b02d' }
                    }),
                    new TableCell({
                      children: [new Paragraph({ text: 'SL', alignment: AlignmentType.CENTER, bold: true })],
                      width: { size: 10, type: WidthType.PERCENTAGE },
                      shading: { fill: 'f8b02d' }
                    }),
                    new TableCell({
                      children: [new Paragraph({ text: 'Thành tiền', alignment: AlignmentType.RIGHT, bold: true })],
                      width: { size: 15, type: WidthType.PERCENTAGE },
                      shading: { fill: 'f8b02d' }
                    })
                  ]
                }),
                ...productRows
              ],
              width: { size: 100, type: WidthType.PERCENTAGE }
            }),

            // Tổng tiền
            new Paragraph({ text: '', spacing: { after: 200 } }),

            new Paragraph({
              children: [
                new TextRun({ text: 'Tạm tính: ', size: 22 }),
                new TextRun({ text: `${orderItem.total_amount?.toLocaleString('vi-VN')} đ`, bold: true, size: 22 })
              ],
              alignment: AlignmentType.RIGHT,
              spacing: { after: 100 }
            }),

            new Paragraph({
              children: [
                new TextRun({ text: 'Phí vận chuyển: ', size: 22 }),
                new TextRun({ text: 'Miễn phí', bold: true, size: 22, color: '27ae60' })
              ],
              alignment: AlignmentType.RIGHT,
              spacing: { after: 100 }
            }),

            new Paragraph({
              children: [
                new TextRun({ text: 'TỔNG CỘNG: ', bold: true, size: 26 }),
                new TextRun({ text: `${orderItem.total_amount?.toLocaleString('vi-VN')} đ`, bold: true, size: 26, color: 'e74c3c' })
              ],
              alignment: AlignmentType.RIGHT,
              spacing: { after: 400 }
            }),

            // Ghi chú
            ...(orderItem.order_note ? [
              new Paragraph({
                children: [
                  new TextRun({
                    text: 'GHI CHÚ',
                    bold: true,
                    size: 26,
                    color: '9a3324'
                  })
                ],
                spacing: { after: 200 }
              }),
              new Paragraph({
                children: [new TextRun({ text: orderItem.order_note, size: 22 })],
                spacing: { after: 200 }
              })
            ] : [])
          ]
        }]
      });

      const blob = await Packer.toBlob(doc);
      saveAs(blob, `DonHang_${orderItem.order_id}_${new Date().getTime()}.docx`);
    };
  
    // const handlePrint = () => {
    //   // Chuẩn bị dữ liệu cho Excel
    // const orderData = [
    //   ['CHI TIẾT ĐƠN HÀNG'],
    //   [''],
    //   ['Mã đơn hàng:', `#${orderItem.order_id}`],
    //   ['Ngày đặt:', new Date(orderItem.order_date).toLocaleString('vi-VN')],
    //   ['Trạng thái:', getStatusDisplay(orderItem.order_status)],
    //   [''],
    //   ['THÔNG TIN KHÁCH HÀNG'],
    //   ['Mã khách hàng:', orderItem.user_id || 'N/A'],
    //   ['Tên khách hàng:', orderItem.customer_name],
    //   ['Số điện thoại:', orderItem.customer_phone],
    //   ['Địa chỉ:', orderItem.shipping_address],
    //   [''],
    //   ['THÔNG TIN THANH TOÁN'],
    //   ['Phương thức:', orderItem.payment_method],
    //   ['Tình trạng:', orderItem.payment_status],
    //   [''],
    //   ['SẢN PHẨM ĐÃ ĐẶT'],
    //   ['Sản phẩm', 'Tùy chọn', 'Đơn giá', 'Số lượng', 'Thành tiền']
    // ];

    // // Thêm các sản phẩm
    // if (orderItem.order_items && orderItem.order_items.length > 0) {
    //   orderItem.order_items.forEach(item => {
    //     let options = [];
    //     try {
    //       options = JSON.parse(item.selected_options || '[]');
    //     } catch (e) {
    //       options = [];
    //     }
    //     const optionText = options.length > 0 
    //       ? options.map(opt => opt.option_name).join(', ')
    //       : 'Không có';

    //     orderData.push([
    //       item.product_name,
    //       optionText,
    //       `${item.price?.toLocaleString('vi-VN')} đ`,
    //       item.quantity,
    //       `${item.total_price?.toLocaleString('vi-VN')} đ`
    //     ]);
    //   });
    // }

    // // Thêm tổng tiền
    // orderData.push(
    //   [''],
    //   ['', '', '', 'Tạm tính:', `${orderItem.total_amount?.toLocaleString('vi-VN')} đ`],
    //   ['', '', '', 'Phí vận chuyển:', 'Miễn phí'],
    //   ['', '', '', 'Tổng cộng:', `${orderItem.total_amount?.toLocaleString('vi-VN')} đ`]
    // );

    // // Thêm ghi chú nếu có
    // if (orderItem.order_note) {
    //   orderData.push(
    //     [''],
    //     ['GHI CHÚ'],
    //     [orderItem.order_note]
    //   );
    // }

    // // Tạo workbook và worksheet
    // const ws = XLSX.utils.aoa_to_sheet(orderData);
    // const wb = XLSX.utils.book_new();
    // XLSX.utils.book_append_sheet(wb, ws, 'Chi tiết đơn hàng');

    // // Định dạng độ rộng cột
    // ws['!cols'] = [
    //   { wch: 30 },
    //   { wch: 20 },
    //   { wch: 15 },
    //   { wch: 12 },
    //   { wch: 18 }
    // ];

    // // Xuất file
    // XLSX.writeFile(wb, `DonHang_${orderItem.order_id}_${new Date().getTime()}.xlsx`);
    // };
  
    return (
      <div>
        <div className="overlay-modal-ad" onClick={closeModal}></div>
        <div className='modal-order-detail'>
          <div className="details-card-order">
            <button className="close-btn" onClick={closeModal}>
              <FontAwesomeIcon icon={faXmark} />
            </button>
  
            <div className="details-body-order">
              <div className="details-content-order">
                
                {/* PHẦN 1: Header với ID đơn hàng và nút in */}
                <div className="order-header-section">
                  <h2>Chi tiết đơn hàng #{orderItem.order_id}</h2>
                  <button className="btn-print" onClick={handlePrint}>
                    <FontAwesomeIcon icon={faPrint} />
                    <span>In đơn</span>
                  </button>
                </div>
  
                {/* PHẦN 2: Chia 2 cột */}
                <div className="order-two-columns">
                  
                  {/* CỘT 1 */}
                  <div className="column-left">
                    
                    {/* Thông tin khách hàng */}
                    <div className="info-section-new">
                      <h3>👤 Thông tin khách hàng</h3>
                      <div className="info-list">
                        <div className="info-row">
                          <span className="label">Mã khách:</span>
                          <span className="value">{orderItem.user_id || 'N/A'}</span>
                        </div>
                        <div className="info-row">
                          <span className="label">Tên khách hàng:</span>
                          <span className="value">{orderItem.customer_name}</span>
                        </div>
                        <div className="info-row">
                          <span className="label">Số điện thoại:</span>
                          <span className="value">{orderItem.customer_phone}</span>
                        </div>
                        <div className="info-row full">
                          <span className="label">Địa chỉ:</span>
                          <span className="value">{orderItem.shipping_address}</span>
                        </div>
                      </div>
                    </div>
  
                    {/* Thông tin thanh toán */}
                    <div className="info-section-new">
                      <h3>💳 Thông tin thanh toán</h3>
                      <div className="info-list">
                        <div className="info-row">
                          <span className="label">Ngày đặt:</span>
                          <span className="value">
                            {new Date(orderItem.order_date).toLocaleString('vi-VN')}
                          </span>
                        </div>
                        <div className="info-row">
                          <span className="label">Phương thức:</span>
                          <span className="value">{orderItem.payment_method}</span>
                        </div>
                        <div className="info-row">
                          <span className="label">Tình trạng:</span>
                          <select
                            className={`payment-status-select status-${orderItem.payment_status?.replace(/\s+/g, '-')}`}
                            value={orderItem.payment_status}
                            onChange={(e) => onUpdatePaymentStatus(orderItem.order_id, e.target.value)}
                          >
                            <option value="Chưa thanh toán">Chưa thanh toán</option>
                            <option value="Đã thanh toán">Đã thanh toán</option>
                            <option value="Hoàn tiền">Hoàn tiền</option>
                          </select>
                        </div>
                      </div>
                    </div>
  
                  </div>
  
                  {/* CỘT 2 */}
                  <div className="column-right">
                    
                    {/* Thông tin vận chuyển */}
                    <div className="info-section-new shipping-section">
                      <h3>🚚 Thông tin vận chuyển</h3>
                      
                      <div className="shipping-timeline">
                        <div className={`timeline-step ${['pending', 'confirmed', 'shipping', 'delivered'].includes(orderItem.order_status) ? 'active' : ''}`}>
                          <div className="step-circle"></div>
                          <div className="step-label">Chờ xử lý</div>
                        </div>
                        
                        <div className={`timeline-step ${['confirmed', 'shipping', 'delivered'].includes(orderItem.order_status) ? 'active' : ''}`}>
                          <div className="step-circle"></div>
                          <div className="step-label">Đã xác nhận</div>
                        </div>
                        
                        <div className={`timeline-step ${['shipping', 'delivered'].includes(orderItem.order_status) ? 'active' : ''}`}>
                          <div className="step-circle"></div>
                          <div className="step-label">Đang giao</div>
                        </div>
                        
                        <div className={`timeline-step ${orderItem.order_status === 'delivered' ? 'active' : ''}`}>
                          <div className="step-circle"></div>
                          <div className="step-label">Hoàn thành</div>
                        </div>
                        
                        {orderItem.order_status === 'cancelled' && (
                          <div className="timeline-step cancelled active">
                            <div className="step-circle"></div>
                            <div className="step-label">Đã hủy</div>
                          </div>
                        )}
                      </div>
  
                      <div className="shipping-status-select-wrapper">
                        <label>Cập nhật trạng thái:</label>
                        <select
                          className={`shipping-status-select status-badge-${orderItem.order_status}`}
                          value={orderItem.order_status}
                          onChange={(e) => onUpdateOrderStatus(orderItem.order_id, e.target.value)}
                        >
                          <option value="pending">Chờ xử lý</option>
                          <option value="confirmed">Đã xác nhận</option>
                          <option value="shipping">Đang giao</option>
                          <option value="delivered">Hoàn thành</option>
                          <option value="cancelled">Đã hủy</option>
                        </select>
                      </div>
                    </div>
  
                  </div>
  
                </div>
  
                {/* PHẦN 3: Thông tin đơn hàng (giữ nguyên) */}
                <div className="info-section">
                  <h3>🛍️ Sản phẩm đã đặt</h3>
                  <div className="products-table">
                    <table>
                      <thead>
                        <tr>
                          <th>Sản phẩm</th>
                          <th>Tùy chọn</th>
                          <th>Đơn giá</th>
                          <th>SL</th>
                          <th>Thành tiền</th>
                        </tr>
                      </thead>
                      <tbody>
                        {orderItem.order_items && orderItem.order_items.length > 0 ? (
                          orderItem.order_items.map((item, index) => {
                            let options = [];
                            try {
                              options = JSON.parse(item.selected_options || '[]');
                            } catch (e) {
                              options = [];
                            }
  
                            return (
                              <tr key={index}>
                                <td>{item.product_name}</td>
                                <td>
                                  {options.length > 0 ? (
                                    <div className="options-list">
                                      {options.map((opt, i) => (
                                        <span key={i} className="option-tag">
                                          {opt.option_name}
                                        </span>
                                      ))}
                                    </div>
                                  ) : (
                                    <span className="no-option">Không có</span>
                                  )}
                                </td>
                                <td>{item.price?.toLocaleString('vi-VN')} đ</td>
                                <td className="text-center">{item.quantity}</td>
                                <td className="text-bold">{item.total_price?.toLocaleString('vi-VN')} đ</td>
                              </tr>
                            );
                          })
                        ) : (
                          <tr>
                            <td colSpan="5" className="text-center">Không có sản phẩm</td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
  
                  <div className="order-summary">
                    <div className="summary-row">
                      <span>Tạm tính:</span>
                      <span>{orderItem.total_amount?.toLocaleString('vi-VN')} đ</span>
                    </div>
                    <div className="summary-row">
                      <span>Phí vận chuyển:</span>
                      <span className="free-ship">Miễn phí</span>
                    </div>
                    <div className="summary-row total">
                      <span>Tổng cộng:</span>
                      <span className="total-amount">{orderItem.total_amount?.toLocaleString('vi-VN')} đ</span>
                    </div>
                  </div>
                </div>
  
                {/* Ghi chú */}
                {orderItem.order_note && (
                  <div className="info-section">
                    <h3>📝 Ghi chú</h3>
                    <div className="note-box">
                      {orderItem.order_note}
                    </div>
                  </div>
                )}
                
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  function DeleteModal({ closeModal, deleteOrder, selectedOrder }) {
    if (!selectedOrder) return null;
  
    return (
      <div className="delete-modal-overlay">
        <div className="delete-modal">
          <h2>Xác nhận xóa đơn hàng</h2>
          <p>
            Bạn có chắc chắn muốn xóa đơn hàng{" "}
            <strong>#{selectedOrder.order_id}</strong> không?
          </p>
          <div className="modal-actions">
            <button className="btn-delete" onClick={() => deleteOrder(selectedOrder.order_id)}>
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
  const [selectedStatus, setSelectedStatus] = useState("");
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState("");
  const [selectedPaymentStatus, setSelectedPaymentStatus] = useState("");
  
  const filteredOrders = orders.filter((order) => {
    // Tìm theo mã đơn hàng
    const matchSearch = 
      order.order_id.toString().includes(searchTerm);
    
    // Tìm theo trạng thái vận chuyển
    const matchStatus = selectedStatus
      ? order.order_status === selectedStatus
      : true;
    
    // Tìm theo phương thức thanh toán
    const matchPaymentMethod = selectedPaymentMethod
      ? order.payment_method === selectedPaymentMethod
      : true;

    // Tìm theo trạng thái thanh toán
    const matchPaymentStatus = selectedPaymentStatus
      ? order.payment_status === selectedPaymentStatus
      : true;
  
    // Lọc ngày
    const matchDate = !selectedDate || 
      new Date(order.order_date).toISOString().split('T')[0] === selectedDate;
  
    return matchSearch && matchStatus && matchPaymentMethod && matchPaymentStatus && matchDate;
  });  

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const totalPages = Math.ceil(filteredOrders.length / itemsPerPage);

  const handlePageChange = (pageNumber) => {
    if (pageNumber > 0 && pageNumber <= totalPages) {
      setCurrentPage(pageNumber);
    }
  };

  function exportToExcel(filteredOrders) {
    const formattedOrders = filteredOrders.map((orderItem) => {
      return { ...orderItem };
    });
  
    const ws = XLSX.utils.json_to_sheet(formattedOrders);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Orders");
    XLSX.writeFile(wb, "filtered_orders.xlsx");
  }

  return (
    <div className="page-container-order">
      {role === 'admin' ? <AdminSidebar /> : <EmployeeSidebar />}
      <div>
        <div className='head-admin_order'>
          <AdminHeader />
        </div>
        <div className='admin-page-order'>
          <div className='ad-filter-search-order'>
            <div className="ad-search-pro-order">
              <input
                type="text"
                data-cy="find-order-id-input"
                placeholder="Tìm theo mã đơn hàng"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              <FontAwesomeIcon
                icon={faSearch}
                className="icon-pro-ad-order"
              />
            </div>

            {/* Bộ lọc trạng thái */}
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="ad-filter-select"
            >
              <option value="">Tất cả trạng thái</option>
              <option value="pending">Chờ xử lý</option>
              <option value="confirmed">Đang xử lý</option>
              <option value="shipping">Đang giao</option>
              <option value="delivered">Hoàn thành</option>
              <option value="cancelled">Đã hủy</option>
            </select>

            {/* Bộ lọc phương thức thanh toán */}
            <select
              value={selectedPaymentMethod}
              onChange={(e) => setSelectedPaymentMethod(e.target.value)}
              className="ad-filter-select"
            >
              <option value="">Phương thức thanh toán</option>
              <option value="COD">COD</option>
              <option value="CARD">Thẻ tín dụng</option>
              {/* <option value="MOMO">Ví momo</option> */}
              <option value="ATM">Thẻ ATM</option>
            </select>

            {/* Bộ lọc trạng thái thanh toán */}
            <select
              value={selectedPaymentStatus}
              onChange={(e) => setSelectedPaymentStatus(e.target.value)}
              className="ad-filter-select"
            >
              <option value="">Trạng thái thanh toán</option>
              <option value="Chưa thanh toán">Chưa thanh toán</option>
              <option value="Đã thanh toán">Đã thanh toán</option>
              <option value="Hoàn tiền">Hoàn tiền</option>
            </select>

            {/* Bộ lọc ngày */}
            <div className="ad-filter-date-order">
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                max={new Date().toISOString().split("T")[0]}
              />
            </div>
          </div>
          <div className='ad-filter-btn-order'>
            <button 
              onClick={() => exportToExcel(filteredOrders)} 
              disabled={role !== 'admin'} 
              className={role !== 'admin' ? 'btn-disabled' : 'btn-order-only'}
              title="Xuất file"
            >
              <FontAwesomeIcon icon={faFileExport} />
            </button>

            <button title="Tải lại trang" className='btn-order-only' onClick={() => window.location.reload()}>
              <FontAwesomeIcon icon={faRotateBack} />
            </button>
          </div>
          <div className='table-wrapper'>
            <table>
              <thead>
                <tr>
                  <th>
                    <input
                      type="checkbox"
                      onChange={handleSelectAll}
                      checked={selectedIds.length === filteredOrders.length && filteredOrders.length > 0}
                    />
                  </th>
                  <th className='border-top-left'>Mã đơn</th>
                  <th>Ngày đặt</th>
                  <th>Khách hàng</th>
                  <th>SĐT</th>
                  <th>Tổng tiền</th>
                  <th>Phương thức</th>
                  <th>Thanh toán</th>
                  <th>Trạng thái</th>
                  <th className='border-top-right'>Hành động</th>
                </tr>
              </thead>
          
              <tbody>
                {filteredOrders
                  .slice(indexOfFirstItem, indexOfLastItem)
                  .map((orderItem) => (
                    <tr key={orderItem.order_id}>
                      <td>
                        <input
                          type="checkbox"
                          checked={selectedIds.includes(orderItem.order_id)}
                          onChange={() => handleSelectOne(orderItem.order_id)}
                        />
                      </td>
                      <td>{orderItem.order_id}</td>
                      <td>{new Date(orderItem.order_date).toLocaleDateString('vi-VN')}</td>
                      <td>{orderItem.customer_name}</td>
                      <td>{orderItem.customer_phone}</td>
                      <td>{orderItem.total_amount?.toLocaleString('vi-VN')} đ</td>
                      <td>
                        <span className={`status-${orderItem.payment_method}`}>
                            {orderItem.payment_method === 'COD' && 'COD'}
                            {orderItem.payment_method === 'CARD' && 'Thẻ tín dụng'}
                            {/* {orderItem.payment_method === 'MOMO' && 'Ví momo'} */}
                            {orderItem.payment_method === 'ATM' && 'Thẻ ATM'}
                          </span>
                      </td>
                      <td>
                        <span className={`status-${orderItem.payment_status}`}>
                            {orderItem.payment_status === 'Chưa thanh toán' && 'Chưa thanh toán'}
                            {orderItem.payment_status === 'Đã thanh toán' && 'Đã thanh toán'}
                            {orderItem.payment_status === 'Hoàn tiền' && 'Hoàn tiền'}
                          </span>
                      </td>
                      <td>
                        <span className={`status-${orderItem.order_status}`}>
                          {orderItem.order_status === 'pending' && 'Chờ xử lý'}
                          {orderItem.order_status === 'confirmed' && 'Đang xử lý'}
                          {orderItem.order_status === 'shipping' && 'Đang giao'}
                          {orderItem.order_status === 'delivered' && 'Hoàn thành'}
                          {orderItem.order_status === 'cancelled' && 'Đã hủy'}
                        </span>
                      </td>
                      <td>
                        <button className='btn-table' onClick={() => openModal('details', orderItem)}>
                          <FontAwesomeIcon icon={faEye} />
                        </button>

                        <button 
                          onClick={() => openModal('delete', orderItem)} 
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
          </div>
          
          <BulkActionButtons
            selectedIds={selectedIds}
            deleteCategory={deleteOrder}
            setSelectedIds={setSelectedIds}
          />
          <PageNumber
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={handlePageChange}
          />
          
          {isModalOpen && (
            modalMode === 'details' ? (
              <DetailsModal
                orderItem={selectedOrder}
                closeModal={closeModal}
                onUpdateOrderStatus={updateOrderStatus}
                onUpdatePaymentStatus={updatePaymentStatus}
              />
            ) : modalMode === 'delete' ? (
              <DeleteModal
                closeModal={closeModal}
                deleteOrder={deleteOrder}
                selectedOrder={selectedOrder}
              />
            ) : null
          )}
        </div>
      </div>
    </div>
  );
}

export default OrderList;