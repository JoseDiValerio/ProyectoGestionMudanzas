import { useEffect, useMemo, useState } from 'react'
import { Truck, LayoutDashboard, Users, CarFront, HardHat, ClipboardList, Plus, Search, Pencil, Trash2, X, Check, RefreshCw, Menu, MapPin, CalendarDays, DollarSign, AlertCircle } from 'lucide-react'

const API = import.meta.env.VITE_API_URL || 'http://localhost:5004/api'
const sections = [
  { id: 'dashboard', label: 'Resumen', icon: LayoutDashboard },
  { id: 'mudanzas', label: 'Mudanzas', icon: ClipboardList },
  { id: 'clientes', label: 'Clientes', icon: Users },
  { id: 'vehiculos', label: 'Vehículos', icon: CarFront },
  { id: 'empleados', label: 'Empleados', icon: HardHat },
]
const empty = { clientes: [], vehiculos: [], empleados: [], mudanzas: [] }
const money = value => new Intl.NumberFormat('es-DO', { style: 'currency', currency: 'DOP', maximumFractionDigits: 2 }).format(Number(value || 0))
const date = value => value ? new Date(value).toLocaleString('es-DO', { dateStyle: 'medium', timeStyle: 'short' }) : '—'

async function request(path, options = {}) {
  const response = await fetch(`${API}${path}`, { ...options, headers: { 'Content-Type': 'application/json', ...(options.headers || {}) } })
  const raw = await response.text()
  let data = null
  try { data = raw ? JSON.parse(raw) : null } catch { data = raw }
  if (!response.ok) throw new Error(typeof data === 'string' ? data : data?.title || data?.mensaje || 'No se pudo completar la operación.')
  return data
}

