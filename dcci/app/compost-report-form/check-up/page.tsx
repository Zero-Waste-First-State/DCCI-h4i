'use client';

import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { FaArrowLeft } from 'react-icons/fa';
import { useState } from 'react';

const options = [
  { label: 'Add Material to Bin', path: '/compost-report-form/add-material' },
  { label: 'Measure Bin', path: '/compost-report-form/measure-bin' },
  { label: 'Move Bins', path: '/compost-report-form/moving-day' },
  { label: 'Finished Compost', path: '/compost-report-form/finished-compost' },
];

export default function CheckUpPage() {
  const router = useRouter();
  const [selected, setSelected] = useState<string | null>(null);

  const handleBack = () => {
    router.back();
  };

  const handleSelect = (label: string, path: string) => {
    setSelected(label);
    setTimeout(() => {
      router.push(path);
    }, 150);
  };

  return (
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

      <p
        style={{
          position: 'absolute',
          top: '151px',
          left: '1px',
          fontSize: '28px',
          fontWeight: 'bold',
          color: '#000000',
        }}
      >
        Are you finished at the site today?
      </p>

      <button
        onClick={() => router.push('/compost-report-form/litter-questions')}
        style={{
          position: 'absolute',
          top: '200px',
          left: '16px',
          width: '396px',
          height: '65px',
          borderRadius: '26px',
          backgroundColor: '#37BA58',
          border: '1px solid #00723B',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          boxShadow: '0 2px 4px rgba(0,0,0,0.2)',
        }}
      >
        <span style={{ fontSize: '20px', fontWeight: 'bold', color: '#FFFFFF' }}>
          I am done
        </span>
      </button>

      {options.map((opt, i) => {
        const top = 290 + i * 93;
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
              cursor: 'pointer',
            }}
          >
            <span
              style={{
                fontSize: '20px',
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
  );
}
