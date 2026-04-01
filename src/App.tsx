/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  LayoutDashboard, 
  Package, 
  Users, 
  ShoppingCart, 
  LogOut, 
  Plus, 
  Search, 
  CreditCard, 
  CheckCircle2, 
  ChevronRight,
  ClipboardList,
  Store,
  Trash2,
  X,
  Star
} from 'lucide-react';
import { Button, Input, Card, Modal, Select } from './components/UI';
import { MOCK_PRODUCTS, MOCK_CLIENTS, MOCK_ORDERS } from './data';
import { User, Product, Client, Order, OrderItem } from './types';
import { cn } from './lib/utils';
import { PRODUCT_CATEGORIES } from './constants';

import { Chatbot } from './components/Chatbot';

// Landing Page Product Card
const LandingProductCard: React.FC<{ product: Product }> = ({ product }) => {
  return (
    <Card className="group overflow-hidden border-none shadow-sm hover:shadow-xl transition-all duration-300">
      <div className="relative aspect-[4/3] overflow-hidden">
        <img 
          src={product.image} 
          alt={product.name} 
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
        />
        {product.isOnSale && (
          <div className="absolute top-3 left-3 bg-red-500 text-white text-[10px] font-bold px-2 py-1 rounded-full shadow-lg">
            OFERTA
          </div>
        )}
        {product.isNew && (
          <div className="absolute top-3 right-3 bg-indigo-600 text-white text-[10px] font-bold px-2 py-1 rounded-full shadow-lg">
            NUEVO
          </div>
        )}
      </div>
      <div className="p-5">
        <div className="flex justify-between items-start mb-2">
          <h4 className="font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">{product.name}</h4>
        </div>
        <div className="flex items-center gap-2 mb-4">
          {product.isOnSale ? (
            <>
              <span className="text-indigo-600 font-bold">${product.salePrice?.toFixed(2)}</span>
              <span className="text-slate-400 text-xs line-through">${product.price.toFixed(2)}</span>
            </>
          ) : (
            <span className="text-indigo-600 font-bold">${product.price.toFixed(2)}</span>
          )}
        </div>
        <p className="text-xs text-slate-500 line-clamp-2 mb-4">{product.description}</p>
        <div className="flex items-center justify-between pt-4 border-t border-slate-50">
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{product.category}</span>
          <div className="flex items-center gap-1 text-amber-400">
            <Star size={12} fill="currentColor" />
            <span className="text-[10px] text-slate-600 font-bold">4.8</span>
          </div>
        </div>
      </div>
    </Card>
  );
}

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [view, setView] = useState<'landing' | 'login' | 'dashboard' | 'products' | 'clients' | 'orders' | 'store' | 'cart' | 'my-orders'>('landing');
  const [products, setProducts] = useState<Product[]>(MOCK_PRODUCTS);
  const [clients] = useState<Client[]>(MOCK_CLIENTS);
  const [orders, setOrders] = useState<Order[]>(MOCK_ORDERS);
  const [cart, setCart] = useState<OrderItem[]>([]);
  const [productQuantities, setProductQuantities] = useState<Record<string, number>>({});
  
  // Login State
  const [loginForm, setLoginForm] = useState({ username: '', password: '' });
  const [loginError, setLoginError] = useState('');

  // Admin Modal States
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // Checkout States
  const [isCheckoutModalOpen, setIsCheckoutModalOpen] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'credit' | 'debit'>('credit');
  const [cardDetails, setCardDetails] = useState({ number: '', name: '', expiry: '', cvv: '' });
  const [isPaymentConfirmed, setIsPaymentConfirmed] = useState(false);
  const [lastOrder, setLastOrder] = useState<Order | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (loginForm.username === 'admin' && loginForm.password === 'admin') {
      const adminUser: User = { id: '1', username: 'admin', role: 'admin', name: 'Administrator' };
      setUser(adminUser);
      changeView('dashboard');
    } else if (loginForm.username === 'user' && loginForm.password === 'user') {
      const generalUser: User = { id: '2', username: 'user', role: 'user', name: 'General User' };
      setUser(generalUser);
      changeView('store');
    } else {
      setLoginError('Usuario o contraseña incorrectos');
    }
  };

  const handleLogout = () => {
    setUser(null);
    setView('landing');
    setCart([]);
    setProductQuantities({});
    setSelectedCategory('All');
    setLoginForm({ username: '', password: '' });
    setCardDetails({ number: '', name: '', expiry: '', cvv: '' });
  };

  const changeView = (newView: typeof view) => {
    setView(newView);
    setSelectedCategory('All');
  };

  const addToCart = (product: Product) => {
    const quantity = productQuantities[product.id] || 1;
    const existingInCart = cart.find(item => item.productId === product.id)?.quantity || 0;
    
    if (product.stock < (existingInCart + quantity)) {
      // We'll show a more subtle feedback if possible, but for now just return or alert
      return;
    }
    
    setCart(prev => {
      const existing = prev.find(item => item.productId === product.id);
      if (existing) {
        return prev.map(item => 
          item.productId === product.id 
            ? { ...item, quantity: item.quantity + quantity } 
            : item
        );
      }
      return [...prev, { productId: product.id, productName: product.name, quantity, price: product.price }];
    });
    
    // Reset quantity selection for this product
    setProductQuantities(prev => ({ ...prev, [product.id]: 1 }));
  };

  const removeFromCart = (productId: string) => {
    setCart(prev => prev.filter(i => i.productId !== productId));
  };

  const cartTotal = useMemo(() => cart.reduce((sum, item) => sum + (item.price * item.quantity), 0), [cart]);

  const handleProcessPayment = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Reduce stock for each item in cart upon successful payment
    setProducts(prev => prev.map(p => {
      const cartItem = cart.find(item => item.productId === p.id);
      if (cartItem) {
        return { ...p, stock: Math.max(0, p.stock - cartItem.quantity) };
      }
      return p;
    }));

    const newOrder: Order = {
      id: `ORD-${Math.floor(Math.random() * 10000)}`,
      clientId: user?.id || 'guest',
      clientName: user?.name || 'Guest',
      items: [...cart],
      total: cartTotal,
      status: 'paid',
      date: new Date().toISOString(),
      paymentMethod: `${paymentMethod === 'credit' ? 'Tarjeta de Crédito' : 'Tarjeta de Débito'} (**** ${cardDetails.number.slice(-4)})`
    };
    setOrders(prev => [newOrder, ...prev]);
    setLastOrder(newOrder);
    setIsPaymentConfirmed(true);
    setCart([]);
  };

  const handleAddProduct = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const newProduct: Product = {
      id: editingProduct?.id || Math.random().toString(36).substr(2, 9),
      name: formData.get('name') as string,
      description: formData.get('description') as string,
      price: parseFloat(formData.get('price') as string),
      stock: parseInt(formData.get('stock') as string),
      category: formData.get('category') as string,
      image: `https://picsum.photos/seed/${formData.get('name')}/400/300`
    };

    if (editingProduct) {
      setProducts(prev => prev.map(p => p.id === editingProduct.id ? newProduct : p));
    } else {
      setProducts(prev => [...prev, newProduct]);
    }
    setIsProductModalOpen(false);
    setEditingProduct(null);
  };

  const userOrders = useMemo(() => orders.filter(o => o.clientId === user?.id), [orders, user]);

  if (view === 'landing') {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col">
        {/* Header */}
        <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-indigo-600 text-white rounded-xl flex items-center justify-center shadow-lg shadow-indigo-200">
                <LayoutDashboard size={24} />
              </div>
              <div>
                <h1 className="text-xl font-bold text-slate-900 tracking-tight">Analyticals Force</h1>
                <p className="text-[10px] text-slate-400 font-medium uppercase tracking-widest">Store & Solutions</p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <Button variant="ghost" className="text-slate-600 hover:text-indigo-600" onClick={() => setView('login')}>
                Iniciar Sesión
              </Button>
              <Button className="hidden sm:flex" onClick={() => setView('login')}>
                Comenzar Ahora
              </Button>
            </div>
          </div>
          
          {/* Sub-header sections */}
          <div className="bg-slate-50 border-b border-slate-200 overflow-x-auto">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-12 flex items-center gap-8 text-xs font-bold text-slate-500 uppercase tracking-wider whitespace-nowrap">
              {PRODUCT_CATEGORIES.filter(c => c.value !== 'All').map(category => (
                <button key={category.value} className="hover:text-indigo-600 transition-colors">
                  {category.label}
                </button>
              ))}
            </div>
          </div>
        </header>

        {/* Hero Section */}
        <section className="relative bg-slate-900 py-24 overflow-hidden">
          <div className="absolute inset-0 opacity-20">
            <div className="absolute inset-0 bg-gradient-to-br from-indigo-500 to-purple-600" />
            <div className="absolute top-0 left-0 w-full h-full bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]" />
          </div>
          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <h2 className="text-4xl md:text-6xl font-extrabold text-white mb-6 leading-tight">
                Potencia tu Análisis con <br />
                <span className="text-indigo-400">Analyticals Force</span>
              </h2>
              <p className="text-xl text-slate-300 max-w-2xl mx-auto mb-10 leading-relaxed">
                Encuentra los mejores equipos y herramientas tecnológicas diseñadas para llevar tu productividad y análisis de datos al siguiente nivel.
              </p>
              <div className="flex flex-wrap justify-center gap-4">
                <Button size="lg" className="px-8" onClick={() => setView('login')}>
                  Explorar Catálogo
                </Button>
                <Button size="lg" variant="ghost" className="text-white border border-white/20 hover:bg-white/10 px-8">
                  Saber Más
                </Button>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Content */}
        <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 space-y-24">
          {/* Suggested Products */}
          <section>
            <div className="flex items-center gap-4 mb-10">
              <h3 className="text-2xl font-bold text-slate-900">Productos Sugeridos</h3>
              <div className="h-px flex-1 bg-slate-200" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {products.filter(p => p.isSuggested).map(product => (
                <LandingProductCard key={product.id} product={product} />
              ))}
            </div>
          </section>

          {/* New Products */}
          <section>
            <div className="flex items-center gap-4 mb-10">
              <h3 className="text-2xl font-bold text-slate-900">Novedades</h3>
              <div className="h-px flex-1 bg-slate-200" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {products.filter(p => p.isNew).map(product => (
                <LandingProductCard key={product.id} product={product} />
              ))}
            </div>
          </section>

          {/* Offers */}
          <section className="bg-indigo-50 -mx-4 sm:-mx-6 lg:-mx-8 px-4 sm:px-6 lg:px-8 py-20 rounded-3xl">
            <div className="max-w-7xl mx-auto">
              <div className="flex items-center gap-4 mb-10">
                <h3 className="text-2xl font-bold text-slate-900">Ofertas Especiales</h3>
                <div className="h-px flex-1 bg-indigo-200" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                {products.filter(p => p.isOnSale).map(product => (
                  <LandingProductCard key={product.id} product={product} />
                ))}
              </div>
            </div>
          </section>
        </main>

        {/* Footer */}
        <footer className="bg-white border-t border-slate-200 py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
              <div className="col-span-1 md:col-span-2">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-8 h-8 bg-indigo-600 text-white rounded-lg flex items-center justify-center">
                    <LayoutDashboard size={18} />
                  </div>
                  <span className="font-bold text-xl text-slate-900">Analyticals Force</span>
                </div>
                <p className="text-slate-500 max-w-sm">
                  Líderes en soluciones tecnológicas para el análisis de datos y productividad empresarial. Innovación al alcance de tu mano.
                </p>
              </div>
              <div>
                <h4 className="font-bold text-slate-900 mb-6 uppercase text-xs tracking-widest">Tienda</h4>
                <ul className="space-y-4 text-sm text-slate-500">
                  <li><button className="hover:text-indigo-600">Productos</button></li>
                  <li><button className="hover:text-indigo-600">Categorías</button></li>
                  <li><button className="hover:text-indigo-600">Ofertas</button></li>
                </ul>
              </div>
              <div>
                <h4 className="font-bold text-slate-900 mb-6 uppercase text-xs tracking-widest">Soporte</h4>
                <ul className="space-y-4 text-sm text-slate-500">
                  <li><button className="hover:text-indigo-600">Contacto</button></li>
                  <li><button className="hover:text-indigo-600">Envíos</button></li>
                  <li><button className="hover:text-indigo-600">Garantía</button></li>
                </ul>
              </div>
            </div>
            <div className="pt-8 border-t border-slate-100 text-center text-slate-400 text-xs">
              <p>© 2026 Analyticals Force. Todos los derechos reservados. Diseñado para la excelencia.</p>
            </div>
          </div>
        </footer>
        <Chatbot />
      </div>
    );
  }

  if (view === 'login') {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md"
        >
          <Card className="p-8">
            <div className="text-center mb-8">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-indigo-100 text-indigo-600 rounded-2xl mb-4">
                <LayoutDashboard size={32} />
              </div>
              <h1 className="text-2xl font-bold text-slate-900">Analyticals Force</h1>
              <p className="text-slate-500">Inicia sesión para continuar</p>
            </div>

            <form onSubmit={handleLogin} className="space-y-4">
              <Input 
                label="Usuario" 
                placeholder="admin o user"
                value={loginForm.username}
                onChange={e => setLoginForm(prev => ({ ...prev, username: e.target.value }))}
                required
              />
              <Input 
                label="Contraseña" 
                type="password"
                placeholder="••••••••"
                value={loginForm.password}
                onChange={e => setLoginForm(prev => ({ ...prev, password: e.target.value }))}
                required
              />
              {loginError && <p className="text-sm text-red-500 text-center">{loginError}</p>}
              <Button type="submit" className="w-full" size="lg">
                Entrar
              </Button>
            </form>

            <div className="mt-6 pt-6 border-t border-slate-100">
              <Button variant="ghost" className="w-full text-slate-500" onClick={() => setView('landing')}>
                Volver al Inicio
              </Button>
            </div>
          </Card>
        </motion.div>
        <Chatbot />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-900 text-slate-300 flex flex-col hidden md:flex">
        <div className="p-6 flex items-center gap-3 text-white">
          <LayoutDashboard className="text-indigo-400" />
          <span className="font-bold text-lg tracking-tight">Analyticals</span>
        </div>
        
        <nav className="flex-1 px-4 space-y-1">
          {user?.role === 'admin' ? (
            <>
              <SidebarItem 
                icon={<LayoutDashboard size={20} />} 
                label="Dashboard" 
                active={view === 'dashboard'} 
                onClick={() => changeView('dashboard')} 
              />
              <SidebarItem 
                icon={<Package size={20} />} 
                label="Productos" 
                active={view === 'products'} 
                onClick={() => changeView('products')} 
              />
              <SidebarItem 
                icon={<Users size={20} />} 
                label="Clientes" 
                active={view === 'clients'} 
                onClick={() => changeView('clients')} 
              />
              <SidebarItem 
                icon={<ClipboardList size={20} />} 
                label="Pedidos" 
                active={view === 'orders'} 
                onClick={() => changeView('orders')} 
              />
            </>
          ) : (
            <>
              <SidebarItem 
                icon={<Store size={20} />} 
                label="Tienda" 
                active={view === 'store'} 
                onClick={() => changeView('store')} 
              />
              <SidebarItem 
                icon={<ClipboardList size={20} />} 
                label="Mis Pedidos" 
                active={view === 'my-orders'} 
                onClick={() => changeView('my-orders')} 
              />
              <SidebarItem 
                icon={<ShoppingCart size={20} />} 
                label="Mi Carrito" 
                active={view === 'cart'} 
                onClick={() => changeView('cart')} 
                badge={cart.length > 0 ? cart.length : undefined}
              />
            </>
          )}
        </nav>

        <div className="p-4 border-t border-slate-800">
          <div className="flex items-center gap-3 mb-4 px-2">
            <div className="w-8 h-8 rounded-full bg-indigo-500 flex items-center justify-center text-white text-xs font-bold">
              {user?.username[0].toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-white truncate">{user?.name}</p>
              <p className="text-xs text-slate-500 truncate capitalize">{user?.role}</p>
            </div>
          </div>
          <Button variant="ghost" className="w-full justify-start text-slate-400 hover:text-white hover:bg-slate-800" onClick={handleLogout}>
            <LogOut size={18} className="mr-2" />
            Cerrar Sesión
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-8">
          <h2 className="text-xl font-semibold text-slate-800 capitalize">
            {view === 'dashboard' ? 'Panel de Control' : 
             view === 'products' ? 'Gestión de Productos' :
             view === 'clients' ? 'Directorio de Clientes' :
             view === 'orders' ? 'Historial de Pedidos' :
             view === 'store' ? 'Catálogo de Productos' : 
             view === 'my-orders' ? 'Mis Pedidos' : 'Carrito de Compras'}
          </h2>
          
          <div className="flex items-center gap-4">
            {user?.role === 'user' && view !== 'cart' && (
              <Button variant="outline" className="relative" onClick={() => changeView('cart')}>
                <ShoppingCart size={18} className="mr-2" />
                Carrito
                {cart.length > 0 && (
                  <span className="absolute -top-2 -right-2 bg-indigo-600 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                    {cart.length}
                  </span>
                )}
              </Button>
            )}
            <div className="md:hidden">
              <Button variant="ghost" size="sm" onClick={handleLogout}>
                <LogOut size={18} />
              </Button>
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={view}
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.2 }}
            >
              {/* ADMIN VIEWS */}
              {view === 'dashboard' && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  <StatCard title="Ventas Totales" value={`$${orders.reduce((s, o) => s + o.total, 0).toFixed(2)}`} icon={<CreditCard />} color="bg-blue-500" />
                  <StatCard title="Productos" value={products.length.toString()} icon={<Package />} color="bg-indigo-500" />
                  <StatCard title="Clientes" value={clients.length.toString()} icon={<Users />} color="bg-emerald-500" />
                  <StatCard title="Pedidos" value={orders.length.toString()} icon={<ClipboardList />} color="bg-amber-500" />
                </div>
              )}

              {view === 'products' && (
                <div className="space-y-6">
                  <div className="flex justify-between items-center gap-4">
                    <div className="flex items-center gap-4 flex-1">
                      <div className="relative w-72">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                        <input 
                          type="text" 
                          placeholder="Buscar productos..." 
                          className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                      </div>
                      <div className="w-48">
                        <Select 
                          options={PRODUCT_CATEGORIES} 
                          value={selectedCategory} 
                          onChange={(e) => setSelectedCategory(e.target.value)} 
                        />
                      </div>
                    </div>
                    <Button onClick={() => { setEditingProduct(null); setIsProductModalOpen(true); }}>
                      <Plus size={18} className="mr-2" />
                      Nuevo Producto
                    </Button>
                  </div>

                  <Card>
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-slate-50 border-b border-slate-200">
                          <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Producto</th>
                          <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Categoría</th>
                          <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Precio</th>
                          <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Stock</th>
                          <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Acciones</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {products
                          .filter(p => selectedCategory === 'All' || p.category === selectedCategory)
                          .map(product => (
                            <tr key={product.id} className="hover:bg-slate-50 transition-colors">
                            <td className="px-6 py-4">
                              <div className="flex items-center gap-3">
                                <img src={product.image} alt="" className="w-10 h-10 rounded-lg object-cover" />
                                <div>
                                  <p className="font-medium text-slate-900">{product.name}</p>
                                  <p className="text-xs text-slate-500 truncate max-w-[200px]">{product.description}</p>
                                </div>
                              </div>
                            </td>
                            <td className="px-6 py-4 text-sm text-slate-600">{product.category}</td>
                            <td className="px-6 py-4 text-sm font-medium text-slate-900">${product.price.toFixed(2)}</td>
                            <td className="px-6 py-4">
                              <span className={cn(
                                "px-2 py-1 rounded-full text-xs font-medium",
                                product.stock < 5 ? "bg-red-100 text-red-700" : "bg-emerald-100 text-emerald-700"
                              )}>
                                {product.stock} unidades
                              </span>
                            </td>
                            <td className="px-6 py-4">
                              <Button variant="ghost" size="sm" onClick={() => { setEditingProduct(product); setIsProductModalOpen(true); }}>
                                Editar
                              </Button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </Card>
                </div>
              )}

              {view === 'clients' && (
                <Card>
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200">
                        <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Nombre</th>
                        <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Email</th>
                        <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Teléfono</th>
                        <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Dirección</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {clients.map(client => (
                        <tr key={client.id} className="hover:bg-slate-50 transition-colors">
                          <td className="px-6 py-4 font-medium text-slate-900">{client.name}</td>
                          <td className="px-6 py-4 text-sm text-slate-600">{client.email}</td>
                          <td className="px-6 py-4 text-sm text-slate-600">{client.phone}</td>
                          <td className="px-6 py-4 text-sm text-slate-600">{client.address}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </Card>
              )}

              {view === 'orders' && (
                <Card>
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200">
                        <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase">ID Pedido</th>
                        <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Cliente</th>
                        <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Fecha</th>
                        <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Total</th>
                        <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Estado</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {orders.map(order => (
                        <tr key={order.id} className="hover:bg-slate-50 transition-colors">
                          <td className="px-6 py-4 font-mono text-xs font-bold text-indigo-600">{order.id}</td>
                          <td className="px-6 py-4 text-sm text-slate-900">{order.clientName}</td>
                          <td className="px-6 py-4 text-sm text-slate-600">{new Date(order.date).toLocaleDateString()}</td>
                          <td className="px-6 py-4 text-sm font-bold text-slate-900">${order.total.toFixed(2)}</td>
                          <td className="px-6 py-4">
                            <span className={cn(
                              "px-2 py-1 rounded-full text-[10px] font-bold uppercase",
                              order.status === 'paid' ? "bg-blue-100 text-blue-700" : "bg-emerald-100 text-emerald-700"
                            )}>
                              {order.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </Card>
              )}

              {/* USER VIEWS */}
              {view === 'store' && (
                <div className="space-y-6">
                  <div className="flex flex-wrap gap-2">
                    {PRODUCT_CATEGORIES.map(cat => (
                      <button
                        key={cat.value}
                        onClick={() => setSelectedCategory(cat.value)}
                        className={cn(
                          "px-4 py-2 rounded-full text-xs font-bold transition-all",
                          selectedCategory === cat.value 
                            ? "bg-indigo-600 text-white shadow-md" 
                            : "bg-white text-slate-600 border border-slate-200 hover:border-indigo-300"
                        )}
                      >
                        {cat.label}
                      </button>
                    ))}
                  </div>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {products
                      .filter(p => selectedCategory === 'All' || p.category === selectedCategory)
                      .map(product => (
                        <Card key={product.id} className="group">
                      <div className="relative aspect-[4/3] overflow-hidden">
                        <img 
                          src={product.image} 
                          alt={product.name} 
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        {product.stock <= 0 && (
                          <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                            <span className="text-white font-bold uppercase tracking-widest text-xs">Sin Stock</span>
                          </div>
                        )}
                      </div>
                      <div className="p-4">
                        <div className="flex justify-between items-start mb-2">
                          <h3 className="font-bold text-slate-900">{product.name}</h3>
                          <span className="text-indigo-600 font-bold">${product.price.toFixed(2)}</span>
                        </div>
                        <p className="text-xs text-slate-500 mb-4 line-clamp-2">{product.description}</p>
                        <div className="flex flex-col gap-3">
                          <div className="flex items-center justify-between">
                            <div className="flex flex-col">
                              <span className="text-[10px] text-slate-400 uppercase font-bold">{product.category}</span>
                              <span className={`text-[10px] font-bold ${product.stock < 5 ? 'text-red-500' : 'text-indigo-500'}`}>
                                Stock: {product.stock}
                              </span>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="text-[10px] text-slate-500 font-medium">Cant:</span>
                              <input 
                                type="text" 
                                value={productQuantities[product.id] === undefined ? '1' : productQuantities[product.id]}
                                onChange={(e) => {
                                  const val = e.target.value;
                                  if (val === '' || /^\d+$/.test(val)) {
                                    setProductQuantities(prev => ({ ...prev, [product.id]: val === '' ? 0 : parseInt(val) }));
                                  }
                                }}
                                className="w-12 h-8 text-center text-xs border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                disabled={product.stock <= 0}
                              />
                            </div>
                          </div>
                          <Button 
                            size="sm" 
                            className="w-full"
                            disabled={product.stock <= 0 || (productQuantities[product.id] || 1) <= 0 || (productQuantities[product.id] || 1) > product.stock}
                            onClick={() => addToCart(product)}
                          >
                            <Plus size={14} className="mr-1" />
                            {product.stock <= 0 ? 'Agotado' : 'Agregar al Carrito'}
                          </Button>
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              </div>
            )}

              {view === 'my-orders' && (
                <div className="space-y-8">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-4">
                      <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                        <div className="w-2 h-2 bg-blue-500 rounded-full" />
                        Pedidos Vigentes
                      </h3>
                      {userOrders.filter(o => o.status !== 'delivered').length === 0 ? (
                        <p className="text-sm text-slate-500 italic">No tienes pedidos vigentes.</p>
                      ) : (
                        userOrders.filter(o => o.status !== 'delivered').map(order => (
                          <OrderCard key={order.id} order={order} />
                        ))
                      )}
                    </div>
                    <div className="space-y-4">
                      <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                        <div className="w-2 h-2 bg-emerald-500 rounded-full" />
                        Pedidos Entregados
                      </h3>
                      {userOrders.filter(o => o.status === 'delivered').length === 0 ? (
                        <p className="text-sm text-slate-500 italic">No tienes pedidos entregados.</p>
                      ) : (
                        userOrders.filter(o => o.status === 'delivered').map(order => (
                          <OrderCard key={order.id} order={order} />
                        ))
                      )}
                    </div>
                  </div>
                </div>
              )}

              {view === 'cart' && (
                <div className="max-w-4xl mx-auto">
                  {cart.length === 0 ? (
                    <div className="text-center py-20">
                      <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-6 text-slate-400">
                        <ShoppingCart size={40} />
                      </div>
                      <h3 className="text-xl font-bold text-slate-900 mb-2">Tu carrito está vacío</h3>
                      <p className="text-slate-500 mb-8">Parece que aún no has seleccionado ningún producto.</p>
                      <Button onClick={() => changeView('store')}>Ir a la tienda</Button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                      <div className="lg:col-span-2 space-y-4">
                        {cart.map(item => (
                          <Card key={item.productId} className="p-4 flex items-center gap-4">
                            <img 
                              src={products.find(p => p.id === item.productId)?.image} 
                              alt="" 
                              className="w-16 h-16 rounded-lg object-cover"
                            />
                            <div className="flex-1">
                              <h4 className="font-bold text-slate-900">{item.productName}</h4>
                              <p className="text-sm text-slate-500">${item.price.toFixed(2)} x {item.quantity}</p>
                            </div>
                            <div className="text-right">
                              <p className="font-bold text-slate-900 mb-2">${(item.price * item.quantity).toFixed(2)}</p>
                              <button 
                                onClick={() => removeFromCart(item.productId)}
                                className="text-red-500 hover:text-red-700 transition-colors"
                              >
                                <Trash2 size={18} />
                              </button>
                            </div>
                          </Card>
                        ))}
                      </div>
                      
                      <div className="space-y-6">
                        <Card className="p-6">
                          <h3 className="text-lg font-bold text-slate-900 mb-4">Resumen de Compra</h3>
                          <div className="space-y-2 mb-6">
                            <div className="flex justify-between text-slate-600">
                              <span>Subtotal</span>
                              <span>${cartTotal.toFixed(2)}</span>
                            </div>
                            <div className="flex justify-between text-slate-600">
                              <span>Envío</span>
                              <span className="text-emerald-600 font-medium">Gratis</span>
                            </div>
                            <div className="pt-4 border-t border-slate-100 flex justify-between text-lg font-bold text-slate-900">
                              <span>Total</span>
                              <span>${cartTotal.toFixed(2)}</span>
                            </div>
                          </div>
                          <Button className="w-full" size="lg" onClick={() => setIsCheckoutModalOpen(true)}>
                            Proceder al Pago
                          </Button>
                        </Card>
                        <Button variant="ghost" className="w-full" onClick={() => changeView('store')}>
                          Continuar Comprando
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>

      {/* MODALS */}
      
      {/* Admin Product Modal */}
      <Modal 
        isOpen={isProductModalOpen} 
        onClose={() => setIsProductModalOpen(false)} 
        title={editingProduct ? "Editar Producto" : "Nuevo Producto"}
      >
        <form onSubmit={handleAddProduct} className="space-y-4">
          <Input label="Nombre del Producto" name="name" defaultValue={editingProduct?.name} required />
          <Input label="Descripción" name="description" defaultValue={editingProduct?.description} required />
          <div className="grid grid-cols-2 gap-4">
            <Input label="Precio" name="price" type="number" step="0.01" defaultValue={editingProduct?.price} required />
            <Input label="Stock" name="stock" type="number" defaultValue={editingProduct?.stock} required />
          </div>
          <Select 
            label="Categoría" 
            name="category" 
            defaultValue={editingProduct?.category || PRODUCT_CATEGORIES[0].value} 
            options={PRODUCT_CATEGORIES}
            required 
          />
          <div className="pt-4 flex gap-3">
            <Button type="button" variant="outline" className="flex-1" onClick={() => setIsProductModalOpen(false)}>Cancelar</Button>
            <Button type="submit" className="flex-1">Guardar</Button>
          </div>
        </form>
      </Modal>

      {/* Checkout Modal */}
      <Modal 
        isOpen={isCheckoutModalOpen} 
        onClose={() => {
          setIsCheckoutModalOpen(false);
          setIsPaymentConfirmed(false);
        }} 
        title={isPaymentConfirmed ? "¡Pago Exitoso!" : "Finalizar Compra"}
      >
        {!isPaymentConfirmed ? (
          <form onSubmit={handleProcessPayment} className="space-y-6">
            <div className="space-y-3">
              <p className="text-sm font-medium text-slate-700">Método de Pago</p>
              <div className="grid grid-cols-2 gap-3">
                <button 
                  type="button"
                  onClick={() => setPaymentMethod('credit')}
                  className={cn(
                    "p-4 rounded-xl border-2 transition-all flex flex-col items-center gap-2",
                    paymentMethod === 'credit' ? "border-indigo-600 bg-indigo-50 text-indigo-600" : "border-slate-100 hover:border-slate-200 text-slate-500"
                  )}
                >
                  <CreditCard size={24} />
                  <span className="text-xs font-bold">Crédito</span>
                </button>
                <button 
                  type="button"
                  onClick={() => setPaymentMethod('debit')}
                  className={cn(
                    "p-4 rounded-xl border-2 transition-all flex flex-col items-center gap-2",
                    paymentMethod === 'debit' ? "border-indigo-600 bg-indigo-50 text-indigo-600" : "border-slate-100 hover:border-slate-200 text-slate-500"
                  )}
                >
                  <CreditCard size={24} />
                  <span className="text-xs font-bold">Débito</span>
                </button>
              </div>
            </div>

            <div className="space-y-4">
              <p className="text-sm font-medium text-slate-700">Datos de la Tarjeta</p>
              <Input 
                label="Número de Tarjeta" 
                placeholder="0000 0000 0000 0000" 
                maxLength={19}
                value={cardDetails.number}
                onChange={e => {
                  const val = e.target.value.replace(/\D/g, '');
                  const formatted = val.replace(/(\d{4})(?=\d)/g, '$1 ').trim();
                  setCardDetails(prev => ({ ...prev, number: formatted }));
                }}
                required 
              />
              <Input 
                label="Nombre en la Tarjeta" 
                placeholder="EJ. JUAN PEREZ" 
                value={cardDetails.name}
                onChange={e => setCardDetails(prev => ({ ...prev, name: e.target.value.toUpperCase() }))}
                required 
              />
              <div className="grid grid-cols-2 gap-4">
                <Input 
                  label="Vencimiento" 
                  placeholder="MM/YY" 
                  maxLength={5}
                  value={cardDetails.expiry}
                  onChange={e => {
                    let val = e.target.value.replace(/\D/g, '');
                    if (val.length > 2) {
                      val = val.slice(0, 2) + '/' + val.slice(2, 4);
                    }
                    setCardDetails(prev => ({ ...prev, expiry: val }));
                  }}
                  required 
                />
                <Input 
                  label="CVV" 
                  type="password" 
                  placeholder="***" 
                  maxLength={3}
                  value={cardDetails.cvv}
                  onChange={e => setCardDetails(prev => ({ ...prev, cvv: e.target.value }))}
                  required 
                />
              </div>
            </div>

            <div className="bg-slate-50 p-4 rounded-xl space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-slate-500">Total a pagar:</span>
                <span className="font-bold text-slate-900">${cartTotal.toFixed(2)}</span>
              </div>
            </div>

            <div className="space-y-3">
              <p className="text-xs text-slate-400 text-center">Al hacer clic en confirmar, aceptas realizar el cargo a tu tarjeta seleccionada.</p>
              <Button type="submit" className="w-full" size="lg">
                Confirmar y Pagar
              </Button>
            </div>
          </form>
        ) : (
          <div className="text-center space-y-6">
            <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
              <CheckCircle2 size={32} />
            </div>
            <div>
              <h4 className="text-xl font-bold text-slate-900">¡Gracias por tu compra!</h4>
              <p className="text-slate-500 text-sm">Tu pedido ha sido procesado correctamente.</p>
            </div>

            {/* Invoice Preview */}
            <div className="border-2 border-dashed border-slate-200 rounded-xl p-6 text-left space-y-4 bg-slate-50/50">
              <div className="flex justify-between items-start">
                <div>
                  <h5 className="font-bold text-slate-900">FACTURA</h5>
                  <p className="text-[10px] text-slate-400 font-mono">{lastOrder?.id}</p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] font-bold text-slate-900 uppercase">Analyticals Force</p>
                  <p className="text-[10px] text-slate-400">{new Date().toLocaleDateString()}</p>
                </div>
              </div>
              
              <div className="space-y-2">
                {lastOrder?.items.map((item, idx) => (
                  <div key={idx} className="flex justify-between text-xs">
                    <span className="text-slate-600">{item.productName} x{item.quantity}</span>
                    <span className="font-medium text-slate-900">${(item.price * item.quantity).toFixed(2)}</span>
                  </div>
                ))}
              </div>

              <div className="pt-3 border-t border-slate-200 flex justify-between font-bold text-slate-900">
                <span>TOTAL</span>
                <span>${lastOrder?.total.toFixed(2)}</span>
              </div>
              
              <div className="text-[10px] text-slate-400 text-center pt-2">
                Pago realizado con {lastOrder?.paymentMethod}
              </div>
            </div>

            <Button className="w-full" onClick={() => {
              setIsCheckoutModalOpen(false);
              setIsPaymentConfirmed(false);
              changeView('my-orders');
            }}>
              Ver Mis Pedidos
            </Button>
          </div>
        )}
      </Modal>
      <Chatbot />
    </div>
  );
}

function OrderCard({ order, ...props }: { order: Order } & React.HTMLAttributes<HTMLDivElement>) {
  return (
    <Card className="p-4 space-y-3" {...props}>
      <div className="flex justify-between items-start">
        <div>
          <p className="text-xs font-bold text-indigo-600 font-mono">{order.id}</p>
          <p className="text-[10px] text-slate-400">{new Date(order.date).toLocaleDateString()}</p>
        </div>
        <span className={cn(
          "px-2 py-0.5 rounded-full text-[10px] font-bold uppercase",
          order.status === 'delivered' ? "bg-emerald-100 text-emerald-700" : "bg-blue-100 text-blue-700"
        )}>
          {order.status === 'delivered' ? 'Entregado' : 'Vigente'}
        </span>
      </div>
      <div className="space-y-1">
        {order.items.map((item, idx) => (
          <div key={idx} className="flex justify-between text-xs">
            <span className="text-slate-600">{item.productName} x{item.quantity}</span>
            <span className="text-slate-400">${(item.price * item.quantity).toFixed(2)}</span>
          </div>
        ))}
      </div>
      <div className="pt-2 border-t border-slate-100 flex justify-between items-center">
        <span className="text-xs font-bold text-slate-900">Total</span>
        <span className="text-sm font-bold text-slate-900">${order.total.toFixed(2)}</span>
      </div>
    </Card>
  );
}

function SidebarItem({ icon, label, active, onClick, badge }: { 
  icon: React.ReactNode; 
  label: string; 
  active?: boolean; 
  onClick: () => void;
  badge?: number;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all group relative",
        active 
          ? "bg-indigo-600 text-white shadow-lg shadow-indigo-900/20" 
          : "text-slate-400 hover:text-white hover:bg-slate-800"
      )}
    >
      <span className={cn(active ? "text-white" : "text-slate-500 group-hover:text-indigo-400")}>
        {icon}
      </span>
      {label}
      {badge !== undefined && (
        <span className="ml-auto bg-indigo-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">
          {badge}
        </span>
      )}
      {active && (
        <motion.div 
          layoutId="sidebar-active"
          className="absolute left-0 w-1 h-6 bg-white rounded-r-full"
        />
      )}
    </button>
  );
}

function StatCard({ title, value, icon, color }: { title: string; value: string; icon: React.ReactNode; color: string }) {
  return (
    <Card className="p-6">
      <div className="flex items-center gap-4">
        <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center text-white", color)}>
          {icon}
        </div>
        <div>
          <p className="text-sm font-medium text-slate-500">{title}</p>
          <p className="text-2xl font-bold text-slate-900">{value}</p>
        </div>
      </div>
    </Card>
  );
}
