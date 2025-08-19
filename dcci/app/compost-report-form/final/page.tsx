'use client';

import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { FaArrowLeft } from 'react-icons/fa';
import { useState } from 'react';

const issuesOptions = [
  'Broken tools',
  'Holes in a bin',
  'Bad odors',
  'Fruit flies, mice, or other unwanted vectors',
  'Other',
];

export default function FinalPage() {
  const router = useRouter();

  const [selectedOptions, setSelectedOptions] = useState<string[]>([]);
  const [otherText, setOtherText] = useState('');

  const toggleIssue = (opt: string) => {
    setSelectedOptions(prev =>
      prev.includes(opt) ? prev.filter(o => o !== opt) : [...prev, opt]
    );
  };

  const handleBack = () => router.back();

  const handleSubmit = () => {

    router.push('/compost-report-form/submission');
  };

  const toggleBtn = (active: boolean) => ({
    width: '396px',
    height: '55px',
    borderRadius: '20px',
    backgroundColor: active ? '#37BA58' : '#FFFFFF',
    border: '1px solid #00723B',
    boxShadow: '0 2px 4px rgba(0,0,0,0.2)',
    display: 'flex',
    alignItems: 'center',
    paddingLeft: '20px',
    fontSize: '18px',
    fontWeight: 'bold' as const,
    color: '#000000',
    textAlign: 'left' as const,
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
          height: '1200px',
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
          aria-label="Go back"
        >
          <FaArrowLeft style={{ fontSize: '49px', color: '#FFFFFF' }} />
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
            fontSize: '32px',
            fontFamily: 'Lalezar, sans-serif',
            color: '#8F8F8F',
          }}
        >
          PFD Talley Day Park
        </h2>


        <div
          style={{
            position: 'absolute',
            top: '120px',
            left: '20px',
            width: '388px',
            minHeight: '120px',
            borderRadius: '16px',
            backgroundColor: '#F8FFF9',
            border: '1px solid #37BA58',
            padding: '14px',
            color: '#000000',
          }}
        >
          <p style={{ fontSize: '18px', margin: 0 }}>
            <b>Important:</b> If you notice any of these issues, please immediately notify the site manager:
          </p>
          <p style={{ fontSize: '18px', margin: '8px 0 0 0' }}>
            <b>Elisa King</b>
            <br />
            Email:{' '}
            <a
              href="mailto:DCCI@PlasticFreeDelaware.org"
              style={{ color: '#00723B', textDecoration: 'underline' }}
            >
              DCCI@PlasticFreeDelaware.org
            </a>
          </p>
        </div>


        <p
          style={{
            position: 'absolute',
            top: '270px',
            left: '25px',
            width: '380px',
            fontSize: '24px',
            fontWeight: 'bold',
            color: '#000000',
          }}
        >
          Did you observe any of the following at/near the site?
        </p>
        <p style={{ position: 'absolute', top: '340px', left: '25px', fontSize: '18px', color: '#8F8F8F' }}>
          If you didn’t notice any issues, you can continue to submission below.
        </p>


        {issuesOptions.map((opt, index) => (
          <button
            key={opt}
            onClick={() => toggleIssue(opt)}
            style={{
              position: 'absolute',
              top: `${390 + index * 70}px`,
              left: '15px',
              ...toggleBtn(selectedOptions.includes(opt)),
            }}
            aria-pressed={selectedOptions.includes(opt)}
          >
            {opt}
          </button>
        ))}

        {selectedOptions.includes('Other') && (
          <>
            <p
              style={{
                position: 'absolute',
                top: `${350 + issuesOptions.length * 70 + 10}px`,
                left: '25px',
                fontSize: '18px',
                color: '#000000',
              }}
            >
              Please describe:
            </p>
            <input
              value={otherText}
              onChange={(e) => setOtherText(e.target.value)}
              placeholder="Your answer"
              style={{
                position: 'absolute',
                top: `${350 + issuesOptions.length * 70 + 40}px`,
                left: '20px',
                width: '396px',
                height: '57px',
                borderRadius: '12px',
                backgroundColor: '#FFFFFF',
                border: '1px solid #ACACAC',
                paddingLeft: '13px',
                fontSize: '18px',
                color: '#000000',
              }}
            />
          </>
        )}


        <button
          onClick={handleSubmit}
          style={{
            position: 'absolute',
            top: `${
              selectedOptions.includes('Other')
                ? 350 + issuesOptions.length * 70 + 120
                : 350 + issuesOptions.length * 70 + 40
            }px`,
            left: '47px',
            width: '334px',
            height: '117px',
            borderRadius: '69px',
            backgroundColor: '#37BA58',
            boxShadow: '0 4px 6px rgba(0,0,0,0.2)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            border: 'none',
          }}
        >
          <span style={{ fontFamily: 'Lalezar, sans-serif', fontSize: '48px', color: '#FFFFFF' }}>
            SUBMIT
          </span>
        </button>
      </motion.main>
    </main>
  );
}
