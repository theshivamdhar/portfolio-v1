import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export function BarcodeScanner({ children }: { children: React.ReactNode }) {
  const [isHovered, setIsHovered] = useState(false);
  const [showReceipt, setShowReceipt] = useState(false);
  const [scanCount, setScanCount] = useState(0);

  const handleClick = () => {
    setScanCount((n) => n + 1);
    if (showReceipt) return;
    setShowReceipt(true);
    setTimeout(() => setShowReceipt(false), 3500);
  };

  return (
    <div
      data-cursor="scan"
      style={{ position: 'relative', display: 'inline-block' }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={handleClick}
    >
      {/* Barcode content — overflow hidden clips the scan line */}
      <div style={{ position: 'relative', overflow: 'hidden' }}>
        {children}

        <AnimatePresence>
          {isHovered && (
            <motion.div
              key={`scan-${scanCount}`}
              style={{
                position: 'absolute',
                left: 0,
                right: 0,
                height: '2px',
                background: 'var(--red)',
                opacity: 0.75,
                pointerEvents: 'none',
                zIndex: 10,
              }}
              initial={{ top: '0%' }}
              animate={{ top: '100%' }}
              exit={{ opacity: 0, transition: { duration: 0.1 } }}
              transition={{ duration: 0.55, ease: 'linear', repeat: Infinity, repeatType: 'loop' }}
            />
          )}
        </AnimatePresence>
      </div>

      {/* Receipt popup — outside overflow:hidden so it can appear above */}
      <AnimatePresence>
        {showReceipt && (
          <motion.div
            style={{
              position: 'absolute',
              bottom: 'calc(100% + 10px)',
              left: '50%',
              background: 'var(--ink)',
              color: 'var(--paper)',
              fontFamily: 'var(--ff-mono)',
              fontSize: '11px',
              letterSpacing: '0.12em',
              lineHeight: 1.9,
              padding: '14px 18px',
              whiteSpace: 'nowrap',
              zIndex: 200,
              pointerEvents: 'none',
              transformOrigin: 'bottom center',
            }}
            initial={{ opacity: 0, y: 8, scaleY: 0.85, x: '-50%' }}
            animate={{ opacity: 1, y: 0, scaleY: 1, x: '-50%' }}
            exit={{ opacity: 0, y: 4, x: '-50%', transition: { duration: 0.15 } }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
          >
            ITEM: SHIVAM DHAR<br />
            QTY: 1<br />
            CONDITION: CAFFEINATED<br />
            PRICE: NEGOTIABLE<br />
            <span style={{ opacity: 0.4 }}>{'─'.repeat(22)}</span><br />
            THANK YOU FOR BROWSING
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
