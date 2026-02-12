
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Check, Minus, Plus, ChevronDown, Heart } from 'lucide-react';
import { Product } from './types';
import CartItem from './components/CartItem';

const MOCK_RENT_ITEMS: Product[] = Array(6).fill(null).map((_, i) => ({
  id: `rent-${i}`,
  brand: 'BNTO PRESTIGE',
  name: 'Lace Silhouette Dress',
  price: 99,
  image: `https://picsum.photos/seed/bnto${i}/300/400`,
  size: 'W24',
  quantity: 1,
  type: 'RENT'
}));

const MOCK_BUY_ITEMS: Product[] = [
  {
    id: 'buy-1',
    brand: 'BNTO CLASSIC',
    name: 'Evening Silk Wrap',
    price: 129,
    image: 'https://picsum.photos/seed/bnto99/300/400',
    size: 'W24',
    quantity: 1,
    type: 'BUY'
  }
];

export default function App() {
  const [rentItems, setRentItems] = useState<Product[]>(MOCK_RENT_ITEMS);
  const [buyItems, setBuyItems] = useState<Product[]>(MOCK_BUY_ITEMS);
  // Always true on mount to trigger guide every refresh
  const [showGuide, setShowGuide] = useState(true);

  const handleRemove = (id: string, type: 'RENT' | 'BUY') => {
    if (type === 'RENT') {
      setRentItems(prev => prev.filter(item => item.id !== id));
    } else {
      setBuyItems(prev => prev.filter(item => item.id !== id));
    }
  };

  const handleMoveToBuy = (item: Product) => {
    setRentItems(prev => prev.filter(i => i.id !== item.id));
    setBuyItems(prev => [...prev, { ...item, type: 'BUY' }]);
  };

  return (
    <div className="max-w-md mx-auto bg-white min-h-screen relative font-sans overflow-x-hidden shadow-2xl">
      {/* Header */}
      <header className="flex items-center justify-between p-4 border-b sticky top-0 bg-white z-20">
        <div className="flex items-center gap-2">
          <h1 className="text-xl font-bold tracking-tight">MY BNTO</h1>
          <span className="bg-emerald-100 text-emerald-600 text-[10px] px-2 py-0.5 rounded font-bold uppercase tracking-wider">Subscribed</span>
        </div>
        <button className="p-1 active:scale-95 transition-transform">
          <X className="w-6 h-6 text-gray-800" />
        </button>
      </header>

      {/* Rent Section Header */}
      <div className="p-4 flex items-center justify-between border-b bg-white">
        <div className="flex items-center gap-3">
          <div className="w-5 h-5 bg-black rounded-sm flex items-center justify-center">
            <Check className="w-3.5 h-3.5 text-white stroke-[3px]" />
          </div>
          <span className="font-bold text-sm tracking-wide uppercase">RENT({rentItems.length})</span>
          <span className="border border-gray-300 px-2 py-0.5 text-[10px] rounded text-gray-600 font-bold uppercase">Unlocked</span>
        </div>
        <button className="w-8 h-8 bg-gray-100 rounded-sm flex items-center justify-center active:bg-gray-200 transition-colors">
          <Minus className="w-4 h-4" />
        </button>
      </div>

      {/* Slots Progress Bar */}
      <div className="px-4 py-3 flex gap-1.5 border-b">
        {[...Array(6)].map((_, i) => (
          <div 
            key={i} 
            className={`h-4 flex-1 transition-colors duration-500 ${i < rentItems.length ? 'bg-[#D2CBC2]' : 'bg-gray-100'}`}
          />
        ))}
      </div>

      {/* Rent Items List */}
      <div className="divide-y">
        <AnimatePresence mode="popLayout">
          {rentItems.map((item, index) => (
            <CartItem 
              key={item.id} 
              item={item} 
              onRemove={() => handleRemove(item.id, 'RENT')}
              onMoveToBuy={() => handleMoveToBuy(item)}
              showGuide={index === 0 && showGuide}
            />
          ))}
        </AnimatePresence>
      </div>

      {/* Buy Section Header */}
      <div className="p-4 flex items-center justify-between border-t border-b bg-white mt-4">
        <div className="flex items-center gap-3">
          <div className="w-5 h-5 bg-black rounded-sm flex items-center justify-center">
            <Check className="w-3.5 h-3.5 text-white stroke-[3px]" />
          </div>
          <span className="font-bold text-sm tracking-wide uppercase">BUY({buyItems.length})</span>
        </div>
        <button className="w-8 h-8 bg-gray-100 rounded-sm flex items-center justify-center active:bg-gray-200">
          <Minus className="w-4 h-4" />
        </button>
      </div>

      {/* Buy Items List */}
      <div className="divide-y mb-32">
        <AnimatePresence mode="popLayout">
          {buyItems.map(item => (
            <CartItem 
              key={item.id} 
              item={item} 
              onRemove={() => handleRemove(item.id, 'BUY')}
            />
          ))}
        </AnimatePresence>
      </div>

      {/* Footer / Checkout */}
      <div className="fixed bottom-0 left-0 right-0 max-w-md mx-auto p-4 bg-white/80 backdrop-blur-md border-t z-20">
        <button className="w-full bg-[#1A1A1A] py-4 rounded-sm text-center font-bold text-sm tracking-widest uppercase text-white shadow-lg active:scale-[0.98] transition-all">
          PROCEED TO CHECKOUT
        </button>
      </div>
    </div>
  );
}
