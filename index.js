import { useState, useEffect } from 'react'
import Head from 'next/head'

const ESTADO_CONFIG = {
  pendiente: { label: '⏳ Pendiente', color: '#f59e0b', bg: '#f59e0b18' },
  ganada:    { label: '✅ Ganada',    color: '#22c55e', bg: '#22c55e18' },
  perdida:   { label: '❌ Perdida',   color: '#ef4444', bg: '#ef444418' },
  nula:      { label: '⚪ Nula',      color: '#64748b', bg: '#64748b18' },
}

function calcStats(apuestas) {
  const resueltas = apuestas.filter(a => a.estado === 'ganada' || a.estado === 'perdida')
  const ganadas = apuestas.filter(a => a.estado === 'ganada')
  const perdidas = apuestas.filter(a => a.estado === 'perdida')
  const pendientes = apuestas.filter(a => a.estado === 'pendiente')
  const stakeTotal = resueltas.reduce((s, a) => s + parseFloat(a.unidades || 0), 0)
  const retorno = ganadas.reduce((s, a) => s + parseFloat(a.unidades || 0) * parseFloat(a.cuota || 0), 0)
  const beneficio = retorno - stakeTotal
  const roi = stakeTotal > 0 ? ((beneficio / stakeTotal) * 100).toFixed(1) : '0.0'
  const racha = calcRacha(apuestas)
  return { ganadas: ganadas.length, perdidas: perdidas.length, pendientes: pendientes.length, beneficio, roi, racha }
}

function calcRacha(apuestas) {
  const resueltas = [...apuestas].filter(a => a.estado === 'ganada' || a.estado === 'perdida')
  if (!resueltas.length) return 0
  let racha = 0
  const ultimo = resueltas[0].estado
  for (const a of resueltas) {
    if (a.estado === ultimo) racha++
    else break
  }
  return ultimo === 'ganada' ? racha : -racha
}

function formatFecha(str) {
  if (!str) return ''
  const d = new Date(str)
  return d.toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' })
}

