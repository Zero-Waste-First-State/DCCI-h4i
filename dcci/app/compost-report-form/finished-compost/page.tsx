'use client';

import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { FaArrowLeft, FaArrowRight } from 'react-icons/fa';

export default function FinishedCompostPage() {
  const router = useRouter();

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

        <button onClick={() => router.back()} style={{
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
        }}>
          <FaArrowLeft style={{ fontSize: '49px', color: '#FFFFFF' }} />
        </button>


        <h1 style={{
          position: 'absolute',
          top: '25px',
          left: '117px',
          fontSize: '48px',
          fontFamily: 'Lalezar, sans-serif',
          color: '#000000',
        }}>
          Compost Log:
        </h1>
        <h2 style={{
          position: 'absolute',
          top: '72px',
          left: '117px',
          fontSize: '36px',
          fontFamily: 'Lalezar, sans-serif',
          color: '#8F8F8F',
        }}>
          PFD Talley Day Park
        </h2>

        {/* Gallons Question */}
        <p style={{ position: 'absolute', top: '200px', left: '5px', fontSize: '24px', color: '#000000' }}>
          Approximately how many <strong>gallons</strong> of finished compost did you take from the site today?
        </p>

        {/* Input Box */}
        <input
          placeholder="your answer"
          style={{
            position: 'absolute',
            top: '325px',
            left: '5px',
            width: '396px',
            height: '57px',
            borderRadius: '12px',
            backgroundColor: '#EEEEEE',
            border: '1px solid #ACACAC',
            paddingLeft: '13px',
            fontSize: '20px',
            color: '#000000'
          }}
        />

        <button
          onClick={() => router.push('/compost-report-form/check-up')}
          style={{
            position: 'absolute',
            top: '400px',
            left: '47px',
            width: '334px',
            height: '57px',
            backgroundColor: '#FFFFFF',
            border: '2px solid #37BA58',
            borderRadius: '69px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '16px',
            cursor: 'pointer'
          }}
        >
          <span style={{ fontFamily: 'Lalezar, sans-serif', fontSize: '32px', color: '#37BA58' }}>NEXT</span>
          <FaArrowRight style={{ width: '30px', height: '30px', color: '#37BA58' }} />
        </button>
      </motion.main>
    </main>
  );
}
