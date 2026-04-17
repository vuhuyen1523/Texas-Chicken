import React from 'react'
import './StaffCreate.css'
import AdminSidebar from '../components/AdminSidebar'
import AdminHeader from '../components/AdminHeader'

function StaffCreate() {
  return (
    <div className="page-container">
      <AdminSidebar />
      <div className='main-container'>
        <AdminHeader />
      </div>
    </div>
  )
}

export default StaffCreate
