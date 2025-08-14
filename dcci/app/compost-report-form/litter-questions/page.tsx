'use client';

import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { FaArrowLeft, FaArrowRight } from 'react-icons/fa';
import { useState, useMemo } from 'react';

export default function LitterPage() {
  const router = useRouter();
  const [litterText, setLitterText] = useState('');
  const [noLitter, setNoLitter] = useState(false);

  const canContinue = useMemo(() => {
    return noLitter || litterText.trim().length > 0;
  }, [noLitter, litterText]);

  const handleBack = () => {
    router.back();
  };

  const handleNext = () => {
    if (!canContinue) return;
    router.push('/compost-report-form/final');
  };

  const toggleNoLitter = () => {
    if (noLitter) {
      setNoLitter(false);
    } else {
      setNoLitter(true);
      setLitterText('');
    }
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
          height: '900px',
          margin: '0 auto',
          backgroundColor: '#FFFFFF',
          borderRadius: '21px',
          position: 'relative',
          fontFamily: 'PT Sans, sans-serif',
        }}
      >
        {/* Back button */}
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
          aria-label="Go back"
        >
          <FaArrowLeft style={{ fontSize: '49px', color: '#FFFFFF' }} />
        </button>

        {/* Title */}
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
            fontSize: '32px',
            fontFamily: 'Lalezar, sans-serif',
            color: '#8F8F8F',
          }}
        >
          PFD Talley Day Park
        </h2>

        {/* Question */}
        <p
          style={{
            position: 'absolute',
            top: '130px',
            left: '25px',
            width: '370px',
            fontSize: '28px',
            fontWeight: 'bold',
            color: '#000000',
          }}
        >
          Was there any litter in or around the bins?
        </p>

        {/* No litter button */}
        <button
          onClick={toggleNoLitter}
          style={{
            position: 'absolute',
            top: '220px',
            left: '20px',
            width: '388px',
            height: '65px',
            borderRadius: '26px',
            backgroundColor: noLitter ? '#37BA58' : '#FFFFFF',
            border: '1px solid #00723B',
            boxShadow: '0 2px 4px rgba(0,0,0,0.2)',
            fontSize: '22px',
            fontWeight: 'bold',
            color: '#000000',
            cursor: 'pointer',
          }}
        >
          {noLitter ? 'No litter (selected)' : 'No litter'}
        </button>

        {/* Litter details */}
        <p
          style={{
            position: 'absolute',
            top: '310px',
            left: '25px',
            fontSize: '22px',
            color: '#000000',
          }}
        >
          If yes, describe the litter:
        </p>
        <textarea
          value={litterText}
          onChange={(e) => {
            setLitterText(e.target.value);
            if (e.target.value.trim().length > 0 && noLitter) setNoLitter(false);
          }}
          placeholder="Type details here..."
          style={{
            position: 'absolute',
            top: '345px',
            left: '20px',
            width: '388px',
            height: '180px',
            borderRadius: '16px',
            backgroundColor: noLitter ? '#F3F3F3' : '#FFFFFF',
            border: '1px solid #ACACAC',
            padding: '12px',
            fontSize: '18px',
            color: '#000000',
            resize: 'none',
          }}
          disabled={noLitter}
        />

        {/* Next button */}
        <button
          onClick={handleNext}
          disabled={!canContinue}
          style={{
            position: 'absolute',
            top: '580px',
            left: '41px',
            width: '334px',
            height: '118px',
            backgroundColor: '#FFFFFF',
            border: canContinue ? '2px solid #37BA58' : '2px solid #BDBDBD',
            borderRadius: '69px',
            boxShadow: '0 2px 4px rgba(0,0,0,0.2)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '16px',
            cursor: canContinue ? 'pointer' : 'not-allowed',
          }}
        >
          <span
            style={{
              fontFamily: 'Lalezar, sans-serif',
              fontSize: '64px',
              color: canContinue ? '#37BA58' : '#BDBDBD',
              lineHeight: '64px',
            }}
          >
            NEXT
          </span>
          <FaArrowRight
            style={{
              width: '60px',
              height: '60px',
              color: canContinue ? '#37BA58' : '#BDBDBD',
            }}
          />
        </button>
      </motion.main>
    </main>
  );
}
