import { useState, useEffect } from 'react';
import { 
  TrendingUp, 
  Instagram, 
  ShieldCheck, 
  IndianRupee, 
  ArrowRight, 
  Search, 
  Copy, 
  Check, 
  Package,
  Target,
  MessageCircle,
  Zap,
  Home,
  Layout,
  Settings,
  Flame,
  LogOut,
  User as UserIcon
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { getTrendingProducts, generateProductContent } from './services/geminiService';
import { auth, signInWithGoogle, logout } from './lib/firebase';
import { onAuthStateChanged, User } from 'firebase/auth';

// --- Components ---

const Sidebar = () => (
  <aside className="w-20 bg-indigo-950 flex flex-col items-center py-8 gap-10 fixed h-full z-50">
    <div className="w-12 h-12 bg-orange-500 rounded-xl flex items-center justify-center text-white font-bold text-2xl shadow-lg shadow-orange-500/20">M</div>
    <nav className="flex flex-col gap-8">
      <a href="#" className="w-10 h-10 bg-orange-500 rounded-lg flex items-center justify-center text-white shadow-lg">
        <Home size={20} />
      </a>
      <a href="#trending" className="w-10 h-10 bg-indigo-800/50 rounded-lg flex items-center justify-center text-indigo-300 hover:text-white transition-colors">
        <TrendingUp size={20} />
      </a>
      <a href="#content" className="w-10 h-10 bg-indigo-800/50 rounded-lg flex items-center justify-center text-indigo-300 hover:text-white transition-colors">
        <Instagram size={20} />
      </a>
    </nav>
    <div className="mt-auto">
      <div className="w-10 h-10 rounded-full bg-indigo-700 flex items-center justify-center text-indigo-300">
        <Settings size={20} />
      </div>
    </div>
  </aside>
);

const Header = ({ user, onLogin, onLogout }: { user: User | null, onLogin: () => void, onLogout: () => void }) => (
  <header className="h-20 bg-white border-b border-slate-200 px-8 flex items-center justify-between sticky top-0 z-40">
    <div>
      <h1 className="text-xl font-bold text-indigo-950">MeraDropship AI <span className="text-orange-600">Assistant</span></h1>
      <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">Reseller Mastery Dashboard</p>
    </div>
    <div className="flex items-center gap-4">
      <div className="hidden sm:flex px-4 py-2 bg-slate-100 rounded-full items-center gap-2">
        <span className={`w-2 h-2 ${user ? 'bg-green-500' : 'bg-slate-300'} rounded-full ${user ? 'animate-pulse' : ''}`}></span>
        <span className="text-[10px] font-bold uppercase text-slate-600">
          {user ? `Welcome, ${user.displayName?.split(' ')[0]}` : 'Auth: Logged Out'}
        </span>
      </div>
      {user ? (
        <button 
          onClick={onLogout}
          className="flex items-center gap-2 px-6 py-2 bg-slate-900 text-white rounded-xl text-sm font-bold shadow-sm hover:bg-black transition-colors"
        >
          <LogOut size={16} /> Logout
        </button>
      ) : (
        <button 
          onClick={onLogin}
          className="flex items-center gap-2 px-6 py-2 bg-orange-500 text-white rounded-xl text-sm font-bold shadow-sm hover:bg-orange-600 transition-colors"
        >
          <UserIcon size={16} /> Google Sign-In
        </button>
      )}
    </div>
  </header>
);

const AuthGuide = ({ user }: { user: User | null }) => {
  const steps = [
    { title: "Create Project", desc: "Go to Firebase Console & create project." },
    { title: "Enable Auth", desc: "Select 'Authentication' and click 'Get Started'." },
    { title: "Google Login", desc: "Enable 'Google' in Sign-in methods & save." },
    { title: "Connect App", desc: "Copy Firebase config to your app code." },
  ];

  return (
    <section id="auth" className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm overflow-hidden relative">
      <div className="flex items-center gap-3 mb-6">
        <div className={`w-10 h-10 ${user ? 'bg-green-50' : 'bg-indigo-50'} rounded-xl flex items-center justify-center ${user ? 'text-green-600' : 'text-indigo-600'}`}>
          {user ? <Check size={24} /> : <ShieldCheck size={24} />}
        </div>
        <div>
          <h2 className="font-bold text-slate-900">{user ? 'System Connected!' : 'Auth Setup Guide'}</h2>
          <p className="text-[10px] text-slate-400 font-bold uppercase">{user ? 'You are all set' : 'Steps for Beginners'}</p>
        </div>
      </div>
      
      {user && (
        <div className="mb-6 p-3 bg-green-50 border border-green-100 rounded-xl">
          <p className="text-xs text-green-700 font-medium leading-relaxed">
            ✨ You've successfully added Google Sign-In! This builds trust with customers and makes login 10x easier.
          </p>
        </div>
      )}

      <div className="space-y-4">
        {steps.map((step, idx) => (
          <div key={idx} className="flex gap-4 group">
            <span className={`flex-shrink-0 w-6 h-6 ${user ? 'bg-green-100 text-green-600' : 'bg-slate-100 text-slate-500'} rounded-lg flex items-center justify-center font-bold text-xs group-hover:bg-indigo-600 group-hover:text-white transition-colors`}>
              {idx + 1}
            </span>
            <div>
              <h3 className="text-sm font-bold text-slate-800 leading-none mb-1">{step.title}</h3>
              <p className="text-xs text-slate-500">{step.desc}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

const ProductResult = ({ product }: { product: any }) => (
  <motion.div 
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex flex-col sm:flex-row gap-4 hover:border-indigo-100 transition-colors"
  >
    <div className="w-24 h-24 bg-slate-100 rounded-2xl flex-shrink-0 flex items-center justify-center text-3xl">
      <Package className="text-slate-300" />
    </div>
    <div className="flex-1">
      <div className="flex justify-between items-start mb-1">
        <h3 className="font-bold text-slate-800 text-sm">{product.name}</h3>
        <span className="bg-green-100 text-green-700 text-[10px] font-bold px-2 py-1 rounded-lg uppercase tracking-tight">High Demand</span>
      </div>
      <p className="text-[10px] text-slate-500 mb-3 italic">"{product.trendingReason}"</p>
      
      <div className="flex items-center gap-4 border-t border-slate-50 pt-3">
        <div>
          <p className="text-[9px] font-bold text-slate-400 uppercase">Buy</p>
          <p className="font-bold text-slate-700 text-sm">₹{product.costPrice}</p>
        </div>
        <div className="h-6 w-px bg-slate-100" />
        <div>
          <p className="text-[9px] font-bold text-slate-400 uppercase">Sell</p>
          <p className="font-bold text-indigo-600 text-sm">₹{product.sellingPrice}</p>
        </div>
        <div className="ml-auto bg-slate-50 px-3 py-2 rounded-xl border border-slate-100 text-center">
          <p className="text-[9px] font-bold text-slate-400 uppercase">Profit</p>
          <p className="font-bold text-orange-500 text-sm">+₹{product.profitMargin}</p>
        </div>
      </div>
    </div>
  </motion.div>
);

const ContentResult = ({ content }: { content: any }) => {
  const [copied, setCopied] = useState<string | null>(null);

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopied(id);
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <div className="bg-slate-900 rounded-[2rem] p-6 text-white shadow-2xl h-full flex flex-col">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-yellow-400 via-pink-500 to-purple-600 shadow-lg shadow-pink-500/20"></div>
          <h2 className="font-bold text-sm tracking-tight uppercase">Instagram Post Studio</h2>
        </div>
        <button 
          onClick={() => handleCopy(content.caption, 'all')}
          className="px-4 py-2 bg-white text-slate-900 text-[10px] font-black rounded-lg hover:bg-slate-100 transition-colors uppercase"
        >
          {copied === 'all' ? 'Copied!' : 'Copy All'}
        </button>
      </div>
      
      <div className="space-y-6">
        <div className="bg-slate-800 rounded-2xl p-4 border border-slate-700">
          <div className="flex items-center justify-between mb-3">
            <p className="text-[10px] text-slate-400 uppercase font-bold tracking-widest">Caption Preview</p>
            <button onClick={() => handleCopy(content.caption, 'cap')} className="text-slate-500 hover:text-white transition-colors">
              {copied === 'cap' ? <Check size={14} /> : <Copy size={14} />}
            </button>
          </div>
          <div className="text-xs leading-relaxed space-y-2 text-slate-200 whitespace-pre-wrap">
            {content.caption}
          </div>
          <div className="mt-4 flex flex-wrap gap-2 pt-4 border-t border-slate-700/50">
            {content.hashtags.map((tag: string, i: number) => (
              <span key={i} className="text-[10px] text-indigo-400 font-bold">#{tag.replace('#', '')}</span>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="bg-slate-800/50 rounded-2xl p-4 border border-slate-700/50">
            <p className="text-[10px] text-slate-400 uppercase font-bold tracking-widest mb-3">Quick Replies</p>
            <div className="space-y-2">
              {Object.entries(content.dmReplies).slice(0, 2).map(([key, val]: [string, any]) => (
                <button key={key} onClick={() => handleCopy(val, key)} className="w-full bg-slate-800 p-2 rounded-lg border border-slate-700 flex justify-between items-center group">
                  <span className="text-[10px] text-slate-400 capitalize">{key}</span>
                  <span className="text-[9px] text-indigo-400 font-bold group-hover:text-white uppercase transition-colors">
                    {copied === key ? 'Copied' : 'Copy'}
                  </span>
                </button>
              ))}
            </div>
          </div>
          <div className="bg-slate-800/50 rounded-2xl p-4 border border-slate-700/50">
            <p className="text-[10px] text-slate-400 uppercase font-bold tracking-widest mb-3">Winning Points</p>
            <div className="space-y-2">
              {content.sellingPoints.slice(0, 3).map((point: string, i: number) => (
                <div key={i} className="flex gap-2 items-start">
                  <div className="w-1.5 h-1.5 bg-orange-500 rounded-full mt-1.5 flex-shrink-0" />
                  <p className="text-[10px] text-slate-300 leading-tight">{point}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default function App() {
  const [budget, setBudget] = useState('₹200-₹500');
  const [category, setCategory] = useState('');
  const [productLink, setProductLink] = useState('');
  const [loadingProducts, setLoadingProducts] = useState(false);
  const [loadingContent, setLoadingContent] = useState(false);
  const [products, setProducts] = useState<any[]>([]);
  const [content, setContent] = useState<any>(null);
  const [user, setUser] = useState<User | null>(null);
  const [initError, setInitError] = useState<string | null>(null);

  useEffect(() => {
    try {
      const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
        setUser(currentUser);
      });
      return () => unsubscribe();
    } catch (e) {
      console.error("Firebase init error:", e);
      setInitError("Firebase failed to initialize. Check your configuration.");
    }
  }, []);

  if (initError) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6 text-center">
        <div className="bg-white p-8 rounded-[2rem] shadow-xl max-w-md border border-slate-200">
          <div className="w-16 h-16 bg-red-50 text-red-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <Zap size={32} />
          </div>
          <h1 className="text-2xl font-bold text-slate-900 mb-4">Configuration Error</h1>
          <p className="text-slate-600 mb-6">{initError}</p>
          <p className="text-sm text-slate-400">If you are on Netlify, make sure you've added your environment variables.</p>
        </div>
      </div>
    );
  }

  const handleLogin = async () => {
    try {
      await signInWithGoogle();
    } catch (e) {
      console.error(e);
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
    } catch (e) {
      console.error(e);
    }
  };

  const handleFindProducts = async () => {
    setLoadingProducts(true);
    try {
      const res = await getTrendingProducts(budget, category);
      setProducts(res);
      document.getElementById('trending')?.scrollIntoView({ behavior: 'smooth' });
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingProducts(false);
    }
  };

  const handleGenContent = async () => {
    if (!productLink) return;
    setLoadingContent(true);
    try {
      const res = await generateProductContent(productLink);
      setContent(res);
      document.getElementById('content')?.scrollIntoView({ behavior: 'smooth' });
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingContent(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex font-sans text-slate-900 selection:bg-orange-100 selection:text-orange-900">
      <Sidebar />
      
      <main className="flex-1 ml-20 flex flex-col">
        <Header user={user} onLogin={handleLogin} onLogout={handleLogout} />
        
        <div className="flex-1 p-6 md:p-10 grid grid-cols-12 gap-8 max-w-[1600px] mx-auto w-full">
          {/* Left Column: Explorer */}
          <div className="col-span-12 lg:col-span-4 flex flex-col gap-8">
            <AuthGuide user={user} />

            <section className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
              <h2 className="font-bold text-slate-900 mb-6 flex items-center gap-2">
                <Layout size={18} className="text-orange-500" /> Search Trends
              </h2>
              <div className="space-y-5">
                <div>
                  <label className="block text-[10px] uppercase font-black text-slate-400 mb-2 tracking-widest pl-1">Target Budget</label>
                  <div className="relative">
                    <IndianRupee className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={16} />
                    <input 
                      type="text" 
                      value={budget} 
                      onChange={(e) => setBudget(e.target.value)}
                      placeholder="e.g. ₹300-₹500"
                      className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-100 rounded-xl focus:ring-2 focus:ring-indigo-600 focus:border-transparent outline-none transition-shadow text-sm font-medium"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-black text-slate-400 mb-2 tracking-widest pl-1">Category</label>
                  <div className="relative">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={16} />
                    <input 
                      type="text" 
                      value={category} 
                      onChange={(e) => setCategory(e.target.value)}
                      placeholder="e.g. Home Decor"
                      className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-100 rounded-xl focus:ring-2 focus:ring-indigo-600 focus:border-transparent outline-none transition-shadow text-sm font-medium"
                    />
                  </div>
                </div>

                <div className="pt-2">
                  <button 
                    onClick={handleFindProducts}
                    disabled={loadingProducts}
                    className="w-full py-4 bg-indigo-600 text-white rounded-xl text-sm font-bold shadow-indigo-200 shadow-xl flex items-center justify-center gap-3 hover:bg-indigo-700 transition-all disabled:opacity-50"
                  >
                    {loadingProducts ? <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" /> : <Flame size={18} />}
                    {loadingProducts ? 'Scanning Trends...' : 'Find Winning Products'}
                  </button>
                </div>
              </div>
            </section>

            <section className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
               <h2 className="font-bold text-slate-900 mb-4 flex items-center gap-2">
                  <Zap size={18} className="text-orange-500" /> Quick Content
               </h2>
               <div className="space-y-4">
                  <p className="text-xs text-slate-500 leading-relaxed">Paste a product link to instantly generate Instagram assets.</p>
                  <div className="p-1 bg-slate-50 border border-slate-100 rounded-xl flex gap-1">
                    <input 
                      type="text" 
                      value={productLink}
                      onChange={(e) => setProductLink(e.target.value)}
                      placeholder="Meesho link..."
                      className="flex-1 bg-transparent px-3 py-2 outline-none text-xs"
                    />
                    <button 
                      onClick={handleGenContent}
                      disabled={loadingContent || !productLink}
                      className="bg-slate-900 text-white px-4 py-2 rounded-lg text-[10px] font-bold uppercase transition-transform active:scale-95 disabled:opacity-50"
                    >
                      {loadingContent ? '...' : 'Gen'}
                    </button>
                  </div>
               </div>
            </section>
          </div>

          {/* Middle Column: Results */}
          <div className="col-span-12 lg:col-span-8 flex flex-col gap-8">
            <div id="trending" className="flex flex-col gap-6">
              <div className="flex items-center justify-between">
                <h2 className="font-bold text-xl flex items-center gap-2 text-indigo-950">
                  <span className="text-orange-500 text-2xl font-black">🔥</span> Trending in India
                </h2>
                <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest bg-slate-100 px-3 py-1 rounded-full">
                  Real-time Scan
                </div>
              </div>
              
              <div className="min-h-[200px]">
                {loadingProducts ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {[...Array(4)].map((_, i) => (
                      <div key={i} className="bg-slate-100 rounded-2xl h-36 animate-pulse" />
                    ))}
                  </div>
                ) : products.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {products.map((p, i) => (
                      <div key={i}>
                        <ProductResult product={p} />
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center py-20 bg-white border border-slate-200 rounded-3xl border-dashed">
                    <Layout className="text-slate-200 mb-4" size={48} />
                    <p className="text-slate-400 text-sm font-medium">Your trending product list will appear here.</p>
                  </div>
                )}
              </div>
            </div>

            <div id="content" className="min-h-[400px]">
              <AnimatePresence>
                {content && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.98 }}
                  >
                    <ContentResult content={content} />
                  </motion.div>
                )}
                {!content && !loadingContent && products.length > 0 && (
                  <div className="flex flex-col items-center justify-center p-10 bg-slate-900 rounded-[2rem] text-center border-2 border-dashed border-slate-800">
                    <div className="w-16 h-16 bg-slate-800 rounded-2xl flex items-center justify-center text-slate-600 mb-4">
                      <Instagram size={32} />
                    </div>
                    <h3 className="text-slate-200 font-bold mb-2">Content Studio Ready</h3>
                    <p className="text-slate-500 text-xs max-w-xs leading-relaxed">Select a product or paste a link to generate your viral Instagram content.</p>
                  </div>
                )}
                {loadingContent && (
                  <div className="bg-slate-900 rounded-[2rem] p-10 flex flex-col items-center justify-center text-center animate-pulse">
                     <div className="w-12 h-12 bg-slate-800 rounded-full mb-4" />
                     <p className="text-slate-400 text-xs uppercase tracking-widest font-black">AI is crafting your sales post...</p>
                  </div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>

        <footer className="py-10 px-6 border-t border-slate-200 bg-white mt-10">
          <div className="max-w-[1600px] mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-indigo-950 rounded flex items-center justify-center text-white text-xs font-bold">M</div>
              <p className="text-sm font-bold text-indigo-950">© 2026 MeraDropship AI Assistant</p>
            </div>
            <div className="flex gap-8 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
              <a href="#" className="hover:text-indigo-600 transition-colors">Privacy</a>
              <a href="#" className="hover:text-indigo-600 transition-colors">Terms</a>
              <a href="#" className="hover:text-indigo-600 transition-colors">Support</a>
            </div>
          </div>
        </footer>
      </main>
    </div>
  );
}
