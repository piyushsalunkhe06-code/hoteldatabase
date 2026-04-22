// src/pages/FoodOrder.jsx — Menu browsing and food order placement

import React, { useEffect, useState } from 'react'
import api from '../api'

const CATEGORIES = ['All', 'Breakfast', 'Lunch', 'Dinner', 'Snacks', 'Beverages']

export default function FoodOrder() {
  const [menu, setMenu]         = useState([])
  const [orders, setOrders]     = useState([])
  const [bookings, setBookings] = useState([])
  const [cart, setCart]         = useState([])   // { Item_ID, Item_Name, Price, Quantity }
  const [B_id, setBId]          = useState('')
  const [category, setCategory] = useState('All')
  const [loading, setLoading]   = useState(true)
  const [msg, setMsg]           = useState(null)

  const load = () => {
    setLoading(true)
    Promise.all([api.get('/food/menu'), api.get('/food/orders'), api.get('/bookings')])
      .then(([m, o, b]) => { setMenu(m.data); setOrders(o.data); setBookings(b.data) })
      .catch(e => flash('danger', e.message))
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const flash = (type, text) => { setMsg({ type, text }); setTimeout(() => setMsg(null), 4000) }

  const addToCart = (item) => {
    setCart(prev => {
      const existing = prev.find(c => c.Item_ID === item.Item_ID)
      if (existing) return prev.map(c => c.Item_ID === item.Item_ID ? { ...c, Quantity: c.Quantity + 1 } : c)
      return [...prev, { ...item, Quantity: 1 }]
    })
  }

  const removeFromCart = (Item_ID) => setCart(prev => prev.filter(c => c.Item_ID !== Item_ID))

  const cartTotal = cart.reduce((sum, c) => sum + c.Price * c.Quantity, 0)

  const placeOrder = async () => {
    if (!B_id) return flash('danger', 'Please select a booking first.')
    if (cart.length === 0) return flash('danger', 'Cart is empty.')
    try {
      const res = await api.post('/food/orders', {
        B_id,
        items: cart.map(c => ({ Item_ID: c.Item_ID, Quantity: c.Quantity }))
      })
      flash('success', `Order #${res.data.Order_No} placed! Total: ₹${res.data.T_Amount}`)
      setCart([])
      setBId('')
      load()
    } catch (err) {
      flash('danger', err.response?.data?.error || err.message)
    }
  }

  const statusBadge = s => {
    const map = { Pending:'badge-warning', Preparing:'badge-info', Delivered:'badge-success', Cancelled:'badge-danger' }
    return <span className={`badge ${map[s] || 'badge-muted'}`}>{s}</span>
  }

  const updateStatus = async (id, status) => {
    try { await api.put(`/food/orders/${id}/status`, { Order_Status: status }); load() }
    catch (err) { flash('danger', err.message) }
  }

  const filteredMenu = category === 'All' ? menu : menu.filter(m => m.Category === category)

  return (
    <>
      <div className="page-header">
        <div><h2>🍽️ Food Orders</h2><p>Browse menu and place in-room food orders</p></div>
        <span style={{ color: 'var(--accent)', fontWeight: 600 }}>
          🛒 {cart.length} item(s) in cart
        </span>
      </div>

      <div className="page-body">
        {msg && <div className={`alert alert-${msg.type}`}>{msg.type==='success'?'✅':'❌'} {msg.text}</div>}

        {/* Category filter */}
        <div className="flex-row mb-16">
          {CATEGORIES.map(c => (
            <button key={c}
              className={`btn btn-sm ${category === c ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setCategory(c)}>{c}</button>
          ))}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 20, alignItems: 'start' }}>
          {/* ── Menu Grid ── */}
          <div>
            <div className="card">
              <div className="card-title">🍱 Menu ({filteredMenu.length} items)</div>
              {loading ? <div className="loading">Loading…</div> : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 12 }}>
                  {filteredMenu.map(item => (
                    <div key={item.Item_ID} style={{
                      background: 'var(--bg-secondary)', border: '1px solid var(--border)',
                      borderRadius: 10, padding: 14, display: 'flex', flexDirection: 'column', gap: 8
                    }}>
                      <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>
                        {item.Item_Name}
                      </div>
                      <span className="badge badge-info" style={{ alignSelf: 'flex-start', fontSize: 10 }}>
                        {item.Category}
                      </span>
                      <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--accent)' }}>
                        ₹{item.Price}
                      </div>
                      <button className="btn btn-primary btn-sm" onClick={() => addToCart(item)}>
                        + Add
                      </button>
                    </div>
                  ))}
                  {filteredMenu.length === 0 && (
                    <div style={{ color: 'var(--text-muted)', gridColumn: '1/-1', padding: 20, textAlign: 'center' }}>
                      No items in this category.
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Orders table */}
            <div className="card mt-16">
              <div className="card-title">📋 Recent Orders ({orders.length})</div>
              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr><th>Order No</th><th>Booking</th><th>Customer</th><th>Total</th><th>Status</th><th>Update</th></tr>
                  </thead>
                  <tbody>
                    {orders.length === 0 ? (
                      <tr><td colSpan={6} style={{textAlign:'center',color:'var(--text-muted)',padding:20}}>No orders placed.</td></tr>
                    ) : orders.map(o => (
                      <tr key={o.Order_No}>
                        <td><strong>#O{o.Order_No}</strong></td>
                        <td>#B{o.B_id} / Rm {o.Room_no}</td>
                        <td>{o.Customer_Name}</td>
                        <td><strong>₹{Number(o.T_Amount).toLocaleString()}</strong></td>
                        <td>{statusBadge(o.Order_Status)}</td>
                        <td>
                          <select className="form-control" style={{ padding: '4px 8px', fontSize: 12 }}
                            value={o.Order_Status}
                            onChange={e => updateStatus(o.Order_No, e.target.value)}>
                            {['Pending','Preparing','Delivered','Cancelled'].map(s =>
                              <option key={s}>{s}</option>
                            )}
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* ── Cart Sidebar ── */}
          <div className="card" style={{ position: 'sticky', top: 20 }}>
            <div className="card-title">🛒 Order Cart</div>
            <div className="form-group">
              <label>Booking *</label>
              <select className="form-control" value={B_id} onChange={e => setBId(e.target.value)}>
                <option value="">Select Booking</option>
                {bookings.map(b => (
                  <option key={b.B_id} value={b.B_id}>
                    #B{b.B_id} — {b.Customer_Name} — Rm {b.Room_no}
                  </option>
                ))}
              </select>
            </div>

            <div className="divider" />

            {cart.length === 0 ? (
              <div className="empty-state" style={{ padding: '20px 0' }}>
                <div className="empty-icon">🍽️</div>
                <p style={{ fontSize: 12 }}>Add items from the menu</p>
              </div>
            ) : (
              <>
                {cart.map(item => (
                  <div key={item.Item_ID} style={{
                    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                    padding: '8px 0', borderBottom: '1px solid var(--border)', fontSize: 13
                  }}>
                    <div>
                      <div style={{ fontWeight: 600 }}>{item.Item_Name}</div>
                      <div style={{ color: 'var(--text-muted)', fontSize: 11 }}>
                        ₹{item.Price} × {item.Quantity} = ₹{(item.Price * item.Quantity).toLocaleString()}
                      </div>
                    </div>
                    <button className="btn btn-danger btn-sm"
                      onClick={() => removeFromCart(item.Item_ID)}>✕</button>
                  </div>
                ))}
                <div style={{ marginTop: 14, fontWeight: 700, fontSize: 16, color: 'var(--accent)' }}>
                  Total: ₹{cartTotal.toLocaleString()}
                </div>
              </>
            )}

            <div className="divider" />
            <button className="btn btn-primary btn-full"
              onClick={placeOrder} disabled={cart.length === 0 || !B_id}>
              🍽️ Place Order
            </button>
          </div>
        </div>
      </div>
    </>
  )
}
