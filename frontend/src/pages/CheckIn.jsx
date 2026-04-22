// src/pages/CheckIn.jsx — Check-in management

import React, { useEffect, useState } from 'react'
import api from '../api'

export default function CheckIn() {
  const [pending, setPending]     = useState([])   // bookings ready to check in
  const [history, setHistory]     = useState([])   // completed check-ins
  const [loading, setLoading]     = useState(true)
  const [msg, setMsg]             = useState(null)

  const load = () => {
    setLoading(true)
    Promise.all([api.get('/checkin/pending'), api.get('/checkin')])
      .then(([p, h]) => { setPending(p.data); setHistory(h.data) })
      .catch(e => flash('danger', e.message))
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const flash = (type, text) => { setMsg({ type, text }); setTimeout(() => setMsg(null), 4000) }

  const handleCheckIn = async (B_id, C_id) => {
    try {
      const res = await api.post('/checkin', { B_id, C_id })
      flash('success', `Check-in done at ${res.data.time} on ${res.data.date}`)
      load()
    } catch (err) {
      flash('danger', err.response?.data?.error || err.message)
    }
  }

  return (
    <>
      <div className="page-header">
        <div><h2>✅ Check In</h2><p>Process guest arrivals</p></div>
        <span style={{ color: 'var(--warning)', fontWeight: 600 }}>{pending.length} Pending</span>
      </div>

      <div className="page-body">
        {msg && <div className={`alert alert-${msg.type}`}>{msg.type==='success'?'✅':'❌'} {msg.text}</div>}
        {loading ? <div className="loading">⏳ Loading…</div> : (
          <>
            {/* Pending Check-Ins */}
            <div className="card mb-16">
              <div className="card-title">⏳ Pending Check-Ins ({pending.length})</div>
              {pending.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-icon">🎉</div>
                  <p>All bookings have been checked in!</p>
                </div>
              ) : (
                <div className="table-wrapper">
                  <table>
                    <thead>
                      <tr><th>Booking ID</th><th>Customer</th><th>Room</th><th>Check-In Date</th><th>Check-Out Date</th><th>Action</th></tr>
                    </thead>
                    <tbody>
                      {pending.map(p => (
                        <tr key={p.B_id}>
                          <td><strong>#B{p.B_id}</strong></td>
                          <td>{p.Customer_Name}</td>
                          <td>Room {p.Room_no}</td>
                          <td>
                            <span className={new Date(p.CI_date) <= new Date() ? 'badge badge-warning' : 'badge badge-info'}>
                              {p.CI_date?.slice(0,10)}
                            </span>
                          </td>
                          <td>{p.CO_date?.slice(0,10)}</td>
                          <td>
                            <button className="btn btn-success btn-sm"
                              onClick={() => handleCheckIn(p.B_id, p.C_id)}>
                              ✅ Check In Now
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Check-In History */}
            <div className="card">
              <div className="card-title">📋 Check-In History ({history.length})</div>
              {history.length === 0 ? (
                <div className="empty-state"><p>No check-ins recorded yet.</p></div>
              ) : (
                <div className="table-wrapper">
                  <table>
                    <thead>
                      <tr><th>Booking ID</th><th>Customer</th><th>Room</th><th>Date</th><th>Time</th><th>Check-Out Date</th></tr>
                    </thead>
                    <tbody>
                      {history.map(h => (
                        <tr key={h.B_id}>
                          <td><strong>#B{h.B_id}</strong></td>
                          <td>{h.Customer_Name}</td>
                          <td>Room {h.Room_no}</td>
                          <td>{h.Date}</td>
                          <td><span className="badge badge-success">{h.Time}</span></td>
                          <td>{h.CO_date?.slice(0,10)}</td>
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
