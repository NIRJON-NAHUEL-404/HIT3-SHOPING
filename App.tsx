
import React, { useState, useEffect } from 'react';
import { HashRouter as Router, Routes, Route, Navigate, Link } from 'react-router-dom';
import { Product, Order, User, AppState, OrderStatus, Notification, CartItem, CategoryDef, Coupon, Banner, Review } from './types.ts';
import Navbar from './Navbar.tsx';
import ProductGrid from './ProductGrid.tsx';
import AdminDashboard from './AdminDashboard.tsx';
import CartDrawer from './CartDrawer.tsx';
import ProfileModal from './ProfileModal.tsx';
import CheckoutView from './CheckoutView.tsx';
import HeroSection from './HeroSection.tsx';
import CategorySelection from './CategorySelection.tsx';
import ProductDetailModal from './ProductDetailModal.tsx';
import Logo from './Logo.tsx';

const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'demo-panjabi-1',
    name: 'Royal Blue Cotton Panjabi',
    price: 1850,
    originalPrice: 2200,
    category: 'Panjabi',
    image: 'https://picsum.photos/seed/panjabi1/800/1000',
    description: 'Premium quality cotton panjabi for any occasion. Comfortable and stylish.',
    variations: [{ size: '40', color: 'Blue', stock: 10 }, { size: '42', color: 'Blue', stock: 5 }],
    rating: 4.8,
    tags: ['new', 'cotton']
  },
  {
    id: 'demo-panjabi-2',
    name: 'White Silk Panjabi',
    price: 2500,
    originalPrice: 3000,
    category: 'Panjabi',
    image: 'https://picsum.photos/seed/panjabi2/800/1000',
    description: 'Elegant white silk panjabi with fine embroidery. Perfect for festivals.',
    variations: [{ size: '40', color: 'White', stock: 8 }, { size: '44', color: 'White', stock: 3 }],
    rating: 4.9,
    tags: ['premium', 'silk']
  },
  {
    id: 'demo-shirt-1',
    name: 'Casual Check Shirt',
    price: 1200,
    originalPrice: 1500,
    category: 'Shirt',
    image: 'https://picsum.photos/seed/shirt1/800/1000',
    description: 'Stylish check shirt for casual wear. Made from breathable fabric.',
    variations: [{ size: 'M', color: 'Red/Black', stock: 15 }, { size: 'L', color: 'Red/Black', stock: 10 }],
    rating: 4.5,
    tags: ['casual', 'check']
  },
  {
    id: 'demo-shirt-2',
    name: 'Formal White Shirt',
    price: 1500,
    originalPrice: 1800,
    category: 'Shirt',
    image: 'https://picsum.photos/seed/shirt2/800/1000',
    description: 'Classic white formal shirt. Essential for every wardrobe.',
    variations: [{ size: 'M', color: 'White', stock: 20 }, { size: 'XL', color: 'White', stock: 12 }],
    rating: 4.7,
    tags: ['formal', 'white']
  },
  {
    id: 'demo-pant-1',
    name: 'Slim Fit Denim Jeans',
    price: 1650,
    originalPrice: 2000,
    category: 'Pant',
    image: 'https://picsum.photos/seed/pant1/800/1000',
    description: 'High-quality slim fit denim jeans. Durable and comfortable.',
    variations: [{ size: '32', color: 'Dark Blue', stock: 12 }, { size: '34', color: 'Dark Blue', stock: 8 }],
    rating: 4.6,
    tags: ['denim', 'slim-fit']
  },
  {
    id: 'demo-pant-2',
    name: 'Formal Gabardine Pant',
    price: 1400,
    originalPrice: 1700,
    category: 'Pant',
    image: 'https://picsum.photos/seed/pant2/800/1000',
    description: 'Premium gabardine pant for formal and semi-formal wear.',
    variations: [{ size: '30', color: 'Black', stock: 10 }, { size: '32', color: 'Black', stock: 15 }],
    rating: 4.7,
    tags: ['formal', 'gabardine']
  }
];

export const AppContext = React.createContext<{
  state: AppState;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  addToCart: (p: Product, size?: string) => void;
  removeFromCart: (id: string, size?: string) => void;
  clearCart: () => void;
  updateQuantity: (id: string, delta: number, size?: string) => void;
  login: (u: User) => void;
  logout: () => void;
  updateUserProfile: (u: User) => void;
  updateDeliveryCharge: (charge: number) => void;
  updateProducts: (ps: Product[]) => void;
  deleteProduct: (id: string) => Promise<void>;
  updatePaymentNumber: (num: string) => void;
  addOrder: (o: Order) => void;
  updateOrderStatus: (id: string, s: OrderStatus) => void;
  deleteOrder: (id: string) => Promise<void>;
  toggleWishlist: (productId: string) => void;
  updateAnnouncements: (announcements: string[]) => void;
  updateCategories: (categories: any[]) => void;
  updateCoupons: (coupons: any[]) => void;
  updateBanners: (banners: any[]) => void;
  updateSiteSettings: (settings: any) => void;
  updateShippingRates: (rates: any) => void;
  updateUsers: (users: User[]) => void;
  submitReview: (productId: string, review: Omit<Review, 'id' | 'createdAt' | 'isApproved'>) => Promise<void>;
  updateReviewStatus: (productId: string, reviewId: string, isApproved: boolean, isDelete?: boolean) => Promise<void>;
  selectedProduct: Product | null;
  setSelectedProduct: (p: Product | null) => void;
  // New Firebase methods
  saveProduct?: (p: Product) => Promise<void>;
  saveOrder?: (o: Order) => Promise<void>;
  saveUser?: (u: User) => Promise<void>;
  saveCategory?: (c: CategoryDef) => Promise<void>;
  saveCoupon?: (c: Coupon) => Promise<void>;
  saveBanner?: (b: Banner) => Promise<void>;
  updateGeneralSettings?: (s: any) => Promise<void>;
  deleteCategory?: (id: string) => Promise<void>;
  deleteCoupon?: (id: string) => Promise<void>;
  deleteBanner?: (id: string) => Promise<void>;
  deleteUser?: (id: string) => Promise<void>;
} | null>(null);

import { useFirestoreSync } from './useFirestoreSync.ts';

