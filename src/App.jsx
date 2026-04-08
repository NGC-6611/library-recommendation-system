import React, { useState, useEffect, useMemo } from 'react';
import { allBooks, genres } from './data';
import BookCard from './components/BookCard';
import { Sun, Moon, Search, Compass, BookMarked, Settings, Library as LibraryIcon, Sparkles, CheckCircle2, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { db } from './firebase'; 
import { doc, setDoc, onSnapshot } from 'firebase/firestore';

// --- 1. NEW: BOOK DETAILS MODAL ---
function BookModal({ book, isOpen, onClose, onToggle, isSaved }) {
  if (!book) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div 
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-6"
        >
          {/* Blur Backdrop */}
          <div className="absolute inset-0 bg-earth-900/60 backdrop-blur-xl" onClick={onClose} />
          
          <motion.div 
            initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }}
            className="relative w-full max-w-4xl bg-earth-100 dark:bg-earth-800 rounded-[2.5rem] overflow-hidden shadow-2xl flex flex-col md:flex-row border border-white/10"
          >
            <button onClick={onClose} className="absolute top-6 right-6 z-30 p-2 rounded-full bg-earth-900/20 text-earth-900 dark:text-white hover:bg-earth-900/40 transition">
              <X size={24} />
            </button>

            {/* Cover Side */}
            <div className="w-full md:w-2/5 h-80 md:h-auto">
              <img src={book.cover} alt={book.title} className="w-full h-full object-cover" />
            </div>

            {/* Content Side */}
            <div className="flex-1 p-10 flex flex-col">
              <div className="mb-6">
                <span className="text-sage-500 font-black uppercase tracking-[0.3em] text-[10px] mb-2 block">{book.genre}</span>
                <h2 className="text-4xl font-black mb-1 tracking-tighter leading-none">{book.title}</h2>
                <p className="text-xl text-earth-500 dark:text-earth-400 italic">by {book.author}</p>
              </div>

              <div className="flex-1 overflow-y-auto pr-4 mb-8 custom-scrollbar">
                <h4 className="text-earth-400 uppercase tracking-widest text-[10px] font-black mb-3">Synopsis</h4>
                <p className="text-earth-600 dark:text-earth-200 leading-relaxed text-lg">
                  {book.description || "A masterfully crafted narrative that dives deep into the complexities of its genre. This volume invites the reader on an intellectual journey through the halls of knowledge within the Lumina collection."}
                </p>
              </div>

              <div className="flex gap-4">
                <button 
                  onClick={() => onToggle(book.id)}
                  className={`flex-1 py-4 rounded-2xl font-black transition-all shadow-xl active:scale-95 ${isSaved ? 'bg-earth-200 text-earth-900' : 'bg-sage-500 text-white shadow-sage-500/30'}`}
                >
                  {isSaved ? 'Remove from Shelf' : 'Add to My Library'}
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// --- 2. SPOTLIGHT COMPONENT ---
function Spotlight({ book, onToggle, isSaved, onOpenModal }) {
  if (!book) return null;
  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="relative w-full h-112.5 rounded-3xl overflow-hidden mb-16 shadow-2xl group border border-white/5">
      <img src={book.cover} className="absolute inset-0 w-full h-full object-cover scale-110 blur-2xl opacity-20" />
      <div className="absolute inset-0 bg-linear-to-r from-earth-100 via-earth-100/60 to-transparent dark:from-earth-900 dark:via-earth-900/80 z-10" />
      <div className="relative z-20 h-full flex flex-col justify-center p-12 max-w-2xl">
        <span className="bg-sage-500/20 text-sage-500 px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-[0.3em] mb-6 w-fit">Weekly Spotlight</span>
        <h1 className="text-6xl font-black mb-4 leading-tight tracking-tighter text-earth-900 dark:text-white">{book.title}</h1>
        <p className="text-earth-500 dark:text-earth-300 text-lg mb-8 italic line-clamp-2">"{book.description}"</p>
        <div className="flex gap-4">
          <button onClick={() => onOpenModal(book)} className="px-10 py-4 bg-sage-500 text-white rounded-2xl font-bold shadow-xl shadow-sage-500/30 active:scale-95">
            Read Description
          </button>
          <button onClick={() => onToggle(book.id)} className={`px-10 py-4 rounded-2xl font-bold transition-all shadow-xl active:scale-95 border ${isSaved ? 'bg-earth-200 text-earth-900 border-transparent' : 'bg-transparent text-earth-900 dark:text-white border-earth-300 dark:border-white/10'}`}>
            {isSaved ? 'In Library' : 'Add to Library'}
          </button>
        </div>
      </div>
      <div className="absolute right-24 top-1/2 -translate-y-1/2 hidden lg:block z-20 pointer-events-none">
        <motion.img animate={{ y: [0, -25, 0], rotate: [6, 8, 6] }} transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }} src={book.cover} className="w-64 h-96 object-cover rounded-xl shadow-2xl border border-white/20" />
      </div>
    </motion.div>
  );
}

