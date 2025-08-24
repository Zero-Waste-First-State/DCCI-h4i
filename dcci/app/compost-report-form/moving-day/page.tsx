'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { FaArrowLeft, FaArrowRight } from 'react-icons/fa';

export default function MovingDayPage() {
  const router = useRouter();

  const [selectedOptions, setSelectedOptions] = useState<string[]>([]);

  const handleToggle = (label: string) => {
    setSelectedOptions(prev =>
      prev.includes(label)
        ? prev.filter(opt => opt !== label)
        : [...prev, label]
    );
  };

  const handleBack = () => {
    router.back();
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
          height: '1067px',
          margin: '0 auto',
          backgroundColor: '#FFFFFF',
          borderRadius: '21px',
          position: 'relative',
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

        <div
          style={{
            position: 'absolute',
            top: '135px',
            left: '16px',
            width: '396px',
            height: '65px',
            borderRadius: '26px',
            backgroundColor: '#00723B',
            border: '1px solid #37BA58',
            boxShadow: '0 2px 4px rgba(0,0,0,0.2)',
            display: 'flex',
            alignItems: 'center',
            paddingLeft: '46px',
          }}
        >
          <span style={{ fontSize: '24px', fontWeight: 'bold', color: '#000000' }}>
            It&apos;s moving day for the piles!
          </span>
        </div>

        <p style={{ position: 'absolute', top: '219px', left: '10px', fontSize: '24px', color: '#000000' }}>
          Which pile(s) did you move?
        </p>
        <p style={{ position: 'absolute', top: '253px', left: '10px', fontSize: '24px', color: '#8F8F8F' }}>
          (Check all that apply)
        </p>

        {[
          'Pile in Bin 1 to Bin 2',
          'Pile in Bin 2 to Bin 3',
          'Pile in Bin 3 to Bin 4',
          'Pile in Bin 4 to Steel Bins',
        ].map((label, index) => {
          const top = 289 + index * 93;
          return (
            <button
              key={label}
              onClick={() => handleToggle(label)}
              style={{
                position: 'absolute',
                top: `${top}px`,
                left: '11px',
                width: '396px',
                height: '65px',
                borderRadius: '26px',
                backgroundColor: selectedOptions.includes(label) ? '#37BA58' : '#FFFFFF',
                border: '1px solid #00723B',
                boxShadow: '0 2px 4px rgba(0,0,0,0.2)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <span
                style={{
                  fontSize: '20px',
                  fontWeight: 'bold',
                  color: '#000000',
                }}
              >
                {label}
              </span>
            </button>
          );
        })}

        <p
          style={{
            position: 'absolute',
            top: '652px',
            left: '10px',
            fontSize: '24px',
            color: '#000000',
            width: '418px',
          }}
        >
          Approximately how many gallons of finished compost did you take from the site today?
        </p>

        <input
          placeholder="Your answer"
          style={{
            position: 'absolute',
            top: '771px',
            left: '11px',
            width: '396px',
            height: '57px',
            borderRadius: '16px',
            backgroundColor: '#EEEEEE',
            border: '1px solid #ACACAC',
            paddingLeft: '13px',
            fontSize: '20px',
            color: '#8F8F8F',
          }}
        />

        <button
          onClick={() => router.push('/compost-report-form/check-up')} 
          style={{
            position: 'absolute',
            top: '850px',
            left: '41px',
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
