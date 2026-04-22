// src/pages/Dashboard.jsx — Summary stats and recent bookings

import React, { useEffect, useState } from 'react'
import api from '../api'

function StatCard({ icon, iconClass, value, label }) {
  return (
    <div className="stat-card">
      <div className={`stat-icon ${iconClass}`}>{icon}</div>
      <div className="stat-info">
        <h3>{value}</h3>
        <p>{label}</p>
      </div>
    </div>
  )
}

export default function Dashboard() {
  const [stats, setStats] = useState({ customers: 0, rooms: 0, bookings: 0, available: 0, staff: 0 })
  const [recentBookings, setRecentBookings] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      api.get('/customers'),
      api.get('/rooms'),
      api.get('/bookings'),
      api.get('/rooms?status=Available'),
      api.get('/staff'),
    ]).then(([c, r, b, avail, s]) => {
      setStats({
        customers: c.data.length,
        rooms:     r.data.length,
        bookings:  b.data.length,
        available: avail.data.length,
        staff:     s.data.length,
      })
      setRecentBookings(b.data.slice(0, 6))
    }).catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  const statusBadge = (room) => {
    if (room === 'Available') return <span className="badge badge-success">Available</span>
    if (room === 'Booked') return <span className="badge badge-warning">Booked</span>
    return <span className="badge badge-danger">Maintenance</span>
  }

  return (
    <>
      <div className="page-header">
        <div>
          <h2>Dashboard</h2>
          <p>Welcome to the Hotel Management System</p>
        </div>
        <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>
          {new Date().toLocaleDateString('en-IN', { weekday:'long', year:'numeric', month:'long', day:'numeric' })}
        </span>
      </div>

      <div className="page-body">
        {loading ? (
          <div className="loading">⏳ Loading dashboard...</div>
        ) : (
          <>
            <div className="stats-grid">
              <StatCard icon="👥" iconClass="gold"   value={stats.customers} label="Total Customers" />
              <StatCard icon="🛏️" iconClass="blue"   value={stats.rooms}     label="Total Rooms" />
              <StatCard icon="✅" iconClass="green"  value={stats.available} label="Available Rooms" />
              <StatCard icon="📅" iconClass="purple" value={stats.bookings}  label="Total Bookings" />
              <StatCard icon="👨‍💼" iconClass="red"  value={stats.staff}     label="Staff Members" />
            </div>

            <div className="card">
              <div className="card-title">📋 Recent Bookings</div>
              {recentBookings.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-icon">📭</div>
                  <p>No bookings yet. Create one from the Booking page.</p>
                </div>
              ) : (
                <div className="table-wrapper">
                  <table>
                    <thead>
                      <tr>
                        <th>Booking ID</th>
                        <th>Customer</th>
                        <th>Room</th>
                        <th>Type</th>
                        <th>Check-In</th>
                        <th>Check-Out</th>
                        <th>Guests</th>
                      </tr>
                    </thead>
                    <tbody>
                      {recentBookings.map(b => (
                        <tr key={b.B_id}>
                          <td><strong>#B{b.B_id}</strong></td>
                          <td>{b.Customer_Name}</td>
                          <td>Room {b.Room_no}</td>
                          <td><span className="badge badge-info">{b.Room_Type}</span></td>
                          <td>{b.CI_date?.slice(0,10)}</td>
                          <td>{b.CO_date?.slice(0,10)}</td>
                          <td>{b.Count}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </>
  )
}