const App: React.FC = () => {
  const [localState, setLocalState] = useState<{ cart: CartItem[], currentUser: User | null }>(() => {
    const saved = localStorage.getItem('sa_orders_royal_local');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) { console.error(e); }
    }
    return { cart: [], currentUser: null };
  });

  const {
    state: firestoreState,
    setState: setFirestoreState,
    saveProduct,
    deleteProduct: fsDeleteProduct,
    saveOrder,
    deleteOrder: fsDeleteOrder,
    updateOrderStatus: fsUpdateOrderStatus,
    saveUser,
    deleteUser: fsDeleteUser,
    saveCategory,
    deleteCategory: fsDeleteCategory,
    saveCoupon,
    deleteCoupon: fsDeleteCoupon,
    saveBanner,
    deleteBanner: fsDeleteBanner,
    updateGeneralSettings
  } = useFirestoreSync({
    products: INITIAL_PRODUCTS, 
    orders: [], 
    users: [], 
    deliveryCharge: 150, 
    paymentNumber: '01403-250736', 
    currentUser: null, 
    cart: [], 
    announcements: ['ঈদ মোবারক! আমাদের সকল পণ্যে আকর্ষণীয় ছাড় চলছে।'],
    categories: [
      { id: 'Panjabi', name: 'Panjabi' },
      { id: 'Shirt', name: 'Shirt' },
      { id: 'Pant', name: 'Pant' },
      { id: 'FormalItem', name: 'Formal Item' },
      { id: 'GenZItem', name: 'GEN Z ITEM' },
      { id: 'WomensItem', name: 'Women\'s Item' }
    ],
    coupons: [],
    banners: [],
    shippingRates: { insideDhaka: 80, outsideDhaka: 150 },
    siteSettings: { logoName: 'Royal HIT SHOPING', logoUrl: '', contactNumber: '01403-250736', facebookUrl: '', instagramUrl: '', footerCopyright: '© Royal HIT SHOPING' }
  });

  const state = { ...firestoreState, cart: localState.cart, currentUser: localState.currentUser };

  useEffect(() => {
    try {
      localStorage.setItem('sa_orders_royal_local', JSON.stringify(localState));
    } catch (e) {
      console.error("Failed to save local state", e);
    }
  }, [localState]);

  useEffect(() => {
    if (localState.currentUser && firestoreState.users) {
      const updatedUser = firestoreState.users.find(u => u.id === localState.currentUser?.id);
      if (updatedUser && JSON.stringify(updatedUser) !== JSON.stringify(localState.currentUser)) {
        setLocalState(prev => ({ ...prev, currentUser: updatedUser }));
      }
    }
  }, [firestoreState.users, localState.currentUser]);

  const setState = (updater: (prev: AppState) => AppState) => {
    const nextState = updater(state);
    setLocalState({ cart: nextState.cart, currentUser: nextState.currentUser });
    // We don't update firestoreState here because it's read-only from Firestore
  };

  const [searchQuery, setSearchQuery] = useState('');
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  const addToCart = (product: Product, size?: string) => {
    setState(prev => {
      const existing = prev.cart.find(item => item.id === product.id && item.selectedSize === size);
      if (existing) {
        return { 
          ...prev, 
          cart: prev.cart.map(item => (item.id === product.id && item.selectedSize === size) ? { ...item, quantity: item.quantity + 1 } : item) 
        };
      }
      return { ...prev, cart: [...prev.cart, { ...product, quantity: 1, selectedSize: size }] };
    });
    setSelectedProduct(null);
    setIsCartOpen(true);
  };

  const removeFromCart = (id: string, size?: string) => setState(prev => ({ 
    ...prev, 
    cart: prev.cart.filter(item => !(item.id === id && item.selectedSize === size)) 
  }));

  const clearCart = () => setState(prev => ({ ...prev, cart: [] }));

  const updateQuantity = (id: string, delta: number, size?: string) => setState(prev => ({
    ...prev,
    cart: prev.cart.map(item => (item.id === id && item.selectedSize === size) ? { ...item, quantity: Math.max(1, item.quantity + delta) } : item)
  }));

  const login = async (user: User) => {
    const existingUser = state.users.find(u => u.email === user.email);
    const userToLogin = existingUser ? { ...existingUser, ...user } : { ...user, notifications: [] };
    
    if (saveUser) {
      await saveUser(userToLogin);
      setState(prev => ({ ...prev, currentUser: userToLogin }));
    } else {
      setState(prev => ({ 
        ...prev, 
        currentUser: userToLogin, 
        users: existingUser ? prev.users.map(u => u.email === user.email ? userToLogin : u) : [...prev.users, userToLogin] 
      }));
    }
    setIsProfileOpen(false);
  };

  const logout = () => setState(prev => ({ ...prev, currentUser: null }));
  const updateUserProfile = async (user: User) => {
    if (saveUser) {
      await saveUser(user);
    } else {
      setState(prev => ({
        ...prev, currentUser: user, users: prev.users.map(u => u.id === user.id ? user : u)
      }));
    }
  };

  const updateDeliveryCharge = (charge: number) => setState(prev => ({ ...prev, deliveryCharge: charge }));
  const updatePaymentNumber = (num: string) => setState(prev => ({ ...prev, paymentNumber: num }));
  const updateAnnouncements = (announcements: string[]) => setState(prev => ({ ...prev, announcements }));
  const updateProducts = (ps: Product[]) => setState(prev => ({ ...prev, products: ps }));
  const deleteProduct = async (id: string) => {
    if (fsDeleteProduct) {
      await fsDeleteProduct(id);
    } else {
      setState(prev => ({ ...prev, products: prev.products.filter(p => p.id !== id) }));
    }
  };
  const addOrder = async (order: Order) => {
    if (saveOrder) {
      await saveOrder(order);
      setState(prev => ({ ...prev, cart: [] }));
    } else {
      setState(prev => ({ ...prev, orders: [order, ...prev.orders], cart: [] }));
    }
  };
  const deleteOrder = async (id: string) => {
    if (fsDeleteOrder) {
      await fsDeleteOrder(id);
    } else {
      setState(prev => ({ ...prev, orders: prev.orders.filter(o => o.id !== id) }));
    }
  };
  const updateCategories = (categories: any[]) => setState(prev => ({ ...prev, categories }));
  const updateCoupons = (coupons: any[]) => setState(prev => ({ ...prev, coupons }));
  const updateBanners = (banners: any[]) => setState(prev => ({ ...prev, banners }));
  const updateSiteSettings = (siteSettings: any) => setState(prev => ({ ...prev, siteSettings }));
  const updateShippingRates = (shippingRates: any) => setState(prev => ({ ...prev, shippingRates }));
  const updateUsers = (users: User[]) => setState(prev => ({ ...prev, users }));
  
  const submitReview = async (productId: string, reviewData: Omit<Review, 'id' | 'createdAt' | 'isApproved'>) => {
    const product = state.products.find(p => p.id === productId);
    if (!product) return;

    const newReview: Review = {
      ...reviewData,
      id: `REV-${Date.now()}`,
      createdAt: Date.now(),
      isApproved: false // Requires admin approval by default
    };

    const updatedProduct = {
      ...product,
      reviews: [...(product.reviews || []), newReview]
    };

    if (saveProduct) {
      await saveProduct(updatedProduct);
    } else {
      setState(prev => ({
        ...prev,
        products: prev.products.map(p => p.id === productId ? updatedProduct : p)
      }));
    }
  };

  const updateReviewStatus = async (productId: string, reviewId: string, isApproved: boolean, isDelete: boolean = false) => {
    const product = state.products.find(p => p.id === productId);
    if (!product) return;

    let updatedReviews = product.reviews || [];
    if (isDelete) {
      updatedReviews = updatedReviews.filter(r => r.id !== reviewId);
    } else {
      updatedReviews = updatedReviews.map(r => r.id === reviewId ? { ...r, isApproved } : r);
    }

    // Recalculate rating based on approved reviews
    const approvedReviews = updatedReviews.filter(r => r.isApproved);
    const newRating = approvedReviews.length > 0 
      ? Number((approvedReviews.reduce((acc, r) => acc + r.rating, 0) / approvedReviews.length).toFixed(1))
      : product.rating;

    const updatedProduct = {
      ...product,
      reviews: updatedReviews,
      rating: newRating
    };

    if (saveProduct) {
      await saveProduct(updatedProduct);
    } else {
      setState(prev => ({
        ...prev,
        products: prev.products.map(p => p.id === productId ? updatedProduct : p)
      }));
    }
  };

  const updateOrderStatus = async (id: string, s: OrderStatus) => {
    const order = state.orders.find(o => o.id === id);
    if (!order) return;
    
    if (fsUpdateOrderStatus) {
      await fsUpdateOrderStatus(id, s);
    }

    const targetUserId = order.userId;
    const statusText = s === OrderStatus.CONFIRMED ? 'কনফার্ম' : 'বাতিল';
    const type = s === OrderStatus.CONFIRMED ? 'success' : 'danger';
    const newNotif: Notification = { id: `NOTIF-${Date.now()}`, message: `আপনার অর্ডার #${id.split('-')[1]} টি সফলভাবে ${statusText} করা হয়েছে।`, type, timestamp: Date.now(), read: false };
    
    const customer = state.users.find(u => u.id === targetUserId);
    if (customer) {
      const updatedCustomer = { ...customer, notifications: [newNotif, ...(customer.notifications || [])] };
      if (saveUser) await saveUser(updatedCustomer);
      else setState(prev => ({ ...prev, users: prev.users.map(u => u.id === targetUserId ? updatedCustomer : u) }));
    }

    // Send email if confirmed or cancelled
    if (s === OrderStatus.CONFIRMED || s === OrderStatus.CANCELLED) {
      const email = customer?.email || order.shippingDetails.email; // Fallback if no email
      
      if (email && email.includes('@')) {
        fetch('/api/send-order-status-email', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: email,
            orderId: id,
            customerName: customer?.name || order.shippingDetails.name,
            total: order.total,
            status: s
          })
        }).catch(err => console.error('Failed to send email:', err));
      }
    }

    if (!fsUpdateOrderStatus) {
      setState(prev => {
        const updatedOrders = prev.orders.map(o => o.id === id ? { ...o, status: s } : o);
        return { ...prev, orders: updatedOrders, currentUser: prev.currentUser?.id === targetUserId ? { ...prev.currentUser, notifications: [newNotif, ...(prev.currentUser.notifications || [])] } : prev.currentUser };
      });
    }
  };

  const toggleWishlist = async (productId: string) => {
    if (!state.currentUser) return;
    const isWishlisted = state.currentUser.wishlist?.includes(productId) ?? false;
    const updatedUser = {
      ...state.currentUser,
      wishlist: isWishlisted 
        ? state.currentUser.wishlist.filter(id => id !== productId)
        : [...state.currentUser.wishlist, productId]
    };
    
    if (saveUser) {
      await saveUser(updatedUser);
    } else {
      setState(prev => ({
        ...prev,
        currentUser: updatedUser,
        users: prev.users.map(u => u.id === updatedUser.id ? updatedUser : u)
      }));
    }
  };

  return (
    <AppContext.Provider value={{
      state, searchQuery, setSearchQuery, addToCart, removeFromCart, clearCart, updateQuantity,
      login, logout, updateUserProfile, updateDeliveryCharge, updatePaymentNumber, updateProducts, deleteProduct, addOrder, deleteOrder, updateOrderStatus,
      toggleWishlist, updateAnnouncements, updateCategories, updateCoupons, updateBanners, updateSiteSettings, updateShippingRates, updateUsers,
      submitReview, updateReviewStatus,
      selectedProduct, setSelectedProduct,
      saveProduct, saveOrder, saveUser, saveCategory, saveCoupon, saveBanner, updateGeneralSettings,
      deleteCategory: fsDeleteCategory, deleteCoupon: fsDeleteCoupon, deleteBanner: fsDeleteBanner, deleteUser: fsDeleteUser
    }}>
      <Router>
        <div className="min-h-screen flex flex-col bg-zinc-100 text-zinc-900">
          <Navbar onOpenCart={() => setIsCartOpen(true)} onOpenProfile={() => setIsProfileOpen(true)} />
          <main className="flex-grow container mx-auto px-4 py-6">
            <Routes>
              <Route path="/" element={
                <div className="space-y-12 md:space-y-20">
                  {state.announcements && state.announcements.length > 0 && (
                    <div className="bg-cyan-500 text-white py-3 px-4 rounded-2xl shadow-lg shadow-cyan-500/20 overflow-hidden relative group">
                      <div className="flex animate-marquee whitespace-nowrap">
                        {state.announcements.map((ann, i) => (
                          <span key={i} className="mx-8 text-xs font-black uppercase tracking-widest flex items-center">
                            <i className="fa-solid fa-star mr-2 text-[8px]"></i>
                            {ann}
                            <i className="fa-solid fa-star ml-2 text-[8px]"></i>
                          </span>
                        ))}
                        {/* Duplicate for seamless loop */}
                        {state.announcements.map((ann, i) => (
                          <span key={`dup-${i}`} className="mx-8 text-xs font-black uppercase tracking-widest flex items-center">
                            <i className="fa-solid fa-star mr-2 text-[8px]"></i>
                            {ann}
                            <i className="fa-solid fa-star ml-2 text-[8px]"></i>
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                  <HeroSection />
                  
                  <div className="pt-10 flex flex-col items-center text-center relative">
                    {/* Golden Lighting Effect */}
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[200px] md:w-[400px] h-[100px] bg-[#D4AF37]/20 blur-[60px] rounded-full pointer-events-none"></div>
                    
                    <h2 className="text-3xl md:text-5xl font-black text-gray-900 italic tracking-tighter mb-2 relative z-10">
                      {searchQuery ? `ফলাফল: "${searchQuery}"` : 'প্রিমিয়াম কালেকশন'}
                    </h2>
                    <div className="w-12 h-1 bg-[#D4AF37] mb-6 relative z-10 shadow-[0_0_15px_rgba(212,175,55,0.6)]"></div>
                    
                    {state.products.some(p => p.flashSaleExpiry && p.flashSaleExpiry > Date.now()) && !searchQuery && (
                      <div className="flex items-center gap-2 text-[#FF3131] animate-pulse font-black text-[10px] md:text-xs uppercase tracking-[0.2em] whitespace-nowrap mb-6">
                        <i className="fa-solid fa-bolt"></i> লিমিটেড টাইম ডিল!
                      </div>
                    )}
                  </div>

                  <CategorySelection />
                  <ProductGrid />
                </div>
              } />
              <Route path="/category/:cat" element={<div className="pt-8"><ProductGrid /></div>} />
              <Route path="/admin" element={<AdminDashboard />} />
              <Route path="/checkout" element={<div className="pt-8"><CheckoutView /></div>} />
              <Route path="*" element={<Navigate to="/" />} />
            </Routes>
          </main>
          <footer className="bg-zinc-200 border-t border-zinc-300 py-10 mt-10">
            <div className="container mx-auto px-6 text-center flex flex-col items-center">
              <Logo className="mb-4 scale-75" variant="light" />
              <Link to="/admin" className="text-zinc-500 text-[10px] font-black uppercase tracking-[0.4em] mb-4">{state.siteSettings?.footerCopyright || '© Royal HIT SHOPING'}</Link>
              
              <div className="w-full grid grid-cols-1 md:grid-cols-3 gap-8 items-center border-t border-zinc-300 pt-8 mt-4">
                <div className="md:text-left">
                  <p className="text-zinc-500 text-[9px] font-black uppercase tracking-widest mb-2">অফিস ঠিকানা</p>
                  <p className="text-zinc-800 text-xs font-black leading-relaxed">গাজীপুর, কাশিমপুর রোড,<br/>জিরানী বাজার</p>
                </div>
                <div className="text-center px-4">
                  <p className="text-zinc-900 text-sm font-black italic tracking-tight leading-relaxed">"সেরা মানের পণ্য এবং আপনার আস্থাই আমাদের মূল লক্ষ্য"</p>
                  <div className="flex justify-center gap-4 mt-4">
                    {state.siteSettings?.facebookUrl && (
                      <a href={state.siteSettings.facebookUrl} target="_blank" rel="noreferrer" className="w-8 h-8 rounded-full bg-zinc-300 flex items-center justify-center text-zinc-600 hover:bg-[#D4AF37] hover:text-white transition-all">
                        <i className="fa-brands fa-facebook-f"></i>
                      </a>
                    )}
                    {state.siteSettings?.instagramUrl && (
                      <a href={state.siteSettings.instagramUrl} target="_blank" rel="noreferrer" className="w-8 h-8 rounded-full bg-zinc-300 flex items-center justify-center text-zinc-600 hover:bg-[#D4AF37] hover:text-white transition-all">
                        <i className="fa-brands fa-instagram"></i>
                      </a>
                    )}
                  </div>
                </div>
                <div className="md:text-right">
                  <p className="text-zinc-500 text-[9px] font-black uppercase tracking-widest mb-2">কন্টাক্ট</p>
                  <p className="text-zinc-800 text-xs font-black">{state.siteSettings?.contactNumber || '01403-250736'}</p>
                </div>
              </div>
            </div>
          </footer>
          <CartDrawer isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />
          <ProfileModal isOpen={isProfileOpen} onClose={() => setIsProfileOpen(false)} />
          <ProductDetailModal />
        </div>
      </Router>
    </AppContext.Provider>
  );
};

export default App;
