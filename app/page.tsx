"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "../lib/supabase";
import {
  LayoutDashboard, ShoppingCart, Package, Truck, ChartNoAxesCombined,
  Users, FileText, Plus, Trash2, Menu, X, Download, Pencil, Save, LogOut, CalendarDays
} from "lucide-react";

type Product = { id: number; name: string; reference: string; cost: number; price: number; stock: number };
type Sale = { id: number; productId: number; product: string; quantity: number; total: number; profit: number; customer: string; payment: string; date: string };
type Purchase = { id: number; productId: number; product: string; quantity: number; total: number; unitCost: number; date: string };

const money = (value: number) => Number(value || 0).toLocaleString("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 });
const dateLabel = (value: string) => value ? new Date(value).toLocaleDateString("es-CO", { timeZone: "America/Bogota" }) : "";
const monthKey = (value: string) => value ? new Intl.DateTimeFormat("en-CA", { year: "numeric", month: "2-digit", timeZone: "America/Bogota" }).format(new Date(value)) : "";
const monthLabel = (value: string) => {
  if (!value) return "";
  const [year, month] = value.split("-").map(Number);
  return new Date(year, month - 1, 1).toLocaleDateString("es-CO", { month: "long", year: "numeric" });
};

export default function Home() {
  const router = useRouter();
  const [page, setPage] = useState("Inicio");
  const [selectedMonth, setSelectedMonth] = useState("");
  const [products, setProducts] = useState<Product[]>([]);
  const [sales, setSales] = useState<Sale[]>([]);
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [customers, setCustomers] = useState<{id:number; name:string}[]>([]);
  const [ready, setReady] = useState(false);
  const [mobile, setMobile] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [reference, setReference] = useState("");
  const [cost, setCost] = useState("");
  const [price, setPrice] = useState("");
  const [stock, setStock] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [saleProduct, setSaleProduct] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [customer, setCustomer] = useState("");
  const [payment, setPayment] = useState("Efectivo");
  const [buyProduct, setBuyProduct] = useState("");
  const [buyQuantity, setBuyQuantity] = useState("");
  const [buyCost, setBuyCost] = useState("");
  const [newCustomer, setNewCustomer] = useState("");

  async function loadData() {
    const [pr, sa, pu, cu] = await Promise.all([
      supabase.from("products").select("*").order("id", { ascending: false }),
      supabase.from("sales").select("*").order("created_at", { ascending: false }),
      supabase.from("purchases").select("*").order("created_at", { ascending: false }),
      supabase.from("customers").select("*").order("id", { ascending: false })
    ]);
    const error = pr.error || sa.error || pu.error || cu.error;
    if (error) throw error;
    setProducts((pr.data || []).map((p:any) => ({ id:Number(p.id), name:p.name, reference:p.reference, cost:Number(p.cost), price:Number(p.price), stock:Number(p.stock) })));
    setSales((sa.data || []).map((s:any) => ({ id:Number(s.id), productId:Number(s.product_id), product:s.product, quantity:Number(s.quantity), total:Number(s.total), profit:Number(s.profit), customer:s.customer || "", payment:s.payment || "", date:s.created_at })));
    setPurchases((pu.data || []).map((p:any) => ({ id:Number(p.id), productId:Number(p.product_id), product:p.product, quantity:Number(p.quantity), total:Number(p.total), unitCost:Number(p.unit_cost), date:p.created_at })));
    setCustomers((cu.data || []).map((c:any) => ({ id:Number(c.id), name:c.name })));
  }

  useEffect(() => {
    let active = true;
    setSelectedMonth(monthKey(new Date().toISOString()));
    async function start() {
      const { data } = await supabase.auth.getSession();
      if (!data.session) { router.replace("/login"); return; }
      try { await loadData(); }
      catch (e:any) { alert("No se pudieron cargar los datos: " + e.message); }
      if (active) setReady(true);
    }
    start();
    const { data: listener } = supabase.auth.onAuthStateChange((
  _event: import("@supabase/supabase-js").AuthChangeEvent,
  session: import("@supabase/supabase-js").Session | null
) => {
      if (!session) router.replace("/login");
    });
    return () => { active = false; listener.subscription.unsubscribe(); };
  }, [router]);

  const totalSales = sales.reduce((t,s) => t+s.total, 0);
  const totalProfit = sales.reduce((t,s) => t+s.profit, 0);
  const totalStock = products.reduce((t,p) => t+p.stock, 0);
  const monthlySales = sales.filter(s => monthKey(s.date) === selectedMonth);
  const monthlyPurchases = purchases.filter(p => monthKey(p.date) === selectedMonth);
  const monthSalesTotal = monthlySales.reduce((t,s) => t+s.total, 0);
  const monthProfitTotal = monthlySales.reduce((t,s) => t+s.profit, 0);
  const monthPurchaseTotal = monthlyPurchases.reduce((t,p) => t+p.total, 0);
  const monthUnitsSold = monthlySales.reduce((t,s) => t+s.quantity, 0);
  const year = selectedMonth ? Number(selectedMonth.slice(0, 4)) : 0;

const monthsOfYear = selectedMonth
  ? Array.from(
      { length: 12 },
      (_, i) => `${year}-${String(i + 1).padStart(2, "0")}`
    )
  : [];

const availableMonths = Array.from(
  new Set([
    ...monthsOfYear,
    ...sales.map(s => monthKey(s.date)),
    ...purchases.map(p => monthKey(p.date))
  ].filter(Boolean))
).sort().reverse();
  const monthlyProducts = Object.values(monthlySales.reduce((acc:Record<string,{name:string;quantity:number;total:number}>, sale) => {
    const key = sale.product;
    if (!acc[key]) acc[key] = { name:key, quantity:0, total:0 };
    acc[key].quantity += sale.quantity;
    acc[key].total += sale.total;
    return acc;
  }, {})).sort((a,b)=>b.quantity-a.quantity);
  const input = "w-full border border-slate-200 rounded-lg p-3 outline-none focus:ring-2 focus:ring-blue-300";
  const button = "bg-[#173B63] text-white px-5 py-3 rounded-lg flex items-center justify-center gap-2 hover:bg-blue-900 disabled:opacity-50";
  const menu = [["Inicio",LayoutDashboard],["Ventas",ShoppingCart],["Productos",Package],["Compras",Truck],["Ganancias",ChartNoAxesCombined],["Historial mensual",CalendarDays],["Clientes",Users],["Reportes",FileText]] as const;

  function resetProductForm() { setName(""); setReference(""); setCost(""); setPrice(""); setStock(""); setEditingId(null); setShowForm(false); }
  async function addProduct(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if ([cost,price,stock].some(v => Number(v)<0)) return alert("No se permiten valores negativos.");
    if (products.some(p => p.reference === reference.trim() && p.id !== editingId)) return alert("Esta referencia ya existe.");
    const values = { name:name.trim(), reference:reference.trim(), cost:Number(cost), price:Number(price), stock:Number(stock) };
    const result = editingId !== null
      ? await supabase.from("products").update(values).eq("id",editingId)
      : await supabase.from("products").insert(values);
    if (result.error) return alert("Error guardando producto: " + result.error.message);
    await loadData(); resetProductForm();
  }
  function editProduct(p:Product) { setName(p.name); setReference(p.reference); setCost(String(p.cost)); setPrice(String(p.price)); setStock(String(p.stock)); setEditingId(p.id); setShowForm(true); }
  async function deleteProduct(id:number) {
    if (sales.some(s=>s.productId===id) || purchases.some(p=>p.productId===id)) return alert("Este producto tiene movimientos registrados. No se puede borrar.");
    if (!confirm("¿Eliminar este producto?")) return;
    const {error} = await supabase.from("products").delete().eq("id",id);
    if (error) return alert(error.message); await loadData();
  }
  async function addSale(e:React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); const p=products.find(x=>x.id===Number(saleProduct)); const q=Number(quantity);
    if (!p || q<=0 || q>p.stock) return alert("Producto inválido o stock insuficiente.");
    const total=p.price*q, profit=(p.price-p.cost)*q;
    const {error: saleError}=await supabase.from("sales").insert({product_id:p.id,product:p.name,quantity:q,unit_cost:p.cost,unit_price:p.price,total,profit,customer:customer.trim(),payment});
    if (saleError) return alert("No se pudo registrar la venta: "+saleError.message);
    const {error: stockError}=await supabase.from("products").update({stock:p.stock-q}).eq("id",p.id);
    if (stockError) return alert("La venta se guardó, pero no se pudo actualizar el inventario. Actualiza la página y revisa el stock: "+stockError.message);
    if (customer.trim() && !customers.some(c=>c.name.toLowerCase()===customer.trim().toLowerCase())) {
      const {error}=await supabase.from("customers").insert({name:customer.trim()}); if(error) alert("Venta guardada, pero no se pudo guardar el cliente: "+error.message);
    }
    await loadData(); setSaleProduct(""); setQuantity("1"); setCustomer(""); setPayment("Efectivo"); alert("¡Venta registrada!");
  }
  async function deleteSale(id:number) {
    const s=sales.find(x=>x.id===id); if(!s) return;
    if(!confirm(`¿Eliminar venta de ${s.product}? Se devolverán ${s.quantity} unidades al inventario.`)) return;
    const p=products.find(x=>x.id===s.productId); if(!p) return alert("No se encontró el producto asociado.");
    const {error:stockError}=await supabase.from("products").update({stock:p.stock+s.quantity}).eq("id",p.id);
    if(stockError) return alert(stockError.message);
    const {error}=await supabase.from("sales").delete().eq("id",id);
    if(error) return alert("No se pudo eliminar la venta: "+error.message);
    await loadData();
  }
  async function addPurchase(e:React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); const p=products.find(x=>x.id===Number(buyProduct)); const q=Number(buyQuantity), c=Number(buyCost);
    if(!p || q<=0 || c<0) return alert("Verifica los datos de la compra.");
    const newStock=p.stock+q, averageCost=(p.stock*p.cost+q*c)/newStock;
    const {error}=await supabase.from("purchases").insert({product_id:p.id,product:p.name,quantity:q,unit_cost:c,total:q*c});
    if(error) return alert("No se pudo guardar la compra: "+error.message);
    const {error:stockError}=await supabase.from("products").update({stock:newStock,cost:averageCost}).eq("id",p.id);
    if(stockError) return alert("La compra se guardó, pero falló la actualización del inventario: "+stockError.message);
    await loadData(); setBuyProduct(""); setBuyQuantity(""); setBuyCost(""); alert("¡Compra registrada!");
  }
  async function deletePurchase(id:number) {
    const purchase=purchases.find(x=>x.id===id); if(!purchase) return;
    const p=products.find(x=>x.id===purchase.productId); if(!p) return alert("No se encontró el producto.");
    if(p.stock<purchase.quantity) return alert("No se puede eliminar: ya se vendieron algunas unidades de esta mercancía.");
    if(!confirm(`¿Eliminar la compra de ${purchase.product}?`)) return;
    const restored=p.stock-purchase.quantity;
    const previousCost=restored>0?(p.stock*p.cost-purchase.quantity*purchase.unitCost)/restored:0;
    const {error:stockError}=await supabase.from("products").update({stock:restored,cost:Math.max(0,previousCost)}).eq("id",p.id);
    if(stockError) return alert(stockError.message);
    const {error}=await supabase.from("purchases").delete().eq("id",id);
    if(error) return alert("No se pudo eliminar la compra: "+error.message);
    await loadData();
  }
  async function addClient(e:React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); const client=newCustomer.trim(); if(!client) return;
    if(customers.some(c=>c.name.toLowerCase()===client.toLowerCase())) return alert("Este cliente ya existe.");
    const {error}=await supabase.from("customers").insert({name:client});
    if(error) return alert(error.message); await loadData(); setNewCustomer(""); alert("Cliente registrado.");
  }
  async function deleteClient(id:number,name:string) {
    if(!confirm(`¿Eliminar al cliente ${name}?`)) return;
    const {error}=await supabase.from("customers").delete().eq("id",id);
    if(error) return alert(error.message); await loadData();
  }
  function exportReport() {
    const rows=[["Fecha","Producto","Cantidad","Cliente","Pago","Venta","Ganancia"],...sales.map(s=>[s.date,s.product,String(s.quantity),s.customer,s.payment,String(s.total),String(s.profit)])];
    const csv="\uFEFF"+rows.map(row=>row.map(v=>`"${String(v).replace(/"/g,'""')}"`).join(";")).join("\n");
    const blob=new Blob([csv],{type:"text/csv;charset=utf-8;"}); const url=URL.createObjectURL(blob); const link=document.createElement("a"); link.href=url; link.download="PAUDETH-reporte-ventas.csv"; link.click(); URL.revokeObjectURL(url);
  }
  async function logout() { await supabase.auth.signOut(); router.replace("/login"); }
  function heading(title:string,subtitle:string) { return <div className="mb-7"><h2 className="text-2xl font-bold text-slate-800">{title}</h2><p className="text-slate-500 mt-1">{subtitle}</p></div>; }

  if(!ready) return <div className="p-10">Cargando PAUDETH...</div>;
  return <main className="min-h-screen bg-slate-100 md:flex">
    {mobile && <div onClick={()=>setMobile(false)} className="fixed inset-0 bg-black/40 z-40 md:hidden"/>}
    <aside className={`${mobile?"translate-x-0":"-translate-x-full"} fixed md:sticky md:translate-x-0 z-50 top-0 w-72 min-h-screen bg-[#173B63] text-white p-5 transition-transform`}>
      <div className="flex justify-between mb-9"><div><h1 className="text-3xl font-black">PAUDETH</h1><p className="text-blue-200 text-xs">SISTEMA COMERCIAL</p></div><button className="md:hidden" onClick={()=>setMobile(false)}><X/></button></div>
      <p className="text-xs text-blue-300 mb-3">MENÚ PRINCIPAL</p><nav className="space-y-2">{menu.map(([label,Icon])=><button key={label} onClick={()=>{setPage(label);setMobile(false);setShowForm(false);}} className={`w-full flex gap-3 p-3 rounded-lg ${page===label?"bg-white text-[#173B63] font-bold":"hover:bg-blue-800"}`}><Icon size={20}/>{label}</button>)}</nav>
      <div className="absolute bottom-5 left-5 right-5 text-xs text-blue-200 flex items-center justify-between"><span>PAUDETH · Moneda COP</span><button onClick={logout} title="Cerrar sesión" className="flex gap-1 items-center"><LogOut size={16}/> Salir</button></div>
    </aside>
    <section className="flex-1 min-w-0 p-4 md:p-8">
      <header className="flex justify-between items-center mb-8"><div className="flex items-center gap-3"><button className="md:hidden bg-white p-2 rounded-lg" onClick={()=>setMobile(true)}><Menu/></button><div><p className="text-xs text-slate-400">PAUDETH / {page}</p><h2 className="font-bold text-xl">{page}</h2></div></div><span className="text-sm text-slate-500">Administración</span></header>
      {page==="Inicio" && <>{heading("Panel principal","Resumen de tu comercializadora.")}<div className="mb-5 flex flex-wrap items-center gap-3"><label className="font-semibold text-slate-700">Resumen del mes:</label><select className={input+" max-w-xs bg-white"} value={selectedMonth} onChange={e=>setSelectedMonth(e.target.value)}>{availableMonths.map(m=><option key={m} value={m}>{monthLabel(m)}</option>)}</select></div><div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">{[["Ventas del mes",money(monthSalesTotal)],["Ganancia del mes",money(monthProfitTotal)],["Compras del mes",money(monthPurchaseTotal)],["Unidades vendidas",String(monthUnitsSold)]].map(([label,value])=><div key={label} className="bg-white p-6 rounded-xl shadow-sm"><p className="text-slate-500 text-sm">{label}</p><h3 className="text-2xl font-bold text-[#173B63] mt-3">{value}</h3></div>)}</div><div className="grid sm:grid-cols-2 gap-4 mt-6"><div className="bg-white p-6 rounded-xl"><h3 className="font-bold mb-2">Resumen general</h3><p className="py-2">Ventas acumuladas: <b>{money(totalSales)}</b></p><p className="py-2">Ganancias acumuladas: <b className="text-green-700">{money(totalProfit)}</b></p><p className="py-2">Productos registrados: <b>{products.length}</b></p><p className="py-2">Unidades en inventario: <b>{totalStock}</b></p></div><div className="bg-white p-6 rounded-xl"><h3 className="font-bold mb-4">Ventas de {monthLabel(selectedMonth)}</h3>{monthlySales.slice(0,6).map(s=><div key={s.id} className="flex justify-between border-b py-3 gap-3"><span>{s.product} × {s.quantity}<small className="block text-slate-400">{dateLabel(s.date)}</small></span><b>{money(s.total)}</b></div>)}{monthlySales.length===0&&<p className="text-slate-400">No hay ventas en este mes.</p>}</div></div></>}
      {page==="Productos" && <>{heading("Productos","Administra tu inventario.")}<button className={`${button} mb-5`} onClick={()=>{resetProductForm();setShowForm(true);}}><Plus/> Nuevo producto</button>{showForm&&<form onSubmit={addProduct} className="bg-white rounded-xl p-6 mb-5 grid sm:grid-cols-2 gap-4"><h3 className="font-bold sm:col-span-2">{editingId!==null?"Editar producto":"Nuevo producto"}</h3><input className={input} placeholder="Nombre" value={name} onChange={e=>setName(e.target.value)} required/><input className={input} placeholder="Referencia" value={reference} onChange={e=>setReference(e.target.value)} required/><input className={input} type="number" min="0" placeholder="Costo de compra COP" value={cost} onChange={e=>setCost(e.target.value)} required/><input className={input} type="number" min="0" placeholder="Precio de venta COP" value={price} onChange={e=>setPrice(e.target.value)} required/><input className={input} type="number" min="0" placeholder="Stock" value={stock} onChange={e=>setStock(e.target.value)} required/><button className={button}><Save size={18}/> Guardar producto</button><button type="button" className="border rounded-lg p-3" onClick={resetProductForm}>Cancelar</button></form>}<div className="bg-white rounded-xl shadow-sm overflow-x-auto"><table className="w-full text-sm text-left"><thead className="bg-slate-50"><tr>{["Producto","Referencia","Costo","Venta","Stock","Ganancia","Acciones"].map(h=><th key={h} className="p-4 whitespace-nowrap">{h}</th>)}</tr></thead><tbody>{products.map(p=><tr key={p.id} className="border-t"><td className="p-4 font-semibold">{p.name}</td><td className="p-4">{p.reference}</td><td className="p-4">{money(p.cost)}</td><td className="p-4">{money(p.price)}</td><td className="p-4">{p.stock}</td><td className="p-4 text-green-700">{money(p.price-p.cost)}</td><td className="p-4"><div className="flex gap-3"><button onClick={()=>editProduct(p)} className="text-blue-600"><Pencil size={18}/></button><button onClick={()=>deleteProduct(p.id)} className="text-red-500"><Trash2 size={18}/></button></div></td></tr>)}{products.length===0&&<tr><td colSpan={7} className="p-8 text-center text-slate-400">No hay productos registrados.</td></tr>}</tbody></table></div></>}
      {page==="Ventas" && <>{heading("Ventas","Registra las ventas de tu empresa.")}<form onSubmit={addSale} className="bg-white rounded-xl p-6 grid sm:grid-cols-2 gap-4 mb-6"><h3 className="font-bold sm:col-span-2">Nueva venta</h3><select className={input} value={saleProduct} onChange={e=>setSaleProduct(e.target.value)} required><option value="">Selecciona un producto</option>{products.map(p=><option key={p.id} value={p.id}>{p.name} · Stock {p.stock}</option>)}</select><input className={input} type="number" min="1" placeholder="Cantidad" value={quantity} onChange={e=>setQuantity(e.target.value)} required/><input className={input} placeholder="Nombre del cliente" value={customer} onChange={e=>setCustomer(e.target.value)}/><select className={input} value={payment} onChange={e=>setPayment(e.target.value)}><option>Efectivo</option><option>Transferencia</option><option>Tarjeta</option><option>Otro</option></select><button className={button}><Plus/> Registrar venta</button></form><div className="bg-white p-5 rounded-xl overflow-x-auto"><h3 className="font-bold mb-4">Historial de ventas</h3><table className="w-full text-sm text-left"><thead><tr>{["Fecha","Producto","Cantidad","Cliente","Pago","Total","Ganancia","Acciones"].map(h=><th key={h} className="p-3 whitespace-nowrap">{h}</th>)}</tr></thead><tbody>{sales.map(s=><tr key={s.id} className="border-t"><td className="p-3">{dateLabel(s.date)}</td><td className="p-3">{s.product}</td><td className="p-3">{s.quantity}</td><td className="p-3">{s.customer||"General"}</td><td className="p-3">{s.payment}</td><td className="p-3">{money(s.total)}</td><td className="p-3 text-green-700">{money(s.profit)}</td><td className="p-3"><button onClick={()=>deleteSale(s.id)} className="text-red-600"><Trash2 size={18}/></button></td></tr>)}</tbody></table>{sales.length===0&&<p className="text-slate-400 p-4">No hay ventas registradas.</p>}</div></>}
      {page==="Compras" && <>{heading("Compras","Actualiza tu mercancía y costos.")}<form onSubmit={addPurchase} className="bg-white p-6 rounded-xl grid sm:grid-cols-2 gap-4 mb-6"><h3 className="font-bold sm:col-span-2">Nueva compra</h3><select className={input} value={buyProduct} onChange={e=>setBuyProduct(e.target.value)} required><option value="">Selecciona un producto</option>{products.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select><input className={input} type="number" min="1" placeholder="Cantidad comprada" value={buyQuantity} onChange={e=>setBuyQuantity(e.target.value)} required/><input className={input} type="number" min="0" placeholder="Costo unitario COP" value={buyCost} onChange={e=>setBuyCost(e.target.value)} required/><button className={button}><Plus/> Registrar compra</button></form><div className="bg-white p-6 rounded-xl"><h3 className="font-bold mb-4">Historial de compras</h3>{purchases.map(p=><div key={p.id} className="border-b py-3 flex justify-between items-center gap-3"><span>{p.product} × {p.quantity} · {dateLabel(p.date)} · {money(p.total)}</span><button onClick={()=>deletePurchase(p.id)} className="text-red-600"><Trash2 size={18}/></button></div>)}{purchases.length===0&&<p className="text-slate-400">No hay compras registradas.</p>}</div></>}
      {page==="Ganancias" && <>{heading("Ganancias","Consulta tus utilidades por ventas.")}<div className="grid sm:grid-cols-2 gap-4 mb-6"><div className="bg-white rounded-xl p-6"><p className="text-slate-500">Total vendido</p><h3 className="text-2xl font-bold text-[#173B63] mt-3">{money(totalSales)}</h3></div><div className="bg-white rounded-xl p-6"><p className="text-slate-500">Ganancia bruta</p><h3 className="text-2xl font-bold text-green-700 mt-3">{money(totalProfit)}</h3></div></div><div className="bg-white p-6 rounded-xl"><h3 className="font-bold mb-4">Detalle de ganancias</h3>{sales.map(s=><div key={s.id} className="flex justify-between border-b py-3"><span>{s.product} × {s.quantity}</span><b className="text-green-700">{money(s.profit)}</b></div>)}{sales.length===0&&<p className="text-slate-400">No hay ganancias todavía.</p>}</div></>}
      {page==="Historial mensual" && <>{heading("Historial mensual","Consulta por separado las ventas, compras y ganancias de cada mes.")}<div className="mb-5"><label className="block font-semibold text-slate-700 mb-2">Selecciona el mes</label><select className={input+" max-w-sm bg-white"} value={selectedMonth} onChange={e=>setSelectedMonth(e.target.value)}>{availableMonths.map(m=><option key={m} value={m}>{monthLabel(m)}</option>)}</select></div><div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">{[["Total vendido",money(monthSalesTotal)],["Ganancia",money(monthProfitTotal)],["Total comprado",money(monthPurchaseTotal)],["Unidades vendidas",String(monthUnitsSold)]].map(([label,value])=><div key={label} className="bg-white p-5 rounded-xl"><p className="text-sm text-slate-500">{label}</p><p className="text-xl font-bold text-[#173B63] mt-2">{value}</p></div>)}</div><div className="grid lg:grid-cols-2 gap-5"><div className="bg-white p-6 rounded-xl"><h3 className="font-bold mb-4">Productos más vendidos</h3>{monthlyProducts.map((p,i)=><div key={p.name} className="border-b py-3 flex justify-between gap-3"><span>{i+1}. {p.name}</span><b>{p.quantity} unidades · {money(p.total)}</b></div>)}{monthlyProducts.length===0&&<p className="text-slate-400">No hay ventas en este mes.</p>}</div><div className="bg-white p-6 rounded-xl"><h3 className="font-bold mb-4">Compras del mes</h3>{monthlyPurchases.map(p=><div key={p.id} className="border-b py-3 flex justify-between gap-3"><span>{p.product} × {p.quantity}<small className="block text-slate-400">{dateLabel(p.date)}</small></span><b>{money(p.total)}</b></div>)}{monthlyPurchases.length===0&&<p className="text-slate-400">No hay compras en este mes.</p>}</div></div><div className="bg-white p-6 rounded-xl mt-5 overflow-x-auto"><h3 className="font-bold mb-4">Detalle de ventas · {monthLabel(selectedMonth)}</h3><table className="w-full text-sm text-left"><thead><tr>{["Fecha","Producto","Cantidad","Cliente","Total","Ganancia"].map(h=><th key={h} className="p-3">{h}</th>)}</tr></thead><tbody>{monthlySales.map(s=><tr key={s.id} className="border-t"><td className="p-3">{dateLabel(s.date)}</td><td className="p-3">{s.product}</td><td className="p-3">{s.quantity}</td><td className="p-3">{s.customer||"General"}</td><td className="p-3">{money(s.total)}</td><td className="p-3 text-green-700">{money(s.profit)}</td></tr>)}</tbody></table>{monthlySales.length===0&&<p className="text-slate-400 p-3">No hay ventas registradas en este mes.</p>}</div><div className="bg-white p-6 rounded-xl mt-5"><h3 className="font-bold mb-4">Comparación de meses</h3>{availableMonths.map(m=>{const ms=sales.filter(s=>monthKey(s.date)===m);const ps=purchases.filter(p=>monthKey(p.date)===m);return <div key={m} className="border-b py-3 grid sm:grid-cols-4 gap-2"><b className="capitalize">{monthLabel(m)}</b><span>Ventas: {money(ms.reduce((t,s)=>t+s.total,0))}</span><span>Ganancia: {money(ms.reduce((t,s)=>t+s.profit,0))}</span><span>Compras: {money(ps.reduce((t,p)=>t+p.total,0))}</span></div>})}</div></>}
      {page==="Clientes" && <>{heading("Clientes","Administra tus compradores.")}<form onSubmit={addClient} className="bg-white p-6 rounded-xl flex flex-col sm:flex-row gap-3 mb-6"><input className={input} placeholder="Nombre del cliente" value={newCustomer} onChange={e=>setNewCustomer(e.target.value)} required/><button className={button}><Plus/> Agregar cliente</button></form><div className="bg-white rounded-xl p-6">{customers.map(c=><div key={c.id} className="border-b py-3 flex justify-between items-center"><span>{c.name}</span><button onClick={()=>deleteClient(c.id,c.name)} className="text-red-600"><Trash2 size={18}/></button></div>)}{customers.length===0&&<p className="text-slate-400">No hay clientes registrados.</p>}</div></>}
      {page==="Reportes" && <>{heading("Reportes","Consulta y descarga tus resultados.")}<div className="bg-white p-6 rounded-xl"><p className="mb-3">Total vendido: <b>{money(totalSales)}</b></p><p className="mb-5">Ganancias: <b className="text-green-700">{money(totalProfit)}</b></p><button onClick={exportReport} className={button}><Download/> Descargar reporte CSV</button></div></>}
    </section>
  </main>;
}