// --- 3. THE ONBOARDING (FIXED GRID SPACING) ---
function Onboarding({ onComplete }) {
  const [selected, setSelected] = useState([]);
  const samples = useMemo(() => allBooks.sort(() => 0.5 - Math.random()).slice(0, 10), []);

  const toggle = (id) => {
    if (selected.includes(id)) setSelected(selected.filter(i => i !== id));
    else if (selected.length < 3) setSelected([...selected, id]);
  };

  return (
    <div className="flex flex-col items-center justify-center py-10 px-4">
      <Sparkles className="text-sage-500 mb-6" size={48} />
      <h2 className="text-5xl font-black mb-2 tracking-tighter text-center">Personalize Lumina</h2>
      <p className="text-earth-400 mb-16 italic text-lg text-center">Pick 3 books to calibrate your recommendation engine.</p>
      
      {/* Improved Spacing Grid: Added gap-12 and padding to prevent overlaps */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-12 md:gap-16 mb-20 max-w-7xl">
        {samples.map(book => (
          <div key={book.id} onClick={() => toggle(book.id)} className="relative cursor-pointer transition-transform hover:scale-105 active:scale-95">
            <BookCard book={book} isMini={false} />
            {selected.includes(book.id) && (
              <motion.div initial={{ opacity: 0, scale: 0.5 }} animate={{ opacity: 1, scale: 1 }} className="absolute inset-0 bg-sage-500/40 rounded-2xl flex items-center justify-center backdrop-blur-sm border-4 border-sage-500 z-10">
                <CheckCircle2 className="text-white drop-shadow-lg" size={48} />
              </motion.div>
            )}
          </div>
        ))}
      </div>

      <button 
        disabled={selected.length < 3}
        onClick={() => onComplete(selected)}
        className="px-16 py-5 bg-sage-500 disabled:opacity-20 text-white rounded-2xl font-black text-xl shadow-2xl shadow-sage-500/40 transition-all hover:-translate-y-1 active:scale-95"
      >
        Initialize Library ({selected.length}/3)
      </button>
    </div>
  );
}

// --- 4. MAIN APPLICATION ---
function App() {
  const [activeTab, setActiveTab] = useState('discover');
  const [searchQuery, setSearchQuery] = useState('');
  const [userSeeds, setUserSeeds] = useState(() => JSON.parse(localStorage.getItem('seeds')) || []);
  const [myLibrary, setMyLibrary] = useState([]);
  const [darkMode, setDarkMode] = useState(true);
  const [selectedBook, setSelectedBook] = useState(null); // State for the details modal

  useEffect(() => {
    const root = window.document.documentElement;
    if (darkMode) root.classList.add('dark'); else root.classList.remove('dark');
  }, [darkMode]);

  useEffect(() => {
    const userId = "guest_user";
    const unsub = onSnapshot(doc(db, "users", userId), (doc) => {
      if (doc.exists()) setMyLibrary(doc.data().library || []);
    });
    return () => unsub();
  }, []);

  const toggleLibrary = async (id) => {
    const userId = "guest_user";
    const newLibrary = myLibrary.includes(id) 
      ? myLibrary.filter(item => item !== id) 
      : [...myLibrary, id];
    
    setMyLibrary(newLibrary);
    await setDoc(doc(db, "users", userId), { library: newLibrary }, { merge: true });
  };

  // 1. "WE THINK YOU'LL LIKE" (Based on the 3 Seed Books)
const seedMatches = useMemo(() => {
  if (userSeeds.length === 0) return [];
  const seedGenres = allBooks.filter(b => userSeeds.includes(b.id)).map(b => b.genre);
  
  return allBooks
    .filter(b => !userSeeds.includes(b.id) && !myLibrary.includes(b.id)) // Filter out already owned/picked
    .filter(b => seedGenres.includes(b.genre))
    .sort(() => 0.5 - Math.random())
    .slice(0, 10);
}, [userSeeds, myLibrary]);

// 2. "BASED ON CURRENT READS" (Based on your Bookmarks)
const libraryMatches = useMemo(() => {
  if (myLibrary.length === 0) return [];
  
  // Find authors you are currently "collecting"
  const currentAuthors = allBooks.filter(b => myLibrary.includes(b.id)).map(b => b.author);
  
  return allBooks
    .filter(b => !myLibrary.includes(b.id) && !userSeeds.includes(b.id))
    .filter(b => currentAuthors.includes(b.author)) // High priority for same author
    .sort(() => 0.5 - Math.random())
    .slice(0, 10);
}, [myLibrary, userSeeds]);

  const recommendations = useMemo(() => {
    if (userSeeds.length === 0) return allBooks.slice(0, 10);
    const seedBooks = allBooks.filter(b => userSeeds.includes(b.id));
    const likedGenres = seedBooks.map(b => b.genre);
    const likedAuthors = seedBooks.map(b => b.author);

    return allBooks
      .filter(b => !userSeeds.includes(b.id))
      .map(book => {
        let score = 0;
        if (likedGenres.includes(book.genre)) score += 5;
        if (likedAuthors.includes(book.author)) score += 10;
        return { ...book, score };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, 15);
  }, [userSeeds]);

  const filteredBooks = useMemo(() => {
    return allBooks.filter(book => 
      book.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      book.author.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [searchQuery]);

  const finishOnboarding = (seeds) => {
    setUserSeeds(seeds);
    localStorage.setItem('seeds', JSON.stringify(seeds));
  };

  return (
    <div className={`flex h-screen w-screen p-4 gap-4 bg-earth-100 dark:bg-earth-900 transition-colors duration-700 ${darkMode ? 'dark' : ''}`}>
      
      {/* 1. THE SIDEBAR */}
      <nav className="w-20 md:w-72 flex flex-col glass-pane rounded-3xl p-6 gap-3">
        <div className="flex items-center gap-4 px-4 py-8 mb-6">
          <div className="p-2.5 bg-sage-500 rounded-2xl text-white shadow-lg shadow-sage-500/30"><LibraryIcon size={24} /></div>
          {/* Logo updated for brightness in darkmode with glow */}
          <span className="hidden md:block text-2xl font-black tracking-tighter text-earth-900 dark:text-white dark:drop-shadow-[0_0_8px_rgba(255,255,255,0.4)]">
            LUMINA
          </span>
        </div>
        <NavItem icon={<Compass />} label="Discover" active={activeTab === 'discover'} onClick={() => setActiveTab('discover')} />
        <NavItem icon={<Search />} label="Search" active={activeTab === 'search'} onClick={() => setActiveTab('search')} />
        <NavItem icon={<BookMarked />} label="My Library" active={activeTab === 'library'} onClick={() => setActiveTab('library')} />
        
        <div className="mt-auto border-t border-earth-200 dark:border-white/5 pt-6">
          <button onClick={() => setDarkMode(!darkMode)} className="w-full flex items-center gap-4 p-4 rounded-2xl hover:bg-earth-200 dark:hover:bg-white/5 text-earth-500 dark:text-earth-300 transition-all">
            {darkMode ? <Sun className="text-amber-400" /> : <Moon className="text-sage-500" />}
            <span className="hidden md:block font-black text-xs uppercase tracking-widest">{darkMode ? 'Light Mode' : 'Dark Mode'}</span>
          </button>
        </div>
      </nav>

      {/* 2. THE MAIN WINDOW */}
      <main className="flex-1 glass-pane rounded-3xl overflow-hidden relative shadow-inner">
        <div className="h-full overflow-y-auto p-10 custom-scrollbar">
          <AnimatePresence mode="wait">
            {userSeeds.length < 3 ? (
              <motion.div key="onboarding" exit={{ opacity: 0, y: -20 }}><Onboarding onComplete={finishOnboarding} /></motion.div>
            ) : (
              <motion.div key="content" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                {activeTab === 'discover' && (
  <>
    {/* 1. Hero Spotlight */}
    <Spotlight 
      book={seedMatches[0] || allBooks[0]} 
      onToggle={toggleLibrary} 
      isSaved={myLibrary.includes(seedMatches[0]?.id)} 
      onOpenModal={setSelectedBook}
    />

    {/* 2. "We Think You'll Like" (Seed-based) */}
    {seedMatches.length > 0 && (
      <Section 
        title="Curated Lumina Matches" 
        books={seedMatches} 
        onToggle={toggleLibrary} 
        myLibrary={myLibrary} 
        onOpenModal={setSelectedBook} 
      />
    )}

    {/* 3. "Based on Current Reads" (Library-based) */}
    {libraryMatches.length > 0 && (
      <Section 
        title="Based on Your Shelf" 
        books={libraryMatches} 
        onToggle={toggleLibrary} 
        myLibrary={myLibrary} 
        onOpenModal={setSelectedBook} 
      />
    )}

    {/* 4. Original Genre Rows */}
    {genres.map(genre => (
      <Section 
        key={genre} 
        title={genre} 
        books={allBooks.filter(b => b.genre === genre).slice(0, 10)} 
        onToggle={toggleLibrary} 
        myLibrary={myLibrary} 
        onOpenModal={setSelectedBook} 
      />
    ))}
  </>
)}
                {activeTab === 'search' && (
                  <div className="max-w-4xl mx-auto pt-10">
                    <div className="relative mb-20">
                      <Search className="absolute left-8 top-1/2 -translate-y-1/2 text-earth-300" size={28} />
                      <input value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Search 500+ volumes..." className="w-full bg-earth-200/50 dark:bg-white/5 p-8 pl-20 rounded-4xl outline-none text-2xl border border-transparent focus:border-sage-500 transition-all shadow-inner" />
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-10">
                      {filteredBooks.map(book => <BookCard key={book.id} book={book} onFeedback={() => setSelectedBook(book)} isSaved={myLibrary.includes(book.id)} />)}
                    </div>
                  </div>
                )}
                {activeTab === 'library' && (
                  <div>
                    <h2 className="text-5xl font-black mb-12 tracking-tight">Your Shelf</h2>
                    {myLibrary.length === 0 ? (
                      <div className="h-64 flex flex-col items-center justify-center border-2 border-dashed border-earth-200 dark:border-white/5 rounded-3xl text-earth-400 font-medium italic">Your library is currently empty.</div>
                    ) : (
                      <div className="grid grid-cols-2 md:grid-cols-5 gap-10">
                        {allBooks.filter(b => myLibrary.includes(b.id)).map(book => <BookCard key={book.id} book={book} onFeedback={() => setSelectedBook(book)} isSaved={true} />)}
                      </div>
                    )}
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* 3. BOOK DETAIL POPUP (MODAL) */}
      {/* 3. BOOK DETAIL POPUP (MODAL) */}
<BookModal 
  book={selectedBook} 
  isOpen={!!selectedBook} 
  onClose={() => setSelectedBook(null)} 
  onToggle={toggleLibrary}
  // This line now correctly checks if the SELECTED book is in the library
  isSaved={selectedBook && myLibrary.includes(selectedBook.id)} 
/>
    </div>
  );
}

function Section({ title, books, onToggle, myLibrary, onOpenModal }) {
  return (
    <section className="mb-20">
      <h3 className="text-[10px] font-black uppercase tracking-[0.4em] text-earth-400 mb-8 px-2 flex items-center gap-4">
        <span className="w-12 h-px bg-earth-200 dark:bg-white/10" /> {title} <span className="flex-1 h-px bg-earth-200 dark:bg-white/10" />
      </h3>
      <div className="flex gap-8 overflow-x-auto pb-6 scrollbar-hide snap-x">
        {books.map(book => (
          <div key={book.id} className="snap-start" onClick={() => onOpenModal(book)}>
            <BookCard book={book} onFeedback={() => onToggle(book.id)} isSaved={myLibrary.includes(book.id)} />
          </div>
        ))}
      </div>
    </section>
  );
}

function NavItem({ icon, label, active, onClick }) {
  return (
    <button onClick={onClick} className={`w-full flex items-center gap-5 p-4 rounded-2xl transition-all duration-500 group ${active ? 'bg-sage-500 text-white shadow-2xl shadow-sage-500/40 scale-103 z-10' : 'text-earth-400 dark:text-earth-300 hover:bg-earth-200 dark:hover:bg-white/5'}`}>
      <div className={active ? 'scale-110' : 'group-hover:scale-110'}>{icon}</div>
      <span className="hidden md:block font-black text-xs uppercase tracking-widest">{label}</span>
    </button>
  );
}

export default App;