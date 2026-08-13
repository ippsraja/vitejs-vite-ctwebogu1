import React, { useState, useEffect } from 'react';

const SUPABASE_URL = 'https://ctjtgfkbontmpeelxgmq.supabase.co';
const SUPABASE_KEY = 'sb_publishable_4nJ34tcuwpCIUKa81--sHg_h19pWsW1';

export default function App() {
  const [menu, setMenu] = useState<any[]>([]);
  const [cart, setCart] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [adminSearch, setAdminSearch] = useState('');
  const [selectedCat, setSelectedCat] = useState('All');
  
  const [showAdmin, setShowAdmin] = useState(false);
  const [newItem, setNewItem] = useState({ name: '', price: '', category: 'Tiffin' });
  const [editingId, setEditingId] = useState<number | null>(null);
  const [billNo, setBillNo] = useState(1001);
  const [currentDateTime, setCurrentDateTime] = useState('');
  const [imgError, setImgError] = useState(false);

  // 🔴 100% Working Direct Image URL (தலப்பாக்கட்டு மாப்பிள்ளை Logo)
  const logoDriveLink = 'https://iili.io/CPg6thx.jpg';

  const hotelInfo = {
    name: 'ஹோட்டல் தலப்பாக்கட்டு மாப்பிள்ளை',
    address: 'இந்தியன் ஓவர்சீஸ் வங்கி அருகில், மெயின் ரோடு, விக்கிரமசிங்கபுரம்... 627425.',
    phone: 'Mobile : 73392 87631',
    logo: logoDriveLink
  };

  useEffect(() => {
    fetchMenu();
    updateDateTime();
  }, []);

  const updateDateTime = () => {
    const now = new Date();
    setCurrentDateTime(now.toLocaleDateString('ta-IN') + ' ' + now.toLocaleTimeString('ta-IN', { hour: '2-digit', minute: '2-digit' }));
  };

  const fetchMenu = () => {
    fetch(`${SUPABASE_URL}/rest/v1/menu_items?select=*`, {
      headers: { 'apikey': SUPABASE_KEY, 'Authorization': `Bearer ${SUPABASE_KEY}` }
    })
    .then(res => res.json())
    .then(data => { if (Array.isArray(data)) setMenu(data); });
  };

  const categories = ['All', ...Array.from(new Set(menu.map(i => i.category).filter(Boolean)))];

  const filteredMenu = menu.filter(item => {
    const matchesCat = selectedCat === 'All' || item.category === selectedCat;
    const matchesSearch = item.name.toLowerCase().includes(search.toLowerCase());
    return matchesCat && matchesSearch;
  });

  const filteredAdminMenu = menu.filter(item => 
    item.name.toLowerCase().includes(adminSearch.toLowerCase()) ||
    (item.category && item.category.toLowerCase().includes(adminSearch.toLowerCase()))
  );

  const addToCart = (item: any) => {
    const existing = cart.find(c => c.id === item.id);
    if (existing) {
      setCart(cart.map(c => c.id === item.id ? { ...c, qty: c.qty + 1 } : c));
    } else {
      setCart([...cart, { ...item, qty: 1 }]);
    }
  };

  const updateQty = (id: number, qty: number) => {
    if (qty <= 0) {
      setCart(cart.filter(c => c.id !== id));
    } else {
      setCart(cart.map(c => c.id === id ? { ...c, qty: qty } : c));
    }
  };

  const total = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);

  const handleSaveItem = async () => {
    if (!newItem.name || !newItem.price) return alert('பெயர் மற்றும் விலையை உள்ளிடவும்!');
    
    const method = editingId ? 'PATCH' : 'POST';
    const url = editingId 
      ? `${SUPABASE_URL}/rest/v1/menu_items?id=eq.${editingId}`
      : `${SUPABASE_URL}/rest/v1/menu_items`;

    await fetch(url, {
      method: method,
      headers: {
        'apikey': SUPABASE_KEY,
        'Authorization': `Bearer ${SUPABASE_KEY}`,
        'Content-Type': 'application/json',
        'Prefer': 'return=minimal'
      },
      body: JSON.stringify({ name: newItem.name, price: Number(newItem.price), category: newItem.category })
    });

    setNewItem({ name: '', price: '', category: 'Tiffin' });
    setEditingId(null);
    fetchMenu();
  };

  const handleDeleteItem = async (id: number) => {
    if (!confirm('இந்த உணவை நீக்க வேண்டுமா?')) return;
    await fetch(`${SUPABASE_URL}/rest/v1/menu_items?id=eq.${id}`, {
      method: 'DELETE',
      headers: { 'apikey': SUPABASE_KEY, 'Authorization': `Bearer ${SUPABASE_KEY}` }
    });
    fetchMenu();
  };

  const startEdit = (item: any) => {
    setEditingId(item.id);
    setNewItem({ name: item.name, price: item.price, category: item.category || 'Tiffin' });
  };

  const handlePrint = async () => {
    if (cart.length === 0) return alert('பில் காலியாக உள்ளது!');
    updateDateTime();

    await fetch(`${SUPABASE_URL}/rest/v1/orders`, {
      method: 'POST',
      headers: {
        'apikey': SUPABASE_KEY,
        'Authorization': `Bearer ${SUPABASE_KEY}`,
        'Content-Type': 'application/json',
        'Prefer': 'return=minimal'
      },
      body: JSON.stringify({ bill_no: billNo, items: cart, total_amount: total })
    });

    window.print();
    setBillNo(prev => prev + 1);
    setCart([]);
  };

  return (
    <div style={{ padding: '10px', fontFamily: 'sans-serif', backgroundColor: '#f4f4f9', minHeight: '100vh' }}>
      
      {/* 100% SINGLE PAGE STRICT A5 PRINT CSS */}
      <style>{`
        .print-qty { display: none; }
        @media print {
          @page { size: A5 portrait; margin: 0mm; }
          html, body { 
            width: 100% !important; 
            height: 100% !important; 
            max-height: 200mm !important;
            margin: 0 !important; 
            padding: 0 !important; 
            overflow: hidden !important;
            background: white; 
          }
          body * { visibility: hidden; }
          .printable-bill, .printable-bill * { visibility: visible; }
          .printable-bill { 
            position: absolute; 
            left: 0; 
            top: 0; 
            width: 100% !important; 
            box-sizing: border-box;
            box-shadow: none !important; 
            border: none !important;
            padding: 8mm 12mm !important;
            margin: 0 !important;
            max-height: 200mm !important;
            overflow: hidden !important;
          }
          .no-print { display: none !important; }
          .print-qty { display: table-cell !important; }
        }
      `}</style>

      <div className="no-print">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
          <h3 style={{ margin: 0, color: '#007bff' }}>💻 sri Lakshmi Software solutions</h3>
          <button 
            onClick={() => setShowAdmin(!showAdmin)}
            style={{ padding: '8px 12px', backgroundColor: '#6c757d', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontSize: '12px' }}
          >
            {showAdmin ? '✖ Close Admin' : '⚙️ Menu Manage'}
          </button>
        </div>

        {showAdmin && (
          <div style={{ background: '#e9ecef', padding: '12px', borderRadius: '8px', marginBottom: '15px' }}>
            <h4 style={{ marginTop: 0 }}>{editingId ? '✏️ உணவை திருத்த' : '➕ புது உணவு சேர்க்க'}</h4>
            
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '10px' }}>
              <input 
                type="text" placeholder="உணவு பெயர்" value={newItem.name} 
                onChange={e => setNewItem({...newItem, name: e.target.value})}
                style={{ padding: '8px', flex: '1' }}
              />
              <input 
                type="number" placeholder="விலை ₹" value={newItem.price} 
                onChange={e => setNewItem({...newItem, price: e.target.value})}
                style={{ padding: '8px', width: '80px' }}
              />
              <input 
                type="text" placeholder="Category (eg: Meals)" value={newItem.category} 
                onChange={e => setNewItem({...newItem, category: e.target.value})}
                style={{ padding: '8px', flex: '1' }}
              />
              <button onClick={handleSaveItem} style={{ padding: '8px 15px', backgroundColor: '#28a745', color: 'white', border: 'none', borderRadius: '4px' }}>
                {editingId ? 'Update' : 'Save'}
              </button>
            </div>

            <input 
              type="text" 
              placeholder="🔍 Manage செய்ய உணவை தேடவும்..." 
              value={adminSearch}
              onChange={e => setAdminSearch(e.target.value)}
              style={{ width: '100%', padding: '8px', boxSizing: 'border-box', marginBottom: '8px', border: '1px solid #aaa', borderRadius: '4px' }}
            />

            <div style={{ maxHeight: '150px', overflowY: 'auto', background: 'white', padding: '5px', borderRadius: '5px' }}>
              {filteredAdminMenu.map(item => (
                <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '5px', borderBottom: '1px solid #eee', fontSize: '13px' }}>
                  <span>{item.name} - ₹{item.price} ({item.category})</span>
                  <div>
                    <button onClick={() => startEdit(item)} style={{ marginRight: '5px', fontSize: '12px' }}>✏️ Edit</button>
                    <button onClick={() => handleDeleteItem(item.id)} style={{ color: 'red', fontSize: '12px' }}>🗑️ Del</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <input 
          type="text" 
          placeholder="🔍 உணவைத் தேடவும்..." 
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ width: '100%', padding: '12px', fontSize: '16px', borderRadius: '8px', border: '1px solid #ccc', boxSizing: 'border-box', marginBottom: '10px' }}
        />

        <div style={{ display: 'flex', gap: '5px', overflowX: 'auto', paddingBottom: '10px' }}>
          {categories.map((cat: any) => (
            <button 
              key={cat}
              onClick={() => setSelectedCat(cat)}
              style={{ 
                padding: '8px 14px', borderRadius: '20px', border: 'none', 
                backgroundColor: selectedCat === cat ? '#007bff' : '#e0e0e0', 
                color: selectedCat === cat ? 'white' : 'black', whiteSpace: 'nowrap'
              }}
            >
              {cat}
            </button>
          ))}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))', gap: '8px', maxHeight: '180px', overflowY: 'auto', background: 'white', padding: '8px', borderRadius: '8px', border: '1px solid #ddd' }}>
          {filteredMenu.map(item => (
            <div 
              key={item.id} 
              onClick={() => addToCart(item)}
              style={{ background: '#f8f9fa', border: '1px solid #ddd', padding: '8px', borderRadius: '6px', textAlign: 'center', cursor: 'pointer' }}
            >
              <strong style={{ display: 'block', fontSize: '13px' }}>{item.name}</strong>
              <span style={{ color: '#28a745', fontSize: '13px' }}>₹{item.price}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Printable Bill Area */}
      <div className="printable-bill" style={{ background: 'white', padding: '15px', borderRadius: '8px', marginTop: '15px', boxShadow: '0 2px 5px rgba(0,0,0,0.1)', maxWidth: '450px', margin: '15px auto 0 auto' }}>
        
        <div style={{ textAlign: 'center', marginBottom: '10px' }}>
          {!imgError ? (
            <img 
              src={hotelInfo.logo} 
              alt="Logo" 
              style={{ width: '120px', height: 'auto', maxHeight: '60px', objectFit: 'contain', marginBottom: '4px' }} 
              onError={() => setImgError(true)}
            />
          ) : (
            <div style={{ width: '60px', height: '60px', borderRadius: '50%', backgroundColor: '#b71c1c', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 4px auto', fontSize: '28px' }}>
              👨‍🍳
            </div>
          )}
          <h2 style={{ margin: '2px 0', fontSize: '18px', fontWeight: 'bold' }}>{hotelInfo.name}</h2>
          <p style={{ margin: '2px 0', fontSize: '12px', color: '#444' }}>{hotelInfo.address}</p>
          <p style={{ margin: '2px 0', fontSize: '12px', color: '#111', fontWeight: 'bold' }}>{hotelInfo.phone}</p>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', borderTop: '1px dashed #777', borderBottom: '1px dashed #777', padding: '5px 0', margin: '10px 0' }}>
          <span><strong>Bill No:</strong> #{billNo}</span>
          <span><strong>Date:</strong> {currentDateTime || 'LIVE'}</span>
        </div>

        {/* Table Structure for Perfect Printing */}
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px', margin: '10px 0' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid #777' }}>
              <th style={{ padding: '6px 0', textAlign: 'left' }}>பொருள் (Item)</th>
              <th style={{ padding: '6px 0', textAlign: 'center', width: '80px' }}>எண்ணிக்கை</th>
              <th style={{ padding: '6px 0', textAlign: 'right', width: '80px' }}>தொகை (₹)</th>
            </tr>
          </thead>
          <tbody>
            {cart.map(item => (
              <tr key={item.id} style={{ borderBottom: '1px solid #eee' }}>
                <td style={{ padding: '6px 0', fontWeight: '500' }}>{item.name}</td>
                
                <td className="no-print" style={{ padding: '6px 0', textAlign: 'center' }}>
                  <button onClick={() => updateQty(item.id, item.qty - 1)} style={{ padding: '1px 6px' }}>-</button>
                  <input 
                    type="number" 
                    value={item.qty} 
                    onChange={(e) => updateQty(item.id, parseInt(e.target.value) || 0)}
                    style={{ width: '30px', textAlign: 'center', margin: '0 2px', fontSize: '12px' }}
                  />
                  <button onClick={() => updateQty(item.id, item.qty + 1)} style={{ padding: '1px 6px' }}>+</button>
                </td>

                <td className="print-qty" style={{ padding: '6px 0', textAlign: 'center', fontWeight: 'bold' }}>
                  x{item.qty}
                </td>

                <td style={{ padding: '6px 0', textAlign: 'right', fontWeight: 'bold' }}>
                  ₹{item.price * item.qty}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <hr style={{ border: 'none', borderTop: '1px dashed #777', margin: '10px 0' }} />
        <h3 style={{ textAlign: 'right', margin: '6px 0', fontSize: '17px' }}>மொத்தம் (Total): ₹{total}</h3>
        <hr style={{ border: 'none', borderTop: '1px dashed #777', margin: '10px 0' }} />

        <div style={{ textAlign: 'center', marginTop: '12px', fontSize: '11px' }}>
          <p style={{ margin: '2px 0', fontWeight: 'bold' }}>*** நன்றி! மீண்டும் வருக! ***</p>
          <p style={{ margin: '2px 0', color: '#555' }}>மொத்த ஆர்டர்கள் வரவேற்கப்படுகின்றன</p>
        </div>

        <button 
          className="no-print"
          onClick={handlePrint}
          style={{ width: '100%', padding: '12px', backgroundColor: '#28a745', color: 'white', border: 'none', borderRadius: '6px', fontSize: '16px', fontWeight: 'bold', cursor: 'pointer', marginTop: '12px' }}
        >
          🖨️ பிரிண்ட் & சேவ் பில்
        </button>
      </div>

    </div>
  );
}