export default function App() {
  const [data, setData] = useState(empty)
  const [section, setSection] = useState('dashboard')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [search, setSearch] = useState('')
  const [modal, setModal] = useState(null)
  const [form, setForm] = useState({})
  const [saving, setSaving] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)

  async function loadData() {
    setLoading(true); setError('')
    try {
      const [clientes, vehiculos, empleados, mudanzas] = await Promise.all([
        request('/Clientes'), request('/Vehiculos'), request('/Empleados'), request('/Mudanzas')
      ])
      setData({ clientes, vehiculos, empleados, mudanzas })
    } catch (e) { setError(`${e.message} Comprueba que la API esté ejecutándose en ${API}.`) }
    finally { setLoading(false) }
  }
  useEffect(() => { loadData() }, [])
  const counts = useMemo(() => ({ clientes: data.clientes.length, vehiculos: data.vehiculos.length, empleados: data.empleados.length, mudanzas: data.mudanzas.length }), [data])
  const current = sections.find(s => s.id === section)
  const filtered = (data[section] || []).filter(item => JSON.stringify(item).toLowerCase().includes(search.toLowerCase()))

  function openCreate(type) {
    setForm(type === 'mudanzas' ? { clienteId: '', vehiculoId: '', fechaServicio: '', direccionOrigen: '', direccionDestino: '', costo: 0 } : type === 'clientes' ? { nombreCompleto: '', telefono: '', correoElectronico: '', direccion: '' } : type === 'vehiculos' ? { matricula: '', marca: '', modelo: '', capacidadCarga: '', estado: 'Disponible' } : { nombreCompleto: '', telefono: '', correoElectronico: '', cargo: '', estado: 'Activo' })
    setModal({ type, mode: 'create' })
  }
  function openEdit(type, item) {
    const copy = { ...item }
    if (type === 'mudanzas') { copy.fechaServicio = item.fechaServicio?.slice(0, 16) || ''; copy.clienteId = String(item.clienteId); copy.vehiculoId = String(item.vehiculoId) }
    setForm(copy); setModal({ type, mode: 'edit', id: item.id })
  }
  async function save(event) {
    event.preventDefault(); setSaving(true); setError('')
    try {
      const type = modal.type
      const payload = { ...form }
      if (type === 'mudanzas') { payload.clienteId = Number(payload.clienteId); payload.vehiculoId = Number(payload.vehiculoId); payload.costo = Number(payload.costo); payload.fechaServicio = new Date(payload.fechaServicio).toISOString() }
      if (type === 'vehiculos') payload.capacidadCarga = Number(payload.capacidadCarga)
      const route = type[0].toUpperCase() + type.slice(1)
      await request(`/${route}${modal.mode === 'edit' ? `/${modal.id}` : ''}`, { method: modal.mode === 'edit' ? 'PUT' : 'POST', body: JSON.stringify(payload) })
      setModal(null); setNotice(modal.mode === 'edit' ? 'Registro actualizado correctamente.' : 'Registro creado correctamente.'); await loadData()
    } catch (e) { setError(e.message) } finally { setSaving(false) }
  }
  async function remove(type, item) {
    if (!confirm(`¿Deseas eliminar este registro?`)) return
    try { await request(`/${type[0].toUpperCase()+type.slice(1)}/${item.id}`, { method: 'DELETE' }); setNotice('Registro eliminado.'); await loadData() }
    catch (e) { setError(e.message) }
  }
  async function changeStatus(item, status) {
    try {
      if (status === 'Cancelada') await request(`/Mudanzas/${item.id}/cancelar`, { method: 'PUT' })
      else await request(`/Mudanzas/${item.id}/estado/${encodeURIComponent(status)}`, { method: 'PUT' })
      setNotice('Estado actualizado.'); await loadData()
    } catch (e) { setError(e.message) }
  }
  const title = section === 'dashboard' ? 'Panel general' : current?.label

  return <div className="app-shell">
    <aside className={`sidebar ${menuOpen ? 'open' : ''}`}>
      <div className="brand"><div className="brand-mark"><Truck size={23}/></div><div><strong>Mudanzas<span>Pro</span></strong><small>GESTIÓN OPERATIVA</small></div></div>
      <div className="nav-caption">MENÚ PRINCIPAL</div>
      <nav>{sections.map(item => <button key={item.id} className={`nav-link ${section===item.id?'active':''}`} onClick={()=>{setSection(item.id);setSearch('');setMenuOpen(false)}}><item.icon size={18}/><span>{item.label}</span>{item.id!=='dashboard' && <small>{counts[item.id]}</small>}</button>)}</nav>
      <div className="sidebar-bottom"><div className="status-dot"/> API REST <span>•</span> SQL Server</div>
    </aside>
    {menuOpen && <div className="scrim" onClick={()=>setMenuOpen(false)}/>}
    <main className="main-area">
      <header className="topbar"><button className="mobile-menu icon-button" onClick={()=>setMenuOpen(!menuOpen)}><Menu/></button><div className="breadcrumb">Sistema / <b>{title}</b></div><div className="top-actions"><span className="live"><i/> Sistema conectado</span><button className="icon-button" title="Actualizar datos" onClick={loadData}><RefreshCw size={17}/></button><div className="avatar">GM</div></div></header>
      <div className="page-content">
        <div className="page-heading"><div><div className="eyebrow">SISTEMA DE GESTIÓN DE MUDANZAS</div><h1>{title}</h1><p>Administra las operaciones y recursos de tu empresa.</p></div>{section!=='dashboard' && <button className="primary-button" onClick={()=>openCreate(section)}><Plus size={17}/> Nuevo {section==='mudanzas'?'servicio':section==='vehiculos'?'vehículo':section==='clientes'?'cliente':'empleado'}</button>}</div>
        {error && <div className="alert error"><AlertCircle size={18}/><span>{error}</span><button onClick={()=>setError('')}><X size={16}/></button></div>}
        {notice && <div className="alert success"><Check size={18}/><span>{notice}</span><button onClick={()=>setNotice('')}><X size={16}/></button></div>}
        {section==='dashboard' ? <>
          <div className="stats-grid">
            <Stat icon={ClipboardList} label="Total de mudanzas" value={counts.mudanzas} tone="blue" detail="Servicios registrados"/>
            <Stat icon={Users} label="Clientes" value={counts.clientes} tone="violet" detail="Clientes registrados"/>
            <Stat icon={CarFront} label="Vehículos" value={counts.vehiculos} tone="orange" detail={`${data.vehiculos.filter(v=>v.estado==='Disponible').length} disponibles`}/>
            <Stat icon={HardHat} label="Empleados" value={counts.empleados} tone="green" detail={`${data.empleados.filter(e=>e.estado==='Activo').length} activos`}/>
          </div>
          <div className="dashboard-grid"><section className="panel recent-panel"><div className="panel-heading"><div><h2>Últimas mudanzas</h2><p>Actividad reciente de servicios</p></div><button className="text-button" onClick={()=>setSection('mudanzas')}>Ver todas <span>→</span></button></div><MudanzaTable items={[...data.mudanzas].sort((a,b)=>new Date(b.fechaServicio)-new Date(a.fechaServicio)).slice(0,5)} onStatus={changeStatus}/></section>
          <section className="panel quick-panel"><div className="panel-heading"><div><h2>Accesos rápidos</h2><p>Registra información rápidamente</p></div></div><div className="quick-list"><Quick icon={Users} title="Registrar cliente" desc="Añadir un nuevo cliente" onClick={()=>openCreate('clientes')}/><Quick icon={CarFront} title="Añadir vehículo" desc="Registrar un vehículo" onClick={()=>openCreate('vehiculos')}/><Quick icon={HardHat} title="Registrar empleado" desc="Añadir personal" onClick={()=>openCreate('empleados')}/><Quick icon={Truck} title="Programar mudanza" desc="Crear un nuevo servicio" onClick={()=>openCreate('mudanzas')}/></div></section></div>
          <section className="panel status-panel"><div className="panel-heading"><div><h2>Estado de los servicios</h2><p>Distribución actual de mudanzas</p></div></div><div className="status-summary">{['Pendiente','Programada','En proceso','Completada','Cancelada'].map(s=><div key={s}><span className={`status-dot-label ${slug(s)}`}/><span>{s}</span><b>{data.mudanzas.filter(m=>m.estado===s).length}</b></div>)}</div></section>
        </> : <section className="panel data-panel"><div className="panel-heading table-tools"><div><h2>Listado de {current?.label.toLowerCase()}</h2><p>{filtered.length} registros encontrados</p></div><div className="search-box"><Search size={17}/><input placeholder="Buscar..." value={search} onChange={e=>setSearch(e.target.value)}/></div></div>
          {loading ? <div className="loading">Cargando información...</div> : section==='mudanzas' ? <MudanzaTable items={filtered} onEdit={item=>openEdit('mudanzas',item)} onDelete={item=>remove('mudanzas',item)} onStatus={changeStatus}/> : <GenericTable type={section} items={filtered} onEdit={item=>openEdit(section,item)} onDelete={item=>remove(section,item)}/>}
        </section>}
        <footer>© {new Date().getFullYear()} MudanzasPro · Sistema académico de gestión</footer>
      </div>
    </main>
    {modal && <div className="modal-backdrop" onMouseDown={e=>e.target===e.currentTarget&&setModal(null)}><form className="modal" onSubmit={save}><div className="modal-head"><div><div className="eyebrow">{modal.mode==='edit'?'ACTUALIZAR INFORMACIÓN':'NUEVO REGISTRO'}</div><h2>{modal.mode==='edit'?'Editar':'Registrar'} {modal.type==='mudanzas'?'mudanza':modal.type==='vehiculos'?'vehículo':modal.type==='clientes'?'cliente':'empleado'}</h2></div><button type="button" className="icon-button" onClick={()=>setModal(null)}><X/></button></div>
      <div className="form-grid">{modal.type==='clientes' && <><Field label="Nombre completo" value={form.nombreCompleto} onChange={v=>setForm({...form,nombreCompleto:v})} required/><Field label="Teléfono" value={form.telefono} onChange={v=>setForm({...form,telefono:v.replace(/\D/g, '').slice(0, 10)})} required/><Field label="Correo electrónico" type="email" value={form.correoElectronico} onChange={v=>setForm({...form,correoElectronico:v})} required/><Field label="Dirección" value={form.direccion} onChange={v=>setForm({...form,direccion:v})} required wide/></>}
      {modal.type==='empleados' && <><Field label="Nombre completo" value={form.nombreCompleto} onChange={v=>setForm({...form,nombreCompleto:v})} required/><Field label="Teléfono" value={form.telefono} onChange={v=>setForm({...form,telefono:v.replace(/\D/g, '').slice(0, 10)})} required/><Field label="Correo electrónico" type="email" value={form.correoElectronico} onChange={v=>setForm({...form,correoElectronico:v})} required/><Field label="Cargo" value={form.cargo} onChange={v=>setForm({...form,cargo:v})} required/><SelectField label="Estado" value={form.estado} onChange={v=>setForm({...form,estado:v})} options={['Activo','Inactivo']}/></>}
      {modal.type==='vehiculos' && <><Field label="Matrícula" value={form.matricula} onChange={v=>setForm({...form,matricula:v})} required/><Field label="Marca" value={form.marca} onChange={v=>setForm({...form,marca:v})} required/><Field label="Modelo" value={form.modelo} onChange={v=>setForm({...form,modelo:v})} required/><Field label="Capacidad de carga (kg)" type="number" min="1" value={form.capacidadCarga} onChange={v=>setForm({...form,capacidadCarga:v})} required/><SelectField label="Estado" value={form.estado} onChange={v=>setForm({...form,estado:v})} options={['Disponible','Fuera de servicio']}/></>}
      {modal.type==='mudanzas' && <><SelectField label="Cliente" value={form.clienteId} onChange={v=>setForm({...form,clienteId:v})} options={data.clientes.map(c=>({value:String(c.id),label:c.nombreCompleto}))}/><SelectField label="Vehículo" value={form.vehiculoId} onChange={v=>setForm({...form,vehiculoId:v})} options={data.vehiculos.filter(v=>v.estado==='Disponible').map(v=>({value:String(v.id),label:`${v.matricula} · ${v.marca} ${v.modelo}`}))}/><Field label="Fecha y hora del servicio" type="datetime-local" value={form.fechaServicio} onChange={v=>setForm({...form,fechaServicio:v})} required/><Field label="Costo (RD$)" type="number" min="0" step="0.01" value={form.costo} onChange={v=>setForm({...form,costo:v})} required/><Field label="Dirección de origen" value={form.direccionOrigen} onChange={v=>setForm({...form,direccionOrigen:v})} required wide/><Field label="Dirección de destino" value={form.direccionDestino} onChange={v=>setForm({...form,direccionDestino:v})} required wide/></>}</div>
      {modal.type==='mudanzas' && (data.clientes.length===0 || data.vehiculos.filter(v=>v.estado==='Disponible').length===0) && <div className="form-hint">Necesitas al menos un cliente y un vehículo disponible para registrar una mudanza.</div>}
      <div className="modal-actions"><button type="button" className="secondary-button" onClick={()=>setModal(null)}>Cancelar</button><button className="primary-button" disabled={saving}>{saving?'Guardando...':<><Check size={17}/> Guardar registro</>}</button></div>
    </form></div>}
  </div>
}
function Stat({icon:Icon,label,value,tone,detail}) { return <div className="stat-card"><div className={`stat-icon ${tone}`}><Icon size={20}/></div><div className="stat-label">{label}</div><div className="stat-value">{value}</div><div className="stat-detail">{detail}</div></div> }
function Quick({icon:Icon,title,desc,onClick}) { return <button className="quick-item" onClick={onClick}><span className="quick-icon"><Icon size={19}/></span><span><b>{title}</b><small>{desc}</small></span><span className="quick-arrow">→</span></button> }
function Field({label,value,onChange,type='text',required=false,min,step,wide=false}) { return <label className={`field ${wide?'wide':''}`}><span>{label}</span><input type={type} value={value??''} min={min} step={step} required={required} onChange={e=>onChange(e.target.value)}/></label> }
function SelectField({label,value,onChange,options=[]}) { return <label className="field"><span>{label}</span><select value={value??''} required onChange={e=>onChange(e.target.value)}><option value="">Seleccionar...</option>{options.map(o=>typeof o==='string'?<option key={o} value={o}>{o}</option>:<option key={o.value} value={o.value}>{o.label}</option>)}</select></label> }
function GenericTable({type,items,onEdit,onDelete}) {
 const columns = type==='clientes' ? [['nombreCompleto','Nombre'],['telefono','Teléfono'],['correoElectronico','Correo'],['direccion','Dirección']] : type==='vehiculos' ? [['matricula','Matrícula'],['marca','Marca'],['modelo','Modelo'],['capacidadCarga','Capacidad (kg)'],['estado','Estado']] : [['nombreCompleto','Nombre'],['telefono','Teléfono'],['correoElectronico','Correo'],['cargo','Cargo'],['estado','Estado']]
 return <div className="table-wrap"><table><thead><tr>{columns.map(c=><th key={c[0]}>{c[1]}</th>)}<th>Acciones</th></tr></thead><tbody>{items.map(item=><tr key={item.id}>{columns.map(c=><td key={c[0]}>{c[0]==='estado'?<Status value={item[c[0]]}/>:item[c[0]]}</td>)}<td><div className="row-actions"><button className="action edit" title="Editar" onClick={()=>onEdit(item)}><Pencil size={16}/></button><button className="action delete" title="Eliminar" onClick={()=>onDelete(item)}><Trash2 size={16}/></button></div></td></tr>)}</tbody></table>{items.length===0&&<Empty/>}</div>
}
function MudanzaTable({items,onEdit,onDelete,onStatus}) { return <div className="table-wrap"><table><thead><tr><th>Servicio</th><th>Cliente</th><th>Vehículo</th><th>Fecha</th><th>Costo</th><th>Estado</th><th>Acciones</th></tr></thead><tbody>{items.map(m=><tr key={m.id}><td><b className="service-id">#{m.id}</b><small className="cell-sub"><MapPin size={12}/> {m.direccionOrigen} → {m.direccionDestino}</small></td><td>{m.cliente?.nombreCompleto || `Cliente ${m.clienteId}`}</td><td>{m.vehiculo?.matricula || `Vehículo ${m.vehiculoId}`}</td><td>{date(m.fechaServicio)}</td><td>{money(m.costo)}</td><td><Status value={m.estado}/></td><td><div className="row-actions">{onEdit&&<button className="action edit" title="Editar" onClick={()=>onEdit(m)}><Pencil size={16}/></button>}{onStatus&&m.estado!=='Completada'&&m.estado!=='Cancelada'&&<select className="status-select" aria-label="Cambiar estado" value="" onChange={e=>e.target.value&&onStatus(m,e.target.value)}><option value="">Estado</option>{['Pendiente','Programada','En proceso','Completada','Cancelada'].filter(s=>s!==m.estado).map(s=><option key={s}>{s}</option>)}</select>}{onDelete&&<button className="action delete" title="Eliminar" onClick={()=>onDelete(m)}><Trash2 size={16}/></button>}</div></td></tr>)}</tbody></table>{items.length===0&&<Empty/>}</div> }
function Status({value}) { return <span className={`status-badge ${slug(value)}`}>{value}</span> }
function Empty() { return <div className="empty"><div><ClipboardList size={23}/></div><b>No hay registros para mostrar</b><span>Cuando agregues información aparecerá aquí.</span></div> }
function slug(value='') { return value.toLowerCase().replaceAll(' ','-') }
