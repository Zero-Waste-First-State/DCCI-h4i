'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { FaArrowLeft, FaArrowRight } from 'react-icons/fa';

export default function BrownsBinsPage() {
  const router = useRouter();

  const [binAChecked, setBinAChecked] = useState(false);
  const [binBChecked, setBinBChecked] = useState(false);
  const [neitherChecked, setNeitherChecked] = useState(false);

  const handleBack = () => {
    router.back();
  };

  const toggle = (setter: (v: boolean) => void, state: boolean) => {
    setter(!state);
  };

  return (
  <main className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#FFFFFF' }}>
    <motion.main
      initial={{ x: 300, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      exit={{ x: -300, opacity: 0 }}
      transition={{ duration: 0.4, ease: 'easeInOut' }}
      style={{
        width: '428px',
        height: '1132px',
        margin: '0 auto',
        backgroundColor: '#FFFFFF',
        borderRadius: '21px',
        position: 'relative',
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

      {/* Top Green Banner */}
      <div
        style={{
          position: 'absolute',
          top: '127px',
          left: '16px',
          width: '396px',
          height: '65px',
          borderRadius: '26px',
          backgroundColor: '#00723B',
          border: '1px solid #37BA58',
          boxShadow: '0 2px 4px rgba(0,0,0,0.2)',
          display: 'flex',
          alignItems: 'center',
          paddingLeft: '12px',
        }}
      >
        <span style={{ fontSize: '24px', fontWeight: 'bold', color: '#000000' }}>
          Adding material to the Browns Bins
        </span>
      </div>

      {/* Question 1 */}
      <p
        style={{
          position: 'absolute',
          top: '231px',
          left: '5px',
          width: '418px',
          fontSize: '24px',
          color: '#000000',
        }}
      >
        How many <b><u>gallons</u></b> of brown material did you add to <b><u>Browns Bin A</u></b>?
      </p>

      <input
        placeholder="Your answer"
        style={{
          position: 'absolute',
          top: '314px',
          left: '16px',
          width: '396px',
          height: '57px',
          borderRadius: '16px',
          backgroundColor: '#EEEEEE',
          border: '1px solid #ACACAC',
          fontSize: '20px',
          paddingLeft: '13px',
          color: '#8F8F8F',
        }}
      />

      {/* Question 2 */}
      <p
        style={{
          position: 'absolute',
          top: '410px',
          left: '5px',
          width: '418px',
          fontSize: '24px',
          color: '#000000',
        }}
      >
        How many <b><u>gallons</u></b> of brown material did you add to <b><u>Browns Bin B</u></b>?
      </p>

      <input
        placeholder="Your answer"
        style={{
          position: 'absolute',
          top: '490px',
          left: '19px',
          width: '396px',
          height: '57px',
          borderRadius: '16px',
          backgroundColor: '#EEEEEE',
          border: '1px solid #ACACAC',
          fontSize: '20px',
          paddingLeft: '14px',
          color: '#8F8F8F',
        }}
      />

      {/* Question 3 */}
      <p
        style={{
          position: 'absolute',
          top: '557px',
          left: '5px',
          width: '418px',
          fontSize: '24px',
          color: '#000000',
        }}
      >
        Are either Browns bin piles at the red, <b>NO FILL LINE</b>?
      </p>

      <p
        style={{
          position: 'absolute',
          top: '623px',
          left: '5px',
          fontSize: '24px',
          color: '#8F8F8F',
        }}
      >
        (Check all that apply)
      </p>

      {/* Check Options */}
      <button
        onClick={() => toggle(setBinAChecked, binAChecked)}
        style={{
          position: 'absolute',
          top: '674px',
          left: '19px',
          width: '396px',
          height: '65px',
          borderRadius: '26px',
          backgroundColor: binAChecked ? '#37BA58' : '#FFFFFF',
          border: '1px solid #00723B',
          boxShadow: '0 2px 4px rgba(0,0,0,0.2)',
          display: 'flex',
          alignItems: 'center',
          paddingLeft: '12px',
        }}
      >
        <span style={{ fontSize: '20px', fontWeight: 'bold', color: '#000000' }}>
          Browns Bin A pile is at/near the red line
        </span>
      </button>

      <button
        onClick={() => toggle(setBinBChecked, binBChecked)}
        style={{
          position: 'absolute',
          top: '766px',
          left: '19px',
          width: '396px',
          height: '65px',
          borderRadius: '26px',
          backgroundColor: binBChecked ? '#37BA58' : '#FFFFFF',
          border: '1px solid #00723B',
          boxShadow: '0 2px 4px rgba(0,0,0,0.2)',
          display: 'flex',
          alignItems: 'center',
          paddingLeft: '12px',
        }}
      >
        <span style={{ fontSize: '20px', fontWeight: 'bold', color: '#000000' }}>
          Browns Bin B pile is at/near the red line
        </span>
      </button>

      <button
        onClick={() => toggle(setNeitherChecked, neitherChecked)}
        style={{
          position: 'absolute',
          top: '858px',
          left: '19px',
          width: '396px',
          height: '65px',
          borderRadius: '26px',
          backgroundColor: neitherChecked ? '#37BA58' : '#FFFFFF',
          border: '1px solid #00723B',
          boxShadow: '0 2px 4px rgba(0,0,0,0.2)',
          display: 'flex',
          alignItems: 'center',
          paddingLeft: '12px',
        }}
      >
        <span style={{ fontSize: '20px', fontWeight: 'bold', color: '#000000' }}>
          Neither pile is at/near the red line
        </span>
      </button>

      {/* NEXT Button */}
      <button
        onClick={() => router.push('/volunteer-form/check-up')}
        style={{
          position: 'absolute',
          top: '987px',
          left: '47px',
          width: '334px',
          height: '118px',
          backgroundColor: '#FFFFFF',
          border: '2px solid #37BA58',
          borderRadius: '69px',
          boxShadow: '0 2px 4px rgba(0,0,0,0.2)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '16px',
          cursor: 'pointer',
        }}
      >
        <span
          style={{
            fontFamily: 'Lalezar, sans-serif',
            fontSize: '64px',
            color: '#37BA58',
            lineHeight: '64px',
          }}
        >
          NEXT
        </span>
        <FaArrowRight
          style={{
            width: '60px',
            height: '60px',
            color: '#37BA58',
          }}
        />
      </button>
    </motion.main>
    </main>
  );
}
