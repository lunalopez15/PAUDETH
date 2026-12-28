
"use client";

import { useEffect, useState } from "react";
import {
  LayoutDashboard, ShoppingCart, Package, Truck,
  ChartNoAxesCombined, Users, FileText, Plus,
  Trash2, Menu, X, Download, Pencil, Save
} from "lucide-react";

type Product = {
  id: number;
  name: string;
  reference: string;
  cost: number;
  price: number;
  stock: number;
};

type Sale = {
  id: number;
  productId: number;
  product: string;
  quantity: number;
  total: number;
  profit: number;
  customer: string;
  payment: string;
  date: string;
};

type Purchase = {
  id: number;
  productId: number;
  product: string;
  quantity: number;
  total: number;
  unitCost: number;
  date: string;
};

const money = (value: number) =>
  value.toLocaleString("es-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 0
  });

export default function Home() {
  const [page, setPage] = useState("Inicio");
  const [products, setProducts] = useState<Product[]>([]);
  const [sales, setSales] = useState<Sale[]>([]);
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [customers, setCustomers] = useState<string[]>([]);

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

  useEffect(() => {
    try {
      setProducts(JSON.parse(localStorage.getItem("paudeth-products") || "[]"));
      setSales(JSON.parse(localStorage.getItem("paudeth-sales") || "[]"));
      setPurchases(JSON.parse(localStorage.getItem("paudeth-purchases") || "[]"));
      setCustomers(JSON.parse(localStorage.getItem("paudeth-customers") || "[]"));
    } catch {
      alert("Error cargando datos.");
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    localStorage.setItem("paudeth-products", JSON.stringify(products));
    localStorage.setItem("paudeth-sales", JSON.stringify(sales));
    localStorage.setItem("paudeth-purchases", JSON.stringify(purchases));
    localStorage.setItem("paudeth-customers", JSON.stringify(customers));
  }, [products, sales, purchases, customers, ready]);

  const totalSales = sales.reduce((t, s) => t + s.total, 0);
  const totalProfit = sales.reduce((t, s) => t + s.profit, 0);
  const totalStock = products.reduce((t, p) => t + p.stock, 0);

  const input =
    "w-full border border-slate-200 rounded-lg p-3 outline-none focus:ring-2 focus:ring-blue-300";

  const button =
    "bg-[#173B63] text-white px-5 py-3 rounded-lg flex items-center justify-center gap-2 hover:bg-blue-900";

  const menu = [
    ["Inicio", LayoutDashboard],
    ["Ventas", ShoppingCart],
    ["Productos", Package],
    ["Compras", Truck],
    ["Ganancias", ChartNoAxesCombined],
    ["Clientes", Users],
    ["Reportes", FileText]
  ] as const;

  function resetProductForm() {
    setName("");
    setReference("");
    setCost("");
    setPrice("");
    setStock("");
    setEditingId(null);
    setShowForm(false);
  }

  function addProduct(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (Number(cost) < 0 || Number(price) < 0 || Number(stock) < 0) {
      alert("No se permiten valores negativos.");
      return;
    }

    if (products.some(p => p.reference === reference && p.id !== editingId)) {
      alert("Esta referencia ya existe.");
      return;
    }

    if (editingId !== null) {
      setProducts(old => old.map(p =>
        p.id === editingId
          ? { ...p, name, reference, cost: Number(cost), price: Number(price), stock: Number(stock) }
          : p
      ));
    } else {
      setProducts(old => [...old, {
        id: Date.now(), name, reference,
        cost: Number(cost), price: Number(price), stock: Number(stock)
      }]);
    }

    resetProductForm();
  }

  function editProduct(p: Product) {
    setName(p.name);
    setReference(p.reference);
    setCost(String(p.cost));
    setPrice(String(p.price));
    setStock(String(p.stock));
    setEditingId(p.id);
    setShowForm(true);
  }

  function deleteProduct(id: number) {
    if (sales.some(s => s.productId === id) ||
        purchases.some(p => p.productId === id)) {
      alert("Este producto tiene movimientos registrados. No se puede borrar.");
      return;
    }
    if (confirm("¿Eliminar este producto?")) {
      setProducts(old => old.filter(p => p.id !== id));
    }
  }

  function addSale(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const p = products.find(p => p.id === Number(saleProduct));
    const q = Number(quantity);

    if (!p || q <= 0 || q > p.stock) {
      alert("Producto inválido o stock insuficiente.");
      return;
    }

    const sale: Sale = {
      id: Date.now(),
      productId: p.id,
      product: p.name,
      quantity: q,
      total: p.price * q,
      profit: (p.price - p.cost) * q,
      customer,
      payment,
      date: new Date().toLocaleDateString("es-CO")
    };

    setSales(old => [sale, ...old]);
    setProducts(old => old.map(item =>
      item.id === p.id ? { ...item, stock: item.stock - q } : item
    ));

    if (customer.trim()) {
      setCustomers(old => old.includes(customer.trim()) ? old : [...old, customer.trim()]);
    }

    setSaleProduct("");
    setQuantity("1");
    setCustomer("");
    setPayment("Efectivo");
    alert("¡Venta registrada!");
  }

  function deleteSale(id: number) {
    const sale = sales.find(s => s.id === id);
    if (!sale) return;

    if (!confirm(`¿Eliminar venta de ${sale.product}? Se devolverán ${sale.quantity} unidades al inventario.`)) return;

    setProducts(old => old.map(p =>
      p.id === sale.productId
        ? { ...p, stock: p.stock + sale.quantity }
        : p
    ));

    setSales(old => old.filter(s => s.id !== id));
    alert("Venta eliminada e inventario actualizado.");
  }

  // Registrar compra y actualizar costo promedio
  function addPurchase(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const p = products.find(p => p.id === Number(buyProduct));
    const q = Number(buyQuantity);
    const c = Number(buyCost);

    if (!p || q <= 0 || c < 0) {
      alert("Verifica los datos de la compra.");
      return;
    }

    const newStock = p.stock + q;
    const averageCost =
      (p.stock * p.cost + q * c) / newStock;

    const purchase: Purchase = {
      id: Date.now(),
      productId: p.id,
      product: p.name,
      quantity: q,
      total: q * c,
      unitCost: c,
      date: new Date().toLocaleDateString("es-CO")
    };

    setProducts(old => old.map(item =>
      item.id === p.id
        ? { ...item, stock: newStock, cost: averageCost }
        : item
    ));

    setPurchases(old => [purchase, ...old]);

    setBuyProduct("");
    setBuyQuantity("");
    setBuyCost("");

    alert("¡Compra registrada!");
  }

  // Eliminar compra
  function deletePurchase(id: number) {
    const purchase = purchases.find(p => p.id === id);
    if (!purchase) return;

    const product = products.find(p => p.id === purchase.productId);

    if (!product) {
      alert("No se encontró el producto.");
      return;
    }

    if (product.stock < purchase.quantity) {
      alert("No se puede eliminar: ya se vendieron algunas unidades de esta mercancía.");
      return;
    }

    if (!confirm(`¿Eliminar la compra de ${purchase.product}?`)) return;

    const previousStock = product.stock;
    const restoredStock = previousStock - purchase.quantity;

    // Recuperar el costo promedio anterior
    const previousCost = restoredStock > 0
      ? (previousStock * product.cost -
          purchase.quantity * purchase.unitCost) / restoredStock
      : 0;

    setProducts(old => old.map(p =>
      p.id === product.id
        ? {
            ...p,
            stock: restoredStock,
            cost: Math.max(0, previousCost)
          }
        : p
    ));

    setPurchases(old => old.filter(p => p.id !== id));
    alert("Compra eliminada.");
  }

  // Registrar cliente
  function addClient(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const client = newCustomer.trim();

    if (!client) return;

    if (customers.includes(client)) {
      alert("Este cliente ya existe.");
      return;
    }

    setCustomers(old => [...old, client]);
    setNewCustomer("");
    alert("Cliente registrado.");
  }

  // Eliminar cliente
  function deleteClient(client: string) {
    if (!confirm(`¿Eliminar al cliente ${client}?`)) return;

    setCustomers(old => old.filter(c => c !== client));
  }

  // Descargar reporte
  function exportReport() {
    const rows = [
      ["Fecha", "Producto", "Cantidad", "Cliente", "Pago", "Venta", "Ganancia"],
      ...sales.map(s => [
        s.date, s.product, String(s.quantity),
        s.customer, s.payment, String(s.total), String(s.profit)
      ])
    ];

    const csv = "\uFEFF" + rows.map(row => row.join(";")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "PAUDETH-reporte-ventas.csv";
    link.click();

    URL.revokeObjectURL(url);
  }

  function heading(title: string, subtitle: string) {
    return (
      <div className="mb-7">
        <h2 className="text-2xl font-bold text-slate-800">{title}</h2>
        <p className="text-slate-500 mt-1">{subtitle}</p>
      </div>
    );
  }

  if (!ready) {
    return <div className="p-10">Cargando PAUDETH...</div>;
  }

  return (
    <main className="min-h-screen bg-slate-100 md:flex">

      {mobile && (
        <div
          onClick={() => setMobile(false)}
          className="fixed inset-0 bg-black/40 z-40 md:hidden"
        />
      )}

      <aside className={`${mobile ? "translate-x-0" : "-translate-x-full"} fixed md:sticky md:translate-x-0 z-50 top-0 w-72 min-h-screen bg-[#173B63] text-white p-5 transition-transform`}>
        <div className="flex justify-between mb-9">
          <div>
            <h1 className="text-3xl font-black">PAUDETH</h1>
            <p className="text-blue-200 text-xs">SISTEMA COMERCIAL</p>
          </div>
          <button className="md:hidden" onClick={() => setMobile(false)}>
            <X />
          </button>
        </div>

        <p className="text-xs text-blue-300 mb-3">MENÚ PRINCIPAL</p>

        <nav className="space-y-2">
          {menu.map(([label, Icon]) => (
            <button
              key={label}
              onClick={() => {
                setPage(label);
                setMobile(false);
                setShowForm(false);
              }}
              className={`w-full flex gap-3 p-3 rounded-lg ${
                page === label
                  ? "bg-white text-[#173B63] font-bold"
                  : "hover:bg-blue-800"
              }`}
            >
              <Icon size={20} />
              {label}
            </button>
          ))}
        </nav>

        <div className="absolute bottom-5 text-xs text-blue-200">
          PAUDETH · Moneda COP
        </div>
      </aside>

      <section className="flex-1 min-w-0 p-4 md:p-8">
        <header className="flex justify-between items-center mb-8">
          <div className="flex items-center gap-3">
            <button className="md:hidden bg-white p-2 rounded-lg" onClick={() => setMobile(true)}>
              <Menu />
            </button>
            <div>
              <p className="text-xs text-slate-400">PAUDETH / {page}</p>
              <h2 className="font-bold text-xl">{page}</h2>
            </div>
          </div>
          <span className="text-sm text-slate-500">Administración</span>
        </header>

        {page === "Inicio" && (
          <>
            {heading("Panel principal", "Resumen de tu comercializadora.")}

            <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
              {[
                ["Ventas totales", money(totalSales)],
                ["Ganancias", money(totalProfit)],
                ["Productos", String(products.length)],
                ["Unidades en stock", String(totalStock)]
              ].map(([label, value]) => (
                <div key={label} className="bg-white p-6 rounded-xl shadow-sm">
                  <p className="text-slate-500 text-sm">{label}</p>
                  <h3 className="text-2xl font-bold text-[#173B63] mt-3">{value}</h3>
                </div>
              ))}
            </div>

            <div className="bg-white p-6 rounded-xl mt-6">
              <h3 className="font-bold mb-4">Últimas ventas</h3>
              {sales.slice(0, 5).map(s => (
                <div key={s.id} className="flex justify-between border-b py-3">
                  <span>{s.product} × {s.quantity}</span>
                  <b>{money(s.total)}</b>
                </div>
              ))}
              {sales.length === 0 && <p className="text-slate-400">Todavía no hay ventas.</p>}
            </div>
          </>
        )}

        {page === "Productos" && (
          <>
            {heading("Productos", "Administra tu inventario.")}

            <button className={`${button} mb-5`} onClick={() => {
              resetProductForm();
              setShowForm(true);
            }}>
              <Plus /> Nuevo producto
            </button>

            {showForm && (
              <form onSubmit={addProduct} className="bg-white rounded-xl p-6 mb-5 grid sm:grid-cols-2 gap-4">
                <h3 className="font-bold sm:col-span-2">
                  {editingId !== null ? "Editar producto" : "Nuevo producto"}
                </h3>

                <input className={input} placeholder="Nombre" value={name} onChange={e => setName(e.target.value)} required />
                <input className={input} placeholder="Referencia" value={reference} onChange={e => setReference(e.target.value)} required />
                <input className={input} type="number" min="0" placeholder="Costo de compra COP" value={cost} onChange={e => setCost(e.target.value)} required />
                <input className={input} type="number" min="0" placeholder="Precio de venta COP" value={price} onChange={e => setPrice(e.target.value)} required />
                <input className={input} type="number" min="0" placeholder="Stock" value={stock} onChange={e => setStock(e.target.value)} required />

                <button className={button}><Save size={18} /> Guardar producto</button>
                <button type="button" className="border rounded-lg p-3" onClick={resetProductForm}>Cancelar</button>
              </form>
            )}

            <div className="bg-white rounded-xl shadow-sm overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50">
                  <tr>
                    {["Producto", "Referencia", "Costo", "Venta", "Stock", "Ganancia", "Acciones"].map(h => (
                      <th key={h} className="p-4 whitespace-nowrap">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {products.map(p => (
                    <tr key={p.id} className="border-t">
                      <td className="p-4 font-semibold">{p.name}</td>
                      <td className="p-4">{p.reference}</td>
                      <td className="p-4">{money(p.cost)}</td>
                      <td className="p-4">{money(p.price)}</td>
                      <td className="p-4">{p.stock}</td>
                      <td className="p-4 text-green-700">{money(p.price - p.cost)}</td>
                      <td className="p-4">
                        <div className="flex gap-3">
                          <button onClick={() => editProduct(p)} className="text-blue-600"><Pencil size={18} /></button>
                          <button onClick={() => deleteProduct(p.id)} className="text-red-500"><Trash2 size={18} /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {products.length === 0 && (
                    <tr><td colSpan={7} className="p-8 text-center text-slate-400">No hay productos registrados.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </>
        )}

        {page === "Ventas" && (
          <>
            {heading("Ventas", "Registra las ventas de tu empresa.")}

            <form onSubmit={addSale} className="bg-white rounded-xl p-6 grid sm:grid-cols-2 gap-4 mb-6">
              <h3 className="font-bold sm:col-span-2">Nueva venta</h3>

              <select className={input} value={saleProduct} onChange={e => setSaleProduct(e.target.value)} required>
                <option value="">Selecciona un producto</option>
                {products.map(p => (
                  <option key={p.id} value={p.id}>{p.name} · Stock {p.stock}</option>
                ))}
              </select>

              <input className={input} type="number" min="1" placeholder="Cantidad" value={quantity} onChange={e => setQuantity(e.target.value)} required />
              <input className={input} placeholder="Nombre del cliente" value={customer} onChange={e => setCustomer(e.target.value)} />

              <select className={input} value={payment} onChange={e => setPayment(e.target.value)}>
                <option>Efectivo</option>
                <option>Transferencia</option>
                <option>Tarjeta</option>
                <option>Otro</option>
              </select>

              <button className={button}><Plus /> Registrar venta</button>
            </form>

            <div className="bg-white p-5 rounded-xl overflow-x-auto">
              <h3 className="font-bold mb-4">Historial de ventas</h3>
              <table className="w-full text-sm text-left">
                <thead>
                  <tr>
                    {["Fecha", "Producto", "Cantidad", "Cliente", "Pago", "Total", "Ganancia", "Acciones"].map(h => (
                      <th key={h} className="p-3 whitespace-nowrap">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {sales.map(s => (
                    <tr key={s.id} className="border-t">
                      <td className="p-3">{s.date}</td>
                      <td className="p-3">{s.product}</td>
                      <td className="p-3">{s.quantity}</td>
                      <td className="p-3">{s.customer || "General"}</td>
                      <td className="p-3">{s.payment}</td>
                      <td className="p-3">{money(s.total)}</td>
                      <td className="p-3 text-green-700">{money(s.profit)}</td>
                      <td className="p-3">
                        <button onClick={() => deleteSale(s.id)} className="text-red-600" title="Eliminar venta">
                          <Trash2 size={18} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {sales.length === 0 && <p className="text-slate-400 p-4">No hay ventas registradas.</p>}
            </div>
          </>
        )}

        {page === "Compras" && (
          <>
            {heading("Compras", "Actualiza tu mercancía y costos.")}

            <form onSubmit={addPurchase} className="bg-white p-6 rounded-xl grid sm:grid-cols-2 gap-4 mb-6">
              <h3 className="font-bold sm:col-span-2">Nueva compra</h3>

              <select className={input} value={buyProduct} onChange={e => setBuyProduct(e.target.value)} required>
                <option value="">Selecciona un producto</option>
                {products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>

              <input className={input} type="number" min="1" placeholder="Cantidad comprada" value={buyQuantity} onChange={e => setBuyQuantity(e.target.value)} required />
              <input className={input} type="number" min="0" placeholder="Costo unitario COP" value={buyCost} onChange={e => setBuyCost(e.target.value)} required />

              <button className={button}><Plus /> Registrar compra</button>
            </form>

            <div className="bg-white p-6 rounded-xl">
              <h3 className="font-bold mb-4">Historial de compras</h3>
              {purchases.map(p => (
                <div key={p.id} className="border-b py-3 flex justify-between items-center gap-3">
                  <span>{p.product} × {p.quantity} · {p.date} · {money(p.total)}</span>
                  <button onClick={() => deletePurchase(p.id)} className="text-red-600">
                    <Trash2 size={18} />
                  </button>
                </div>
              ))}
              {purchases.length === 0 && <p className="text-slate-400">No hay compras registradas.</p>}
            </div>
          </>
        )}

        {page === "Ganancias" && (
          <>
            {heading("Ganancias", "Consulta tus utilidades por ventas.")}
            <div className="grid sm:grid-cols-2 gap-4 mb-6">
              <div className="bg-white rounded-xl p-6">
                <p className="text-slate-500">Total vendido</p>
                <h3 className="text-2xl font-bold text-[#173B63] mt-3">{money(totalSales)}</h3>
              </div>
              <div className="bg-white rounded-xl p-6">
                <p className="text-slate-500">Ganancia bruta</p>
                <h3 className="text-2xl font-bold text-green-700 mt-3">{money(totalProfit)}</h3>
              </div>
            </div>

            <div className="bg-white p-6 rounded-xl">
              <h3 className="font-bold mb-4">Detalle de ganancias</h3>
              {sales.map(s => (
                <div key={s.id} className="flex justify-between border-b py-3">
                  <span>{s.product} × {s.quantity}</span>
                  <b className="text-green-700">{money(s.profit)}</b>
                </div>
              ))}
              {sales.length === 0 && <p className="text-slate-400">No hay ganancias todavía.</p>}
            </div>
          </>
        )}

        {page === "Clientes" && (
          <>
            {heading("Clientes", "Administra tus compradores.")}

            <form onSubmit={addClient} className="bg-white p-6 rounded-xl flex flex-col sm:flex-row gap-3 mb-6">
              <input className={input} placeholder="Nombre del cliente" value={newCustomer} onChange={e => setNewCustomer(e.target.value)} required />
              <button className={button}><Plus /> Agregar cliente</button>
            </form>

            <div className="bg-white rounded-xl p-6">
              {customers.map(c => (
                <div key={c} className="border-b py-3 flex justify-between items-center">
                  <span>{c}</span>
                  <button onClick={() => deleteClient(c)} className="text-red-600">
                    <Trash2 size={18} />
                  </button>
                </div>
              ))}
              {customers.length === 0 && <p className="text-slate-400">No hay clientes registrados.</p>}
            </div>
          </>
        )}

        {page === "Reportes" && (
          <>
            {heading("Reportes", "Consulta y descarga tus resultados.")}
            <div className="bg-white p-6 rounded-xl">
              <p className="mb-3">Total vendido: <b>{money(totalSales)}</b></p>
              <p className="mb-5">Ganancias: <b className="text-green-700">{money(totalProfit)}</b></p>
              <button onClick={exportReport} className={button}>
                <Download /> Descargar reporte CSV
              </button>
            </div>
          </>
        )}

      </section>
    </main>
  );
}