export default function Home() {
  const [apuestas, setApuestas] = useState([])
  const [loading, setLoading] = useState(true)
  const [filtro, setFiltro] = useState('todas')
  const [adminMode, setAdminMode] = useState(false)
  const [adminInput, setAdminInput] = useState('')
  const [adminError, setAdminError] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [guardando, setGuardando] = useState(false)
  const [form, setForm] = useState({
    partido: '', apuesta: '', cuota: '', unidades: '',
    deporte: '', casa: '', fecha: new Date().toISOString().split('T')[0], nota: ''
  })

  useEffect(() => { cargarApuestas() }, [])

  async function cargarApuestas() {
    setLoading(true)
    try {
      const res = await fetch('/api/apuestas')
      const data = await res.json()
      setApuestas(Array.isArray(data) ? data : [])
    } catch { setApuestas([]) }
    setLoading(false)
  }

  async function loginAdmin() {
    const res = await fetch('/api/apuestas', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password: adminInput, partido: '__test__', apuesta: '__test__', cuota: 1, unidades: 0, fecha: '2000-01-01' })
    })
    if (res.status === 401) { setAdminError('Contraseña incorrecta'); return }
    // si no da 401 la contraseña es correcta (aunque falle por otro motivo no importa)
    setAdminMode(true); setAdminError(''); setAdminInput('')
  }

  async function agregarApuesta() {
    if (!form.partido || !form.apuesta || !form.cuota || !form.unidades) return
    setGuardando(true)
    const res = await fetch('/api/apuestas', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...form, password: adminInput || '__cached__' })
    })
    if (res.ok) {
      await cargarApuestas()
      setForm({ partido: '', apuesta: '', cuota: '', unidades: '', deporte: '', casa: '', fecha: new Date().toISOString().split('T')[0], nota: '' })
      setShowForm(false)
    }
    setGuardando(false)
  }

  async function cambiarEstado(id, estado) {
    const stored = sessionStorage.getItem('adminpw')
    await fetch(`/api/apuestas/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password: stored, estado })
    })
    await cargarApuestas()
  }

  function handleAdminLogin() {
    sessionStorage.setItem('adminpw', adminInput)
    loginAdmin()
  }

  const stats = calcStats(apuestas)
  const filtradas = filtro === 'todas' ? apuestas : apuestas.filter(a => a.estado === filtro)

  return (
    <>
      <Head>
        <title>Apuestas Malafolla — Registro Público</title>
        <meta name="description" content="Registro público e inmutable de todas las apuestas de Malafolla. Transparencia total." />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link href="https://fonts.googleapis.com/css2?family=Bebas+Neue&family=IBM+Plex+Mono:wght@400;600&display=swap" rel="stylesheet" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>

      <style>{`
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: #080b10; color: #c9d4e0; font-family: 'IBM Plex Mono', monospace; }
        input, select, button { font-family: 'IBM Plex Mono', monospace; }
        ::-webkit-scrollbar { width: 6px; } ::-webkit-scrollbar-track { background: #0d1117; }
        ::-webkit-scrollbar-thumb { background: #1e293b; border-radius: 3px; }
        .stat-card { background: #0d1421; border: 1px solid #1a2540; border-radius: 10px; padding: 18px 20px; transition: border-color 0.2s; }
        .stat-card:hover { border-color: #2a3a5c; }
        .bet-row { background: #0a0e18; border: 1px solid #111827; border-radius: 8px; padding: 14px 18px; transition: all 0.15s; }
        .bet-row:hover { background: #0d1421; border-color: #1e293b; }
        .input-field { background: #0d1421; border: 1px solid #1e293b; border-radius: 8px; padding: 10px 14px; color: #c9d4e0; font-size: 13px; outline: none; width: 100%; transition: border-color 0.2s; }
        .input-field:focus { border-color: #ff3e3e; }
        .filter-btn { background: transparent; border: 1px solid transparent; border-radius: 6px; padding: 6px 14px; font-size: 11px; letter-spacing: 0.1em; cursor: pointer; transition: all 0.15s; text-transform: uppercase; }
        .filter-btn.active { background: #0d1421; border-color: #1e293b; color: #f1f5f9; }
        .filter-btn:not(.active) { color: #475569; }
        .filter-btn:not(.active):hover { color: #94a3b8; }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(-8px); } to { opacity: 1; transform: translateY(0); } }
        .fade-in { animation: fadeIn 0.25s ease; }
        @keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.5; } }
        .pulse { animation: pulse 1.5s infinite; }
      `}</style>

      {/* HEADER */}
      <header style={{ borderBottom: '1px solid #111827', padding: '0 32px', background: '#080b10', position: 'sticky', top: 0, zIndex: 100 }}>
        <div style={{ maxWidth: 1100, margin: '0 auto', height: 64, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div style={{ width: 38, height: 38, background: 'linear-gradient(135deg, #ff3e3e, #c0392b)', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18 }}>🔥</div>
            <div>
              <div style={{ fontFamily: 'Bebas Neue, sans-serif', fontSize: 22, letterSpacing: '0.12em', color: '#fff', lineHeight: 1 }}>APUESTAS MALAFOLLA</div>
              <div style={{ fontSize: 10, color: '#475569', letterSpacing: '0.15em' }}>REGISTRO PÚBLICO · TRANSPARENCIA TOTAL</div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            {!adminMode ? (
              <>
                <input type="password" placeholder="contraseña admin" value={adminInput}
                  onChange={e => setAdminInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleAdminLogin()}
                  style={{ ...{}, background: '#0d1421', border: '1px solid #1e293b', borderRadius: 7, padding: '7px 12px', color: '#94a3b8', fontSize: 12, outline: 'none', width: 160 }} />
                <button onClick={handleAdminLogin} style={{ background: '#0d1421', border: '1px solid #1e293b', borderRadius: 7, padding: '7px 14px', color: '#94a3b8', fontSize: 12, cursor: 'pointer' }}>🔐 Entrar</button>
                {adminError && <span style={{ fontSize: 11, color: '#ef4444' }}>{adminError}</span>}
              </>
            ) : (
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <span style={{ fontSize: 11, color: '#22c55e', letterSpacing: '0.1em' }}>✅ ADMIN</span>
                <button onClick={() => { setShowForm(!showForm) }} style={{ background: showForm ? '#1a0a0a' : 'linear-gradient(135deg, #ff3e3e, #c0392b)', border: 'none', borderRadius: 8, padding: '8px 18px', color: '#fff', fontSize: 12, fontWeight: 700, cursor: 'pointer', letterSpacing: '0.08em' }}>
                  {showForm ? '✕ Cancelar' : '+ Nueva apuesta'}
                </button>
                <button onClick={() => { setAdminMode(false); sessionStorage.removeItem('adminpw') }} style={{ background: 'transparent', border: '1px solid #1e293b', borderRadius: 7, padding: '7px 12px', color: '#475569', fontSize: 11, cursor: 'pointer' }}>Salir</button>
              </div>
            )}
          </div>
        </div>
      </header>

      <main style={{ maxWidth: 1100, margin: '0 auto', padding: '32px 32px 60px' }}>

        {/* STATS */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 12, marginBottom: 32 }}>
          {[
            { label: 'Total', value: apuestas.length, color: '#94a3b8' },
            { label: 'Ganadas', value: stats.ganadas, color: '#22c55e' },
            { label: 'Perdidas', value: stats.perdidas, color: '#ef4444' },
            { label: 'Pendientes', value: stats.pendientes, color: '#f59e0b' },
            { label: 'Beneficio', value: `${stats.beneficio >= 0 ? '+' : ''}${stats.beneficio.toFixed(2)}u`, color: stats.beneficio >= 0 ? '#22c55e' : '#ef4444' },
            { label: 'ROI', value: `${stats.roi}%`, color: parseFloat(stats.roi) >= 0 ? '#22c55e' : '#ef4444' },
          ].map(s => (
            <div key={s.label} className="stat-card" style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 26, fontWeight: 700, color: s.color, fontFamily: 'Bebas Neue, sans-serif', letterSpacing: '0.05em' }}>{s.value}</div>
              <div style={{ fontSize: 10, color: '#475569', letterSpacing: '0.12em', textTransform: 'uppercase', marginTop: 2 }}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* RACHA */}
        {stats.racha !== 0 && (
          <div style={{ marginBottom: 24, padding: '10px 18px', background: stats.racha > 0 ? '#0d2a1a' : '#2a0d0d', border: `1px solid ${stats.racha > 0 ? '#166534' : '#7f1d1d'}`, borderRadius: 8, fontSize: 13, color: stats.racha > 0 ? '#22c55e' : '#ef4444', display: 'inline-block' }}>
            {stats.racha > 0 ? `🔥 Racha de ${stats.racha} ganadas seguidas` : `❄️ Racha de ${Math.abs(stats.racha)} perdidas seguidas`}
          </div>
        )}

        {/* FORM */}
        {showForm && adminMode && (
          <div className="fade-in" style={{ background: '#0d1421', border: '1px solid #ff3e3e33', borderRadius: 12, padding: 24, marginBottom: 28, boxShadow: '0 0 40px #ff3e3e0a' }}>
            <div style={{ fontSize: 11, letterSpacing: '0.2em', color: '#ff3e3e', textTransform: 'uppercase', marginBottom: 18, fontWeight: 600 }}>▸ Registrar nueva apuesta</div>
            <div style={{ display: 'grid', gridTemplateColumns: '2fr 2fr 1fr 1fr', gap: 10, marginBottom: 10 }}>
              <input className="input-field" placeholder="Partido / Evento *" value={form.partido} onChange={e => setForm({ ...form, partido: e.target.value })} />
              <input className="input-field" placeholder="Tipo de apuesta *" value={form.apuesta} onChange={e => setForm({ ...form, apuesta: e.target.value })} />
              <input className="input-field" type="number" placeholder="Cuota *" value={form.cuota} onChange={e => setForm({ ...form, cuota: e.target.value })} />
              <input className="input-field" type="number" placeholder="Unidades *" value={form.unidades} onChange={e => setForm({ ...form, unidades: e.target.value })} />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 2fr', gap: 10, marginBottom: 16 }}>
              <input className="input-field" placeholder="Deporte" value={form.deporte} onChange={e => setForm({ ...form, deporte: e.target.value })} />
              <input className="input-field" placeholder="Casa de apuestas" value={form.casa} onChange={e => setForm({ ...form, casa: e.target.value })} />
              <input className="input-field" type="date" value={form.fecha} onChange={e => setForm({ ...form, fecha: e.target.value })} />
              <input className="input-field" placeholder="Análisis / nota (opcional)" value={form.nota} onChange={e => setForm({ ...form, nota: e.target.value })} />
            </div>
            <button onClick={agregarApuesta} disabled={guardando} style={{ background: guardando ? '#1e293b' : 'linear-gradient(135deg, #ff3e3e, #c0392b)', border: 'none', borderRadius: 8, padding: '10px 28px', color: '#fff', fontSize: 13, fontWeight: 700, cursor: guardando ? 'not-allowed' : 'pointer', letterSpacing: '0.1em' }}>
              {guardando ? <span className="pulse">GUARDANDO...</span> : 'REGISTRAR →'}
            </button>
          </div>
        )}

        {/* FILTERS */}
        <div style={{ display: 'flex', gap: 4, marginBottom: 16, alignItems: 'center' }}>
          <span style={{ fontSize: 11, color: '#334155', marginRight: 8, letterSpacing: '0.1em' }}>FILTRAR:</span>
          {[['todas', 'Todas'], ['pendiente', 'Pendientes'], ['ganada', 'Ganadas'], ['perdida', 'Perdidas'], ['nula', 'Nulas']].map(([val, label]) => (
            <button key={val} className={`filter-btn ${filtro === val ? 'active' : ''}`} onClick={() => setFiltro(val)}>{label}</button>
          ))}
        </div>

        {/* BET LIST */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: 80, color: '#334155', fontSize: 13, letterSpacing: '0.1em' }} className="pulse">CARGANDO REGISTRO...</div>
        ) : filtradas.length === 0 ? (
          <div style={{ textAlign: 'center', padding: 80, color: '#1e293b' }}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>📋</div>
            <div style={{ fontSize: 13, letterSpacing: '0.15em', color: '#334155' }}>SIN APUESTAS REGISTRADAS</div>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '100px 1fr 1fr 72px 72px 130px', gap: 8, padding: '6px 18px', fontSize: 10, color: '#334155', letterSpacing: '0.12em', textTransform: 'uppercase' }}>
              <span>Fecha</span><span>Evento</span><span>Apuesta</span>
              <span style={{ textAlign: 'right' }}>Cuota</span>
              <span style={{ textAlign: 'right' }}>Unid.</span>
              <span style={{ textAlign: 'center' }}>Estado</span>
            </div>
            {filtradas.map(a => {
              const cfg = ESTADO_CONFIG[a.estado] || ESTADO_CONFIG.pendiente
              return (
                <div key={a.id} className="bet-row" style={{ display: 'grid', gridTemplateColumns: '100px 1fr 1fr 72px 72px 130px', gap: 8, alignItems: 'center', borderLeft: `3px solid ${cfg.color}` }}>
                  <span style={{ fontSize: 11, color: '#475569' }}>{formatFecha(a.fecha || a.created_at)}</span>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 600, color: '#e2e8f0' }}>{a.partido}</div>
                    {(a.deporte || a.casa) && <div style={{ fontSize: 11, color: '#334155', marginTop: 2 }}>{[a.deporte, a.casa].filter(Boolean).join(' · ')}</div>}
                    {a.nota && <div style={{ fontSize: 11, color: '#475569', marginTop: 2, fontStyle: 'italic' }}>"{a.nota}"</div>}
                  </div>
                  <span style={{ fontSize: 13, color: '#94a3b8' }}>{a.apuesta}</span>
                  <span style={{ fontSize: 15, fontWeight: 700, color: '#f59e0b', textAlign: 'right' }}>{parseFloat(a.cuota).toFixed(2)}</span>
                  <span style={{ fontSize: 13, color: '#64748b', textAlign: 'right' }}>{parseFloat(a.unidades).toFixed(1)}u</span>
                  <div style={{ textAlign: 'center' }}>
                    {adminMode ? (
                      <select value={a.estado} onChange={e => cambiarEstado(a.id, e.target.value)}
                        style={{ background: cfg.bg, border: `1px solid ${cfg.color}44`, borderRadius: 6, padding: '4px 8px', color: cfg.color, fontSize: 11, cursor: 'pointer', fontFamily: 'inherit', outline: 'none' }}>
                        <option value="pendiente">⏳ Pendiente</option>
                        <option value="ganada">✅ Ganada</option>
                        <option value="perdida">❌ Perdida</option>
                        <option value="nula">⚪ Nula</option>
                      </select>
                    ) : (
                      <span style={{ fontSize: 11, fontWeight: 700, color: cfg.color, background: cfg.bg, padding: '3px 10px', borderRadius: 20, border: `1px solid ${cfg.color}33`, whiteSpace: 'nowrap' }}>
                        {cfg.label}
                      </span>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </main>

      <footer style={{ borderTop: '1px solid #111827', padding: '18px 32px', textAlign: 'center' }}>
        <span style={{ fontSize: 11, color: '#1e293b', letterSpacing: '0.1em' }}>
          APUESTAS MALAFOLLA · REGISTRO PÚBLICO INMUTABLE · {apuestas.length} APUESTAS
        </span>
      </footer>
    </>
  )
}
