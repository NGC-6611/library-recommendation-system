import { motion } from "framer-motion";
import { Heart, Bookmark, ThumbsDown, Info } from "lucide-react";

export default function BookCard({ book, onFeedback, isSaved, isSelected, isMini }) {
  return (
    <motion.div
      whileHover={!isMini ? { scale: 1.05, y: -5 } : { scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      // Clicking the card itself can trigger the selection for onboarding
      onClick={() => onFeedback && onFeedback(book.id)}
      className={`relative flex-none rounded-2xl overflow-hidden cursor-pointer shadow-xl bg-earth-800 transition-all duration-500
        ${isMini ? 'w-32 h-48' : 'w-48 h-72'}
        ${isSelected ? 'ring-4 ring-sage-500 ring-offset-4 ring-offset-earth-900 scale-95' : 'ring-0'}
      `}
    >
      {/* Book Cover Image */}
      <img
        src={book.cover || `https://picsum.photos/seed/${book.id}/400/600`}
        alt={book.title}
        className="w-full h-full object-cover"
      />

      {/* "Saved" Badge - Always visible if book is in library */}
      {isSaved && !isSelected && (
        <div className="absolute top-3 left-3 z-30 bg-sage-500 text-white p-1.5 rounded-lg shadow-lg">
          <Bookmark size={14} fill="currentColor" />
        </div>
      )}

      {/* Modern Overlay - Detailed View on Hover */}
      {!isMini && (
        <div className="absolute inset-0 bg-linear-to-t from-earth-950 via-earth-900/60 to-transparent opacity-0 hover:opacity-100 transition-all duration-300 p-4 flex flex-col justify-end">
          <div className="transform translate-y-4 hover:translate-y-0 transition-transform duration-300">
            <h3 className="text-white font-black text-xs leading-tight mb-1 line-clamp-2">{book.title}</h3>
            <p className="text-earth-400 text-[9px] font-bold uppercase tracking-wider mb-3">{book.author}</p>
            
            {/* Interaction Row - This fuels the Decision Tree */}
            <div className="flex items-center justify-between border-t border-white/10 pt-3">
              <div className="flex gap-2">
                <button 
                  onClick={(e) => { e.stopPropagation(); onFeedback(book.id); }}
                  title={isSaved ? "Remove from Library" : "Add to Library"}
                  className={`p-2 rounded-xl backdrop-blur-md transition-all ${isSaved ? 'bg-sage-500 text-white' : 'bg-white/10 text-white hover:bg-sage-500'}`}
                >
                  <Heart size={14} fill={isSaved ? "currentColor" : "none"} />
                </button>
                <button 
                  onClick={(e) => e.stopPropagation()}
                  className="p-2 rounded-xl bg-white/10 text-white hover:bg-red-500 transition-all"
                >
                  <ThumbsDown size={14} />
                </button>
              </div>
              
              <button className="text-earth-400 hover:text-white transition">
                <Info size={14} />
              </button>
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
}