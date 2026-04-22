// src/pages/Payment.jsx — Record and view payments

import React, { useEffect, useState } from 'react'
import api from '../api'

const EMPTY = { B_id: '', Amount: '', T_id: '', Status: 'Paid' }

export default function Payment() {
  const [payments, setPayments]   = useState([])
  const [bookings, setBookings]   = useState([])
  const [form, setForm]           = useState(EMPTY)
  const [loading, setLoading]     = useState(true)
  const [msg, setMsg]             = useState(null)

  const load = () => {
    setLoading(true)
    Promise.all([api.get('/payment'), api.get('/bookings')])
      .then(([p, b]) => { setPayments(p.data); setBookings(b.data) })
      .catch(e => flash('danger', e.message))
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const flash = (type, text) => { setMsg({ type, text }); setTimeout(() => setMsg(null), 4000) }
  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value })

  // Auto-calculate amount when booking changes
  const handleBookingChange = e => {
    const b_id = e.target.value
    setForm(prev => ({ ...prev, B_id: b_id }))
    if (b_id) {
      const booking = bookings.find(b => b.B_id == b_id)
      if (booking) {
        const nights = Math.max(1, Math.round(
          (new Date(booking.CO_date) - new Date(booking.CI_date)) / 86400000
        ))
        setForm(prev => ({ ...prev, B_id: b_id, Amount: (nights * booking.Rate * booking.Count).toFixed(2) }))
      }
    }
  }

  const handleSubmit = async e => {
    e.preventDefault()
    try {
      const res = await api.post('/payment', form)
      flash('success', `Payment #${res.data.P_id} recorded successfully!`)
      setForm(EMPTY)
      load()
    } catch (err) {
      flash('danger', err.response?.data?.error || err.message)
    }
  }

  const statusBadge = s => {
    if (s === 'Paid')    return <span className="badge badge-success">Paid</span>
    if (s === 'Pending') return <span className="badge badge-warning">Pending</span>
    return                      <span className="badge badge-danger">Failed</span>
  }

  const total = payments.filter(p => p.Status === 'Paid')
    .reduce((sum, p) => sum + parseFloat(p.Amount || 0), 0)

  return (
    <>
      <div className="page-header">
        <div><h2>💳 Payment</h2><p>Record and manage guest payments</p></div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ color: 'var(--accent)', fontWeight: 700, fontSize: 18 }}>
            ₹{total.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
          </div>
          <div style={{ color: 'var(--text-muted)', fontSize: 12 }}>Total Collected</div>
        </div>
      </div>

      <div className="page-body">
        {msg && <div className={`alert alert-${msg.type}`}>{msg.type==='success'?'✅':'❌'} {msg.text}</div>}

        <div className="two-col">
          <div className="card">
            <div className="card-title">💰 Record Payment</div>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Booking *</label>
                <select className="form-control" name="B_id" value={form.B_id}
                  onChange={handleBookingChange} required>
                  <option value="">Select Booking</option>
                  {bookings.map(b => (
                    <option key={b.B_id} value={b.B_id}>
                      #B{b.B_id} — {b.Customer_Name} — Room {b.Room_no}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Amount (₹) *</label>
                <input className="form-control" name="Amount" type="number" step="0.01"
                  value={form.Amount} onChange={handleChange} required placeholder="Auto-calculated" />
              </div>
              <div className="form-group">
                <label>Transaction ID</label>
                <input className="form-control" name="T_id" value={form.T_id}
                  onChange={handleChange} placeholder="UPI/Card Ref No." />
              </div>
              <div className="form-group">
                <label>Payment Status</label>
                <select className="form-control" name="Status" value={form.Status} onChange={handleChange}>
                  <option>Paid</option>
                  <option>Pending</option>
                  <option>Failed</option>
                </select>
              </div>
              <button className="btn btn-primary btn-full mt-16" type="submit">
                💳 Record Payment
              </button>
            </form>
          </div>

          <div className="card">
            <div className="card-title">📋 Payment Records ({payments.length})</div>
            {loading ? <div className="loading">Loading…</div> : (
              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr><th>P_ID</th><th>Booking</th><th>Customer</th><th>Amount</th><th>Transaction</th><th>Status</th></tr>
                  </thead>
                  <tbody>
                    {payments.length === 0 ? (
                      <tr><td colSpan={6} style={{textAlign:'center',color:'var(--text-muted)',padding:24}}>No payments recorded.</td></tr>
                    ) : payments.map(p => (
                      <tr key={p.P_id}>
                        <td><strong>#{p.P_id}</strong></td>
                        <td>#B{p.B_id} / Rm {p.Room_no}</td>
                        <td>{p.Customer_Name}</td>
                        <td><strong>₹{Number(p.Amount).toLocaleString()}</strong></td>
                        <td style={{ color: 'var(--text-muted)', fontSize: 12 }}>{p.T_id || '—'}</td>
                        <td>{statusBadge(p.Status)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  )
}
