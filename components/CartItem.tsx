
import React, { useEffect, useState, useRef } from 'react';
import { motion, useMotionValue, useAnimationControls } from 'framer-motion';
import { Product } from '../types';
import { ChevronDown, Heart } from 'lucide-react';

interface CartItemProps {
  item: Product;
  onRemove: () => void;
  onMoveToBuy?: () => void;
  showGuide?: boolean;
}

const CartItem: React.FC<CartItemProps> = ({ item, onRemove, onMoveToBuy, showGuide }) => {
  const x = useMotionValue(0);
  const controls = useAnimationControls();
  const handControls = useAnimationControls();
  const [isGuided, setIsGuided] = useState(false);
  const isInterrupted = useRef(false);
  
  const ACTION_WIDTH = 200;
  
  useEffect(() => {
    if (showGuide && !isGuided) {
      const runGuide = async () => {
        // Initial delay for smooth entry
        await new Promise(resolve => setTimeout(resolve, 1200));
        if (isInterrupted.current) return;

        const performSwipe = async () => {
          if (isInterrupted.current) return;
          
          // Initial State: Positioned near the right side of the card
          handControls.set({ x: 120, opacity: 0, scale: 0.7, rotate: 10 });
          
          // 1. Hand appears and "clicks" (slight scale up)
          await handControls.start({ 
            opacity: 1, 
            scale: 1, 
            rotate: 0,
            transition: { duration: 0.4, ease: "easeOut" } 
          });
          
          if (isInterrupted.current) return;
          
          // 2. Sync move: Hand and Card slide left
          await Promise.all([
            controls.start({
              x: -ACTION_WIDTH,
              transition: { duration: 1.2, ease: [0.16, 1, 0.3, 1] }
            }),
            handControls.start({
              x: -ACTION_WIDTH + 120, 
              transition: { duration: 1.2, ease: [0.16, 1, 0.3, 1] }
            })
          ]);

          // 3. Pause at the reveal
          await new Promise(resolve => setTimeout(resolve, 1000));
          if (isInterrupted.current) return;

          // 4. Return to home position
          await Promise.all([
            controls.start({
              x: 0,
              transition: { duration: 0.8, ease: [0.32, 0.72, 0, 1] }
            }),
            handControls.start({
              opacity: 0,
              x: 120,
              scale: 0.7,
              transition: { duration: 0.6, ease: "easeIn" }
            })
          ]);
        };

        // Play 2 times as requested
        await performSwipe();
        if (!isInterrupted.current) {
          await new Promise(resolve => setTimeout(resolve, 600));
          await performSwipe();
        }
        
        setIsGuided(true);
      };
      
      runGuide();
    }
  }, [showGuide, isGuided, controls, handControls]);

  const handleDragStart = () => {
    isInterrupted.current = true;
    handControls.stop();
    handControls.set({ opacity: 0 });
    controls.stop();
  };

  const handleDragEnd = (_: any, info: any) => {
    if (info.offset.x < -80) {
      controls.start({ x: -ACTION_WIDTH });
    } else {
      controls.start({ x: 0 });
    }
  };

  return (
    <div className="relative overflow-hidden bg-white select-none">
      {/* Action Buttons Layer (Behind) */}
      <div className="absolute inset-0 flex justify-end z-0">
        {onMoveToBuy && (
          <button 
            onClick={onMoveToBuy}
            className="w-[100px] h-full bg-[#1A1A1A] text-white flex flex-col items-center justify-center px-4"
          >
            <span className="text-[10px] font-bold tracking-[0.12em] uppercase leading-tight text-center">Move to<br/>Buy</span>
          </button>
        )}
        <button 
          onClick={onRemove}
          className="w-[100px] h-full bg-[#B0B0B0] text-white flex items-center justify-center"
        >
          <span className="text-[10px] font-bold tracking-[0.12em] uppercase">Remove</span>
        </button>
      </div>

      {/* Swipeable Product Content Layer */}
      <motion.div
        drag="x"
        dragConstraints={{ left: -ACTION_WIDTH, right: 0 }}
        dragElastic={0.05}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
        animate={controls}
        style={{ x }}
        className="relative bg-white flex p-4 gap-4 touch-pan-y z-10 border-b border-gray-50"
      >
        <div className="flex items-center justify-center">
            <div className="w-5 h-5 border-[1.5px] border-black rounded-sm flex items-center justify-center bg-white cursor-pointer">
                <div className="w-2.5 h-2.5 bg-black rounded-[0.5px]" />
            </div>
        </div>

        <div className="relative w-28 h-36 bg-gray-50 flex-shrink-0">
          <img 
            src={item.image} 
            alt={item.name} 
            className="w-full h-full object-cover"
          />
          <button className="absolute top-2 right-2 text-white/90">
            <Heart className="w-4 h-4 fill-white/20" />
          </button>
        </div>

        <div className="flex-1 flex flex-col justify-between py-1 overflow-hidden">
          <div>
            <h3 className="text-[13px] font-black leading-tight truncate uppercase tracking-tight">{item.brand}</h3>
            <p className="text-[13px] text-gray-500 mt-0.5 truncate">{item.name}</p>
            <p className="text-sm font-bold mt-2 font-mono">${item.price}</p>
          </div>

          <div className="flex items-end justify-between">
            <div className="flex items-center gap-1 border border-gray-200 px-3 py-1.5 rounded-sm min-w-[70px] justify-between cursor-pointer active:bg-gray-100 transition-colors">
              <span className="text-[11px] font-bold uppercase">{item.size}</span>
              <ChevronDown className="w-3.5 h-3.5 text-gray-400" />
            </div>
            <div className="mb-1.5">
              <span className="text-[11px] font-bold text-gray-400 tracking-wider">x{item.quantity}</span>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Guidance Layer - Topmost UI */}
      {showGuide && !isGuided && (
        <motion.div
          animate={handControls}
          initial={{ opacity: 0, x: 120, y: 0, scale: 0.7 }}
          className="absolute inset-0 z-[100] pointer-events-none flex items-center justify-center"
        >
          <div className="flex flex-col items-center">
            {/* 3D Clay Hand SVG with Fixed Aspect Ratio to Prevent Deformation */}
            <svg 
              width="90" 
              height="90" 
              viewBox="0 0 100 100" 
              fill="none" 
              xmlns="http://www.w3.org/2000/svg" 
              preserveAspectRatio="xMidYMid meet"
              className="drop-shadow-[0_12px_24px_rgba(0,0,0,0.3)] overflow-visible"
            >
              <defs>
                <linearGradient id="clay_hand_gradient" x1="50" y1="20" x2="50" y2="100" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#FFDBC7" />
                  <stop offset="50%" stopColor="#FBB08E" />
                  <stop offset="100%" stopColor="#E58F75" />
                </linearGradient>
                <filter id="clay_depth" x="-50%" y="-50%" width="200%" height="200%">
                  <feGaussianBlur in="SourceAlpha" stdDeviation="2" result="blur" />
                  <feOffset dx="2" dy="2" result="offset" />
                  <feComposite in="SourceGraphic" in2="offset" operator="over" />
                </filter>
              </defs>
              
              {/* Hand Shape (Claymorphism style) */}
              <g filter="url(#clay_depth)">
                {/* Palm and fingers - simplified to prevent distortion */}
                <rect x="35" y="45" width="45" height="40" rx="20" fill="url(#clay_hand_gradient)" />
                {/* Index finger pointing up */}
                <rect x="40" y="15" width="16" height="45" rx="8" fill="url(#clay_hand_gradient)" />
                {/* Other folded fingers (visual hint) */}
                <rect x="58" y="38" width="14" height="25" rx="7" fill="url(#clay_hand_gradient)" opacity="0.9" />
                <rect x="74" y="45" width="12" height="20" rx="6" fill="url(#clay_hand_gradient)" opacity="0.8" />
                {/* Thumb */}
                <rect x="20" y="48" width="22" height="14" rx="7" fill="url(#clay_hand_gradient)" transform="rotate(-30 20 48)" />
              </g>

              {/* Clay highlights */}
              <ellipse cx="48" cy="22" rx="3" ry="6" fill="white" fillOpacity="0.3" />
              <ellipse cx="65" cy="50" rx="4" ry="4" fill="white" fillOpacity="0.1" />
            </svg>
            
            <div className="mt-2 scale-90">
               <span className="bg-black text-white text-[11px] font-black uppercase tracking-[0.4em] px-6 py-2.5 rounded-full shadow-2xl border border-white/20 whitespace-nowrap">
                 Swipe Left
               </span>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
};

export default CartItem;
