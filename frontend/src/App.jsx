// src/App.jsx — Root component with sidebar navigation and routing

import React from 'react'
import { BrowserRouter, Routes, Route, NavLink } from 'react-router-dom'

import Dashboard  from './pages/Dashboard'
import Customers  from './pages/Customers'
import Rooms      from './pages/Rooms'
import Staff      from './pages/Staff'
import Booking    from './pages/Booking'
import CheckIn    from './pages/CheckIn'
import CheckOut   from './pages/CheckOut'
import Payment    from './pages/Payment'
import FoodOrder  from './pages/FoodOrder'
import Services   from './pages/Services'

const navItems = [
  { label: 'Dashboard',    path: '/',          icon: '🏠', section: 'Overview' },
  { label: 'Customers',    path: '/customers', icon: '👥', section: 'Management' },
  { label: 'Rooms',        path: '/rooms',     icon: '🛏️', section: 'Management' },
  { label: 'Staff',        path: '/staff',     icon: '👨‍💼', section: 'Management' },
  { label: 'Booking',      path: '/booking',   icon: '📅', section: 'Operations' },
  { label: 'Check In',     path: '/checkin',   icon: '✅', section: 'Operations' },
  { label: 'Check Out',    path: '/checkout',  icon: '🚪', section: 'Operations' },
  { label: 'Payment',      path: '/payment',   icon: '💳', section: 'Operations' },
  { label: 'Food Order',   path: '/food',      icon: '🍽️', section: 'Services' },
  { label: 'Services',     path: '/services',  icon: '🛎️', section: 'Services' },
]

function Sidebar() {
  const sections = [...new Set(navItems.map(i => i.section))]
  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <h1>🏨 HMS</h1>
        <p>Hotel Management System</p>
      </div>
      <nav className="sidebar-nav">
        {sections.map(section => (
          <div key={section}>
            <div className="sidebar-section-label">{section}</div>
            {navItems.filter(i => i.section === section).map(item => (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === '/'}
                className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
              >
                <span className="nav-icon">{item.icon}</span>
                {item.label}
              </NavLink>
            ))}
          </div>
        ))}
      </nav>
    </aside>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <div className="app-layout">
        <Sidebar />
        <div className="main-content">
          <Routes>
            <Route path="/"          element={<Dashboard />} />
            <Route path="/customers" element={<Customers />} />
            <Route path="/rooms"     element={<Rooms />} />
            <Route path="/staff"     element={<Staff />} />
            <Route path="/booking"   element={<Booking />} />
            <Route path="/checkin"   element={<CheckIn />} />
            <Route path="/checkout"  element={<CheckOut />} />
            <Route path="/payment"   element={<Payment />} />
            <Route path="/food"      element={<FoodOrder />} />
            <Route path="/services"  element={<Services />} />
          </Routes>
        </div>
      </div>
    </BrowserRouter>
  )
}
