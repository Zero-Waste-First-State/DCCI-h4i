'use client';

import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { FaArrowLeft } from 'react-icons/fa';
import { useState } from 'react';

const options = [
  'None of these',
  'Broken Tools',
  'Holes in a bin',
  'Bad odors',
  'Fruit flies, mice, or other unwanted vectors',
];

export default function FinalPage() {
  const router = useRouter();
  const [selectedOptions, setSelectedOptions] = useState<string[]>([]);

  const toggleOption = (option: string) => {
    setSelectedOptions(prev =>
      prev.includes(option)
        ? prev.filter(o => o !== option)
        : [...prev, option]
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
          height: '1100px',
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
          <FaArrowLeft style={{ fontSize: '49px', color: '#FFFFFF' }} />
        </button>

        <h1 style={{ position: 'absolute', top: '25px', left: '117px', fontSize: '48px', fontFamily: 'Lalezar, sans-serif', color: '#000000' }}>Compost Log:</h1>
        <h2 style={{ position: 'absolute', top: '72px', left: '117px', fontSize: '36px', fontFamily: 'Lalezar, sans-serif', color: '#8F8F8F' }}>PFD Talley Day Park</h2>

        <p style={{ position: 'absolute', top: '111px', left: '-6px', width: '418px', height: '90px', fontSize: '32px', fontWeight: 'bold', color: '#000000' }}>
          Did you observe any of the following at/near the site?
        </p>

        <hr style={{ position: 'absolute', top: '204px', left: '0px', width: '424px', borderTop: '3px solid #ACACAC' }} />

        <p style={{ position: 'absolute', top: '204px', left: '5px', width: '401px', height: '90px', fontSize: '24px', color: '#000000' }}>
          Please also immediately notify the site’s manager, Brigid Gregory, by text (302-275-5164) or email (bgregory@plasticfreedelaware.org) if you have noticed any of these
        </p>

        <p style={{ position: 'absolute', top: '361px', left: '4px', width: '323px', height: '90px', fontSize: '24px', color: '#8F8F8F' }}>Select all that apply</p>

        {options.map((opt, index) => (
          <button
            key={opt}
            onClick={() => toggleOption(opt)}
            style={{
              position: 'absolute',
              top: `${409 + index * 90}px`,
              left: '5px',
              width: '396px',
              height: '65px',
              borderRadius: '26px',
              backgroundColor: selectedOptions.includes(opt) ? '#37BA58' : '#FFFFFF',
              border: '1px solid #00723B',
              boxShadow: '0 2px 4px rgba(0,0,0,0.2)',
              display: 'flex',
              alignItems: 'center',
              paddingLeft: '20px',
              fontSize: '20px',
              fontWeight: 'bold',
              color: '#000000',
              textAlign: 'left'
            }}
          >
            {opt}
          </button>
        ))}

        <p style={{ position: 'absolute', top: '836px', left: '19px', width: '418px', height: '90px', fontSize: '24px', color: '#000000' }}>Other:</p>

        <input
          placeholder="Your answer"
          style={{
            position: 'absolute',
            top: '970px',
            left: '19px',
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
          onClick={() => router.push('/volunteer-form/submission')}
          style={{
            position: 'absolute',
            top: '1040px',
            left: '47px',
            width: '334px',
            height: '118px',
            borderRadius: '69px',
            backgroundColor: '#37BA58',
            boxShadow: '0 4px 6px rgba(0,0,0,0.2)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer'
          }}
        >
          <span style={{ fontFamily: 'Lalezar, sans-serif', fontSize: '64px', color: '#FFFFFF' }}>submit</span>
        </button>
      </motion.main>
    </main>
  );
}
