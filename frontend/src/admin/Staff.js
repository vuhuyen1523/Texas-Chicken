import React from 'react'
import './Staff.css'
import AdminSidebar from '../components/AdminSidebar'
import AdminHeader from '../components/AdminHeader'

function Staff() {
  return (
    <div className="page-container">
      <AdminSidebar />
      <div>
        <AdminHeader />
      </div>
    </div>
  )
}

export default Staff