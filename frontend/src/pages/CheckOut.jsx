// src/pages/CheckOut.jsx — Check-out management

import React, { useEffect, useState } from 'react'
import api from '../api'

export default function CheckOut() {
  const [pending, setPending]   = useState([])  // guests ready to check out
  const [history, setHistory]   = useState([])  // past check-outs
  const [loading, setLoading]   = useState(true)
  const [msg, setMsg]           = useState(null)

  const load = () => {
    setLoading(true)
    Promise.all([api.get('/checkout/pending'), api.get('/checkout')])
      .then(([p, h]) => { setPending(p.data); setHistory(h.data) })
      .catch(e => flash('danger', e.message))
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const flash = (type, text) => { setMsg({ type, text }); setTimeout(() => setMsg(null), 4000) }

  const handleCheckOut = async (B_id) => {
    try {
      const res = await api.post('/checkout', { B_id })
      flash('success', `Checked out at ${res.data.time} — Room freed!`)
      load()
    } catch (err) {
      flash('danger', err.response?.data?.error || err.message)
    }
  }

  return (
    <>
      <div className="page-header">
        <div><h2>🚪 Check Out</h2><p>Process guest departures and free rooms</p></div>
        <span style={{ color: 'var(--info)', fontWeight: 600 }}>{pending.length} In-House</span>
      </div>

      <div className="page-body">
        {msg && <div className={`alert alert-${msg.type}`}>{msg.type==='success'?'✅':'❌'} {msg.text}</div>}
        {loading ? <div className="loading">⏳ Loading…</div> : (
          <>
            {/* Pending Check-Outs (currently checked-in guests) */}
            <div className="card mb-16">
              <div className="card-title">🏨 Guests Currently Checked In ({pending.length})</div>
              {pending.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-icon">🏖️</div>
                  <p>No guests are currently checked in.</p>
                </div>
              ) : (
                <div className="table-wrapper">
                  <table>
                    <thead>
                      <tr><th>Booking ID</th><th>Customer</th><th>Room</th><th>Checked In</th><th>Due Check-Out</th><th>Action</th></tr>
                    </thead>
                    <tbody>
                      {pending.map(p => {
                        const isOverdue = new Date(p.CO_date) < new Date()
                        return (
                          <tr key={p.B_id}>
                            <td><strong>#B{p.B_id}</strong></td>
                            <td>{p.Customer_Name}</td>
                            <td>Room {p.Room_no}</td>
                            <td>{p.CI_Date}</td>
                            <td>
                              <span className={isOverdue ? 'badge badge-danger' : 'badge badge-info'}>
                                {p.CO_date?.slice(0,10)} {isOverdue && '⚠️ Overdue'}
                              </span>
                            </td>
                            <td>
                              <button className="btn btn-primary btn-sm"
                                onClick={() => handleCheckOut(p.B_id)}>
                                🚪 Check Out
                              </button>
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Check-Out History */}
            <div className="card">
              <div className="card-title">📋 Check-Out History ({history.length})</div>
              {history.length === 0 ? (
                <div className="empty-state"><p>No check-outs recorded yet.</p></div>
              ) : (
                <div className="table-wrapper">
                  <table>
                    <thead>
                      <tr><th>Booking ID</th><th>Customer</th><th>Room</th><th>Check-Out Date</th><th>Time</th></tr>
                    </thead>
                    <tbody>
                      {history.map(h => (
                        <tr key={h.B_id}>
                          <td><strong>#B{h.B_id}</strong></td>
                          <td>{h.Customer_Name}</td>
                          <td>Room {h.Room_no}</td>
                          <td>{h.Date}</td>
                          <td><span className="badge badge-muted">{h.Time}</span></td>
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
