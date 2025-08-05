'use client';

import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { FaArrowLeft } from 'react-icons/fa';
import { useState } from 'react';

const options = [
  { label: 'Adding material to the Browns Bins', path: '/volunteer-form/browns-bins' },
  { label: "It's moving day for the piles!", path: '/volunteer-form/moving-day' },
  { label: 'Adding material to Bin 1 (lasagna layer)', path: '/volunteer-form/bin1-lasagna' },
  { label: 'Bin 2 Measurements', path: '/volunteer-form/bin2-measurements' },
  { label: 'Bin 3 Measurements', path: '/volunteer-form/bin3-measurements' },
  { label: 'Bin 4 Measurements', path: '/volunteer-form/bin4-measurements' },
  { label: 'Steel Bins Measurements', path: '/volunteer-form/steel-bins' },
  { label: 'Picked up Finished Compost', path: '/volunteer-form/picked-up' },
];

export default function TasksPage() {
  const router = useRouter();
  const [selected, setSelected] = useState<string | null>(null);

  const handleBack = () => {
    router.back(); // Navigate to previous page
  };

  const handleSelect = (label: string, path: string) => {
    setSelected(label);
    setTimeout(() => {
      router.push(path);
    }, 150); // slight delay for visual feedback
  };

  return (
  <main className ="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#FFFFFF' }}>
    <motion.main
      initial={{ x: 300, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      exit={{ x: -300, opacity: 0 }}
      transition={{ duration: 0.4, ease: 'easeInOut' }}
      className="relative"
      style={{
        width: '428px',
        height: '1132px',
        margin: '0 auto',
        backgroundColor: '#FFFFFF',
        borderRadius: '21px',
        padding: '24px',
        fontFamily: 'PT Sans, sans-serif',
      }}
    >
      {/* Back Button */}
      <button
        onClick={handleBack}
        style={{
          position: 'absolute',
          top: '35px',
          left: '16px',
          width: '78px',
          height: '78px',
          borderRadius: '50%',
          backgroundColor: '#FB3939',
          opacity: 0.84,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          border: 'none',
        }}
      >
        <FaArrowLeft
          style={{
            transform: 'rotate(0deg)',
            stroke: '#FFFFFF',
            strokeWidth: '6px',
            fontSize: '49px',
            color: '#FFFFFF',
          }}
        />
      </button>

      {/* Header */}
      <h1
        style={{
          position: 'absolute',
          top: '25px',
          left: '117px',
          fontSize: '48px',
          fontFamily: 'Lalezar, sans-serif',
          color: '#000000',
        }}
      >
        Compost Log:
      </h1>

      <h2
        style={{
          position: 'absolute',
          top: '72px',
          left: '117px',
          fontSize: '36px',
          fontFamily: 'Lalezar, sans-serif',
          color: '#8F8F8F',
        }}
      >
        PFD Talley Day Park
      </h2>

      {/* Instruction */}
      <p
        style={{
          position: 'absolute',
          top: '151px',
          left: '26px',
          fontSize: '32px',
          fontWeight: 'bold',
          color: '#000000',
        }}
      >
        What are you doing today?
      </p>
      <p
        style={{
          position: 'absolute',
          top: '196px',
          left: '106px',
          fontSize: '24px',
          color: '#8F8F8F',
        }}
      >
        (Please select one)
      </p>

      {/* Buttons */}
      {options.map((opt, i) => {
        const top = 258 + i * 93; // vertical spacing between buttons
        const selectedFill = selected === opt.label ? '#37BA58' : '#FFFFFF';

        return (
          <button
            key={opt.label}
            onClick={() => handleSelect(opt.label, opt.path)}
            style={{
              position: 'absolute',
              top: `${top}px`,
              left: '16px',
              width: '396px',
              height: '65px',
              borderRadius: '26px',
              backgroundColor: selectedFill,
              border: '1px solid #00723B',
              boxShadow: '0 2px 4px rgba(0,0,0,0.2)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '0 20px',
              textAlign: 'center',
              cursor: 'pointer',
            }}
          >
            <span
              style={{
                fontSize: i === 6 || i === 7 ? '25px' : '20px',
                fontWeight: 'bold',
                color: '#000000',
              }}
            >
              {opt.label}
            </span>
          </button>
        );
      })}
    </motion.main>
  </main>
  );
}
