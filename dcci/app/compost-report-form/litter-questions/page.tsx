'use client';

import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { FaArrowLeft, FaArrowRight } from 'react-icons/fa';
import { useState, useMemo } from 'react';

export default function LitterPage() {
  const router = useRouter();

  // Contamination section
  const [contamStatus, setContamStatus] = useState<'yes' | 'no' | ''>('');
  const [contamBins, setContamBins] = useState({
    bin1: false,
    bin2: false,
    bin3: false,
    bin4: false,
  });
  const [contamTypes, setContamTypes] = useState({
    plastic: false,      
    stickers: false,     
    prohibited: false,   
    other: false,        
  });
  const [removed, setRemoved] = useState<'yes' | 'no' | ''>('');

  const toggleBin = (key: keyof typeof contamBins) =>
    setContamBins((b) => ({ ...b, [key]: !b[key] }));

  const toggleType = (key: keyof typeof contamTypes) =>
    setContamTypes((t) => ({ ...t, [key]: !t[key] }));

  const resetContamDetails = () => {
    setContamBins({ bin1: false, bin2: false, bin3: false, bin4: false });
    setContamTypes({ plastic: false, stickers: false, prohibited: false, other: false });
    setRemoved('');
  };

  const contaminationOK = useMemo(() => {
    if (contamStatus === 'no') return true;
    if (contamStatus !== 'yes') return false;

    const anyBin = contamBins.bin1 || contamBins.bin2 || contamBins.bin3 || contamBins.bin4;
    const anyType =
      contamTypes.plastic || contamTypes.stickers || contamTypes.prohibited || contamTypes.other;

    return anyBin && anyType && removed !== '';
  }, [contamStatus, contamBins, contamTypes, removed]);

  const canContinue = contaminationOK;

  const handleBack = () => router.back();
  const handleNext = () => {
    if (!canContinue) return;
    router.push('/compost-report-form/final');
  };


  const toggleBtn = (active: boolean, w = 388) => ({
    width: `${w}px`,
    height: '50px',
    borderRadius: '26px',
    backgroundColor: active ? '#37BA58' : '#FFFFFF',
    border: '1px solid #00723B',
    boxShadow: '0 2px 4px rgba(0,0,0,0.2)',
    fontSize: '18px',
    fontWeight: 'bold' as const,
    color: '#000000',
    cursor: 'pointer',
  });

  return (
    <main className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#FFFFFF' }}>
      <motion.main
        initial={{ x: 300, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        exit={{ x: -300, opacity: 0 }}
        transition={{ duration: 0.4, ease: 'easeInOut' }}
        style={{
          width: '428px',
          height: '1000px',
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
            top: '-40px',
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

        <h1
          style={{
            position: 'absolute',
            top: '-40px',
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
            top: '10px',
            left: '117px',
            fontSize: '32px',
            fontFamily: 'Lalezar, sans-serif',
            color: '#8F8F8F',
          }}
        >
          PFD Talley Day Park
        </h2>

        <p
          style={{
            position: 'absolute',
            top: '50px',
            left: '25px',
            width: '370px',
            fontSize: '28px',
            fontWeight: 'bold',
            color: '#000000',
          }}
        >
          Contamination Assessment
        </p>

        <p style={{ position: 'absolute', top: '90px', left: '25px', fontSize: '20px', color: '#000000' }}>
          Did you observe contamination in the bins today?
        </p>

        <button
          onClick={() => {
            setContamStatus('yes');
          }}
          style={{ position: 'absolute', top: '160px', left: '20px', ...toggleBtn(contamStatus === 'yes') }}
        >
          Yes, I found contamination
        </button>

        <button
          onClick={() => {
            setContamStatus('no');
            resetContamDetails();
          }}
          style={{ position: 'absolute', top: '220px', left: '20px', ...toggleBtn(contamStatus === 'no') }}
        >
          No, no contamination found
        </button>

        {contamStatus === 'yes' && (
          <>
            <p style={{ position: 'absolute', top: '280px', left: '25px', fontSize: '20px', color: '#000000' }}>
              Which bins had contamination?
            </p>
            <div style={{ position: 'absolute', top: '310px', left: '20px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                <button style={toggleBtn(contamBins.bin1, 188)} onClick={() => toggleBin('bin1')}>
                  Bin 1
                </button>
                <button style={toggleBtn(contamBins.bin2, 188)} onClick={() => toggleBin('bin2')}>
                  Bin 2
                </button>
                <button style={toggleBtn(contamBins.bin3, 188)} onClick={() => toggleBin('bin3')}>
                  Bin 3
                </button>
                <button style={toggleBtn(contamBins.bin4, 188)} onClick={() => toggleBin('bin4')}>
                  Bin 4
                </button>
              </div>
            </div>

            <p style={{ position: 'absolute', top: '430px', left: '25px', fontSize: '20px', color: '#000000' }}>
              What type of contamination was observed?
            </p>
            <div style={{ position: 'absolute', top: '465px', left: '20px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '8px' }}>
                <button style={toggleBtn(contamTypes.plastic)} onClick={() => toggleType('plastic')}>
                  Plastic trash
                </button>
                <button style={toggleBtn(contamTypes.stickers)} onClick={() => toggleType('stickers')}>
                  Food stickers
                </button>
                <button style={toggleBtn(contamTypes.prohibited)} onClick={() => toggleType('prohibited')}>
                  Prohibited organics (meat, bones, dairy, etc.)
                </button>
                <button style={toggleBtn(contamTypes.other)} onClick={() => toggleType('other')}>
                  Other trash
                </button>
              </div>
            </div>

            <p style={{ position: 'absolute', top: '693px', left: '27px', fontSize: '18px', color: '#000000' }}>
              Did you remove and dispose of the contamination?
            </p>
            <button
              onClick={() => setRemoved('yes')}
              style={{ position: 'absolute', top: '725px', left: '20px', ...toggleBtn(removed === 'yes') }}
            >
              Yes
            </button>
            <button
              onClick={() => setRemoved('no')}
              style={{ position: 'absolute', top: '780px', left: '20px', ...toggleBtn(removed === 'no') }}
            >
              No
            </button>
          </>
        )}

        <button
          onClick={handleNext}
          disabled={!canContinue}
          style={{
            position: 'absolute',
            top: contamStatus === 'yes' ? '850px' : '330px',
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
