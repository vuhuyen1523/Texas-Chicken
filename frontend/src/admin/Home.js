import React, { useState, useEffect } from 'react'
import axios from 'axios'
import './Home.css'
import AdminSidebar from '../components/AdminSidebar'
import AdminHeader from '../components/AdminHeader'
import EmployeeSidebar from '../components/EmployeeSidebar'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'

function Home() {
  const role = localStorage.getItem('role')
  const [timeRange, setTimeRange] = useState('day')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const [stats, setStats] = useState({
    totalCustomers: 0,
    totalOrders: 0,
    pendingOrders: 0,
    revenue: 0
  })

  const [revenueData, setRevenueData] = useState([])
  const [orderStatusData, setOrderStatusData] = useState([])
  const [bestSellers, setBestSellers] = useState([])
  const [recentOrders, setRecentOrders] = useState([])

  // Fetch thống kê tổng quan
  const fetchStats = async () => {
    try {
      const response = await axios.get(`http://localhost:4000/api/dashboard/stats`);
      if (response.data.success) {
        setStats(response.data.data)
      }
    } catch (err) {
      console.error('Error fetching stats:', err)
      setError('Không thể tải thống kê')
    }
  }

  // Fetch dữ liệu doanh thu
  const fetchRevenueData = async (range) => {
    try {
      const response = await axios.get(`http://localhost:4000/api/dashboard/revenue?timeRange=${range}`)
      console.log('Revenue response:', response.data) // Thêm dòng này
      if (response.data.success) {
        const formatted = formatRevenueData(response.data.data, range)
        console.log('Formatted data:', formatted) // Thêm dòng này
        setRevenueData(formatted)
      }
    } catch (err) {
      console.error('Error fetching revenue:', err)
    }
  }

  // Format dữ liệu doanh thu theo timeRange
  const formatRevenueData = (data, range) => {
    if (!data || data.length === 0) {
      return []
    }

    const timeLabels = {
      day: ['00:00', '04:00', '08:00', '12:00', '16:00', '20:00'],
      week: ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'],
      month: ['Tuần 1', 'Tuần 2', 'Tuần 3', 'Tuần 4'],
      year: ['T1', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'T8', 'T9', 'T10', 'T11', 'T12']
    }

    return data.map((item) => ({
      time: timeLabels[range][item.time_unit - 1] || `${item.time_unit}`,
      revenue: parseFloat(item.revenue) || 0
    }))
  }

  // Fetch trạng thái đơn hàng
  const fetchOrderStatus = async () => {
    try {
      const response = await axios.get(`http://localhost:4000/api/dashboard/order-status`)
      if (response.data.success) {
        const colored = response.data.data.map(item => ({
          ...item,
          color: item.status === 'delivered' ? '#10b981' : '#ef4444'
        }))
        setOrderStatusData(colored)
      }
    } catch (err) {
      console.error('Error fetching order status:', err)
    }
  }

  // Fetch sản phẩm bán chạy
  const fetchBestSellers = async () => {
    try {
      const response = await axios.get(`http://localhost:4000/api/dashboard/best-sellers?limit=5`)
      if (response.data.success) {
        setBestSellers(response.data.data)
      }
    } catch (err) {
      console.error('Error fetching best sellers:', err)
    }
  }

  // Fetch đơn hàng gần đây
  const fetchRecentOrders = async () => {
    try {
      const response = await axios.get(`http://localhost:4000/api/dashboard/recent-orders?limit=5`)
      if (response.data.success) {
        setRecentOrders(response.data.data)
      }
    } catch (err) {
      console.error('Error fetching recent orders:', err)
    }
  }

  // Load tất cả dữ liệu khi component mount
  useEffect(() => {
    const fetchAllData = async () => {
      setLoading(true)
      try {
        await Promise.all([
          fetchStats(),
          fetchRevenueData(timeRange),
          fetchOrderStatus(),
          fetchBestSellers(),
          fetchRecentOrders()
        ])
      } catch (err) {
        setError('Có lỗi xảy ra khi tải dữ liệu')
      } finally {
        setLoading(false)
      }
    }
    
    fetchAllData()
  }, [])

  // Cập nhật dữ liệu doanh thu khi thay đổi timeRange
  useEffect(() => {
    fetchRevenueData(timeRange)
  }, [timeRange])

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(value)
  }

  const getStatusBadge = (status) => {
    const statusConfig = {
      pending: { label: 'Đang xử lý', className: 'status-pending' },
      completed: { label: 'Hoàn thành', className: 'status-completed' },
      cancelled: { label: 'Đã hủy', className: 'status-cancelled' }
    }
    return statusConfig[status] || statusConfig.pending
  }

  const formatDate = (dateString) => {
    const date = new Date(dateString)
    return date.toLocaleString('vi-VN')
  }

  if (loading) {
    return (
      <div className="page-container">
        {role === 'admin' ? <AdminSidebar /> : <EmployeeSidebar />}
        <div className="main-content">
          <AdminHeader />
          <div className="loading-container">
            <div className="spinner"></div>
            <p>Đang tải dữ liệu...</p>
          </div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="page-container">
        {role === 'admin' ? <AdminSidebar /> : <EmployeeSidebar />}
        <div className="main-content">
          <AdminHeader />
          <div className="error-container">
            <p className="error-message">{error}</p>
            <button onClick={() => window.location.reload()}>Thử lại</button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="page-container">
      {role === 'admin' ? <AdminSidebar /> : <EmployeeSidebar />}
      <div className="main-content">
        <AdminHeader />
        
        <div className="admin-dashboard">

          {/* Thống kê tổng quan */}
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-icon customers">👥</div>
              <div className="stat-info">
                <div className="stat-value">{stats.totalCustomers.toLocaleString()}</div>
                <div className="stat-label">Tổng khách hàng</div>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon orders">📦</div>
              <div className="stat-info">
                <div className="stat-value">{stats.totalOrders.toLocaleString()}</div>
                <div className="stat-label">Tổng đơn hàng</div>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon pending">⏳</div>
              <div className="stat-info">
                <div className="stat-value">{stats.pendingOrders.toLocaleString()}</div>
                <div className="stat-label">Đơn đã giao</div>
              </div>
            </div>
          </div>

          {/* Biểu đồ doanh thu */}
          <div className="chart-section">
            <div className="chart-header">
              <h2>Doanh thu</h2>
              <div className="time-range-selector">
                <button 
                  className={timeRange === 'day' ? 'active' : ''} 
                  onClick={() => setTimeRange('day')}
                >
                  Ngày
                </button>
                <button 
                  className={timeRange === 'week' ? 'active' : ''} 
                  onClick={() => setTimeRange('week')}
                >
                  Tuần
                </button>
                <button 
                  className={timeRange === 'month' ? 'active' : ''} 
                  onClick={() => setTimeRange('month')}
                >
                  Tháng
                </button>
                <button 
                  className={timeRange === 'year' ? 'active' : ''} 
                  onClick={() => setTimeRange('year')}
                >
                  Năm
                </button>
              </div>
            </div>
            {revenueData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={revenueData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="time" />
                  <YAxis tickFormatter={(value) => `${(value / 1000000).toFixed(0)}M`} />
                  <Tooltip formatter={(value) => formatCurrency(value)} />
                  <Legend />
                  <Line type="monotone" dataKey="revenue" stroke="#3b82f6" strokeWidth={2} name="Doanh thu" />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <p className="no-data">Chưa có dữ liệu doanh thu</p>
            )}
          </div>

          {/* Biểu đồ tròn */}
          <div className="charts-row">
            <div className="chart-section">
              <h2>Trạng thái đơn hàng</h2>
              {orderStatusData.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={orderStatusData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {orderStatusData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <p className="no-data">Chưa có dữ liệu đơn hàng</p>
              )}
            </div>

            <div className="chart-section">
              <h2>Sản phẩm bán chạy</h2>
              {bestSellers.length > 0 ? (
                <div className="best-sellers-list">
                  {bestSellers.map((product, index) => (
                    <div key={product.id} className="best-seller-item">
                      <div className="rank">#{index + 1}</div>
                      <div className="product-image-container">
                        {product.image && product.image.startsWith('/') ? (
                          <img 
                            src={`http://localhost:4000${product.image}`} 
                            alt={product.name}
                            className="product-image"
                            onError={(e) => {
                              e.target.style.display = 'none';
                              e.target.nextSibling.style.display = 'flex';
                            }}
                          />
                        ) : null}
                        <div className="product-icon-fallback" style={{ display: 'none' }}>
                          🍗
                        </div>
                      </div>
                      <div className="product-details">
                        <div className="product-name">{product.name}</div>
                        <div className="product-stats">
                          Đã bán: {product.sold} | {formatCurrency(product.revenue)}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="no-data">Chưa có dữ liệu sản phẩm</p>
              )}
            </div>
          </div>

          {/* Bảng đơn hàng gần đây */}
          <div className="chart-section">
            <h2>Đơn hàng gần đây</h2>
            {recentOrders.length > 0 ? (
              <div className="table-container">
                <table className="orders-table">
                  <thead>
                    <tr>
                      <th>Mã đơn</th>
                      <th>Khách hàng</th>
                      <th>Thời gian</th>
                      <th>Tổng tiền</th>
                      <th>Trạng thái</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentOrders.map((order) => {
                      const statusConfig = getStatusBadge(order.status)
                      return (
                        <tr key={order.id}>
                          <td className="order-id">{order.id}</td>
                          <td>{order.customer}</td>
                          <td>{formatDate(order.date)}</td>
                          <td className="order-total">{formatCurrency(order.total)}</td>
                          <td>
                            <span className={`status-badge ${statusConfig.className}`}>
                              {statusConfig.label}
                            </span>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="no-data">Chưa có đơn hàng nào</p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default Home