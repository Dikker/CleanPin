import { useState, useEffect } from 'react';
import { Map, MessageSquare, Plus, X, Globe, BarChart3, Info, RefreshCcw, MapPin } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import MapComponent from './components/MapComponent';
import PostForm from './components/PostForm';
import NewsFeed from './components/NewsFeed';
import { TrashPost } from './types';

export default function App() {
  const [posts, setPosts] = useState<TrashPost[]>([]);
  const [selectedLocation, setSelectedLocation] = useState<[number, number] | null>(null);
  const [targetLocation, setTargetLocation] = useState<[number, number] | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchPosts();
  }, []);

  const fetchPosts = async () => {
    try {
      const res = await fetch('/api/posts');
      const data = await res.json();
      setPosts(data);
    } catch (error) {
      console.error('Failed to fetch posts:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setIsSearching(true);
    try {
      const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery)}+Philippines`);
      const data = await res.json();
      if (data && data.length > 0) {
        const { lat, lon } = data[0];
        const newLoc: [number, number] = [parseFloat(lat), parseFloat(lon)];
        setTargetLocation(newLoc);
        setSelectedLocation(newLoc); // Automatically pinpoint on search
      }
    } catch (error) {
      console.error('Search failed:', error);
    } finally {
      setIsSearching(false);
    }
  };

  const handlePostSubmit = async (data: { description: string; imageUrl: string; userName: string }) => {
    if (!selectedLocation) return;
    setIsSubmitting(true);
    try {
      const res = await fetch('/api/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...data,
          lat: selectedLocation[0],
          lng: selectedLocation[1]
        })
      });
      if (res.ok) {
        await fetchPosts();
        setIsFormOpen(false);
        setSelectedLocation(null);
      }
    } catch (error) {
      console.error('Failed to submit post:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="p-6 h-screen flex flex-col space-y-6 bg-bento-bg max-w-[1400px] mx-auto overflow-hidden">
      {/* Header */}
      <header className="flex justify-between items-center bg-white p-4 rounded-3xl border border-slate-200 shadow-sm relative overflow-hidden">
        <div className="absolute right-0 top-0 bottom-0 w-64 opacity-10 pointer-events-none">
          <img 
            src="https://images.unsplash.com/photo-1611284446314-60a58ac0deb9?q=80&w=800&auto=format&fit=crop" 
            className="w-full h-full object-cover" 
            referrerPolicy="no-referrer"
          />
        </div>
        <div className="flex items-center space-x-3 relative z-10">
          <div className="bg-green-600 p-2 rounded-xl text-white shadow-lg shadow-green-100">
            <Globe className="w-6 h-6" />
          </div>
          <div className="hidden sm:block">
            <h1 className="text-xl font-bold text-slate-800 tracking-tight">LITTERWATCH PH</h1>
            <p className="text-[10px] text-green-600 font-bold tracking-widest uppercase mt-0.5">SDG 11: Sustainable Communities</p>
          </div>
        </div>

        {/* Search Bar */}
        <form onSubmit={handleSearch} className="flex-1 max-w-md mx-8 relative">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search location in Philippines..."
            className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-sm focus:ring-2 focus:ring-green-500 outline-none transition-all"
          />
          <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
            {isSearching ? <RefreshCcw size={16} className="animate-spin" /> : <MapPin size={16} />}
          </div>
          <button type="submit" className="hidden">Search</button>
        </form>

        <div className="flex items-center space-x-4">
          <div className="hidden lg:flex items-center space-x-2 text-sm font-medium text-slate-500">
            <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
            <span>Live Network</span>
          </div>
          <button 
            onClick={() => setIsFormOpen(true)}
            className="bg-slate-900 text-white px-5 py-2.5 rounded-2xl text-sm font-semibold hover:bg-slate-800 transition shadow-lg shadow-slate-200 cursor-pointer whitespace-nowrap"
          >
            Report Finding
          </button>
        </div>
      </header>

      {/* Main Grid */}
      <main className="flex-1 grid grid-cols-12 grid-rows-6 gap-6 min-h-0">
        {/* Map Card */}
        <div className="col-span-8 row-span-4 bento-card relative bg-slate-50 map-grid border-2 border-slate-200">
          <div className="absolute top-4 left-4 z-40 bg-white/90 backdrop-blur p-3 rounded-xl border border-slate-200 shadow-sm pointer-events-none">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Live Map View</p>
            <p className="text-sm font-semibold">Community Hotspots</p>
          </div>
          
          <div className="absolute inset-0 z-0">
            <MapComponent 
              posts={posts} 
              onLocationSelect={(lat, lng) => setSelectedLocation([lat, lng])}
              selectedLocation={selectedLocation}
              targetLocation={targetLocation}
            />
          </div>

          <div className="absolute bottom-4 left-4 z-40 bg-white/90 backdrop-blur px-4 py-2 rounded-full shadow-lg border border-slate-200 text-[10px] font-bold text-slate-600 uppercase tracking-widest flex items-center gap-4 pointer-events-none">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
              Click/Search to pinpoint
            </div>
            <div className="w-1 h-1 rounded-full bg-neutral-300"></div>
            <div className="flex items-center gap-2 text-blue-500">
              <div className="w-2 h-2 rounded-full bg-blue-500"></div>
              Reports
            </div>
          </div>
        </div>

        {/* News Feed Card */}
        <div className="col-span-4 row-span-3 bento-card p-6 flex flex-col bg-white">
          <div className="flex-1 overflow-y-auto custom-scrollbar">
            <NewsFeed />
          </div>
        </div>

        {/* Stats Card */}
        <div className="col-span-4 row-span-3 bento-card p-6 bg-slate-900 text-white">
          <h3 className="font-bold mb-4 flex items-center text-sm uppercase tracking-widest">
            <BarChart3 className="w-5 h-5 mr-3 text-green-400" />
            Impact Stats
          </h3>
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white/10 p-4 rounded-2xl hover:bg-white/15 transition-colors">
              <p className="text-3xl font-black text-green-400">{posts.length}</p>
              <p className="text-[10px] uppercase font-bold text-slate-400 mt-1">Total Reports</p>
            </div>
            <div className="bg-white/10 p-4 rounded-2xl hover:bg-white/15 transition-colors">
              <p className="text-3xl font-black text-blue-400">100%</p>
              <p className="text-[10px] uppercase font-bold text-slate-400 mt-1">Uptime</p>
            </div>
            <div className="col-span-2 bg-green-500/10 p-5 rounded-2xl border border-green-500/20 mt-2">
              <div className="flex justify-between items-end">
                <p className="text-[10px] font-bold uppercase tracking-wider text-green-400">Data Integrity</p>
                <p className="text-xs font-bold">Verified</p>
              </div>
              <div className="w-full bg-white/10 h-2 mt-3 rounded-full overflow-hidden">
                <div className="bg-green-400 h-full w-[88%] rounded-full shadow-[0_0_10px_rgba(74,222,128,0.5)]"></div>
              </div>
            </div>
          </div>
        </div>

        {/* Recent Posts Card */}
        <div className="col-span-8 row-span-2 bento-card p-6 flex flex-col bg-white">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-bold text-slate-800 text-sm uppercase tracking-widest flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-green-600" />
              Community Activity
            </h3>
            <div className="flex items-center gap-4">
               <span className="text-[10px] bg-blue-100 text-blue-700 px-2.5 py-1 rounded-full font-bold uppercase tracking-tight">Real-Time</span>
            </div>
          </div>
          <div className="flex space-x-4 overflow-x-auto pb-2 custom-scrollbar">
            {posts.length === 0 ? (
              <div className="w-full flex items-center justify-center py-4 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                <p className="text-xs text-slate-400 font-medium italic">No reports yet. Be the first to post!</p>
              </div>
            ) : (
              posts.slice().reverse().map((post) => (
                <button 
                  key={post.id} 
                  onClick={() => setTargetLocation([post.lat, post.lng])}
                  className="min-w-[240px] bg-slate-50 rounded-2xl p-4 border border-slate-100 flex items-center space-x-3 group hover:border-green-200 hover:bg-green-50 transition-all text-left cursor-pointer"
                >
                  <div className="w-14 h-14 bg-slate-200 rounded-xl flex-shrink-0 overflow-hidden shadow-inner border border-white">
                    <img 
                      src={post.imageUrl || `https://images.unsplash.com/photo-1542601906990-b4d3fb773b09?q=80&w=200&h=200&auto=format&fit=crop`} 
                      alt="Trash report" 
                      className="w-full h-full object-cover" 
                      referrerPolicy="no-referrer" 
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold text-slate-800 truncate">{post.description}</p>
                    <p className="text-[10px] text-slate-500 truncate mt-0.5">By {post.userName}</p>
                    <p className="text-[10px] mt-1.5 font-bold text-green-600 uppercase tracking-tighter">
                      {new Date(post.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </button>
              ))
            )}
          </div>
        </div>
      </main>

      {/* Post Drawer */}
      <AnimatePresence>
        {isFormOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsFormOpen(false)}
              className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[100]"
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed top-0 right-0 h-full w-[420px] bg-white shadow-2xl z-[110] flex flex-col"
            >
              <div className="p-8 border-b border-slate-100 flex items-center justify-between bg-slate-900 text-white">
                <div>
                  <h2 className="text-xl font-bold">Report New Finding</h2>
                  <p className="text-[10px] opacity-70 uppercase tracking-[0.2em] font-bold mt-1">SDG 11 Community Watch</p>
                </div>
                <button 
                  onClick={() => setIsFormOpen(false)}
                  className="p-2.5 hover:bg-white/10 rounded-xl transition-all cursor-pointer"
                >
                  <X size={24} />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-8 custom-scrollbar bg-white">
                <div className="mb-6 bg-blue-50 p-4 rounded-xl border border-blue-100 flex items-start gap-3">
                  <Info className="w-5 h-5 text-blue-500 mt-0.5 flex-shrink-0" />
                  <p className="text-[11px] text-blue-700 leading-relaxed font-medium">
                    Please ensure the photo is clear. Your contribution helps local government units prioritize cleanup drives.
                  </p>
                </div>
                <PostForm 
                  onSubmit={handlePostSubmit} 
                  selectedLocation={selectedLocation}
                  isSubmitting={isSubmitting}
                />
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
