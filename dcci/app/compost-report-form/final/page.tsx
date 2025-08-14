'use client';

import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { FaArrowLeft } from 'react-icons/fa';
import { useState, useMemo } from 'react';

const issuesOptions = [
  'Broken Tools',
  'Holes in a bin',
  'Bad odors',
  'Fruit flies, mice, or other unwanted vectors',
];

export default function FinalPage() {
  const router = useRouter();


  const [litterText, setLitterText] = useState('');
  const [noLitter, setNoLitter] = useState(false);


  const [selectedOptions, setSelectedOptions] = useState<string[]>([]);
  const [otherText, setOtherText] = useState('');


  const canSubmit = useMemo(() => {
    return noLitter || litterText.trim().length > 0;
  }, [noLitter, litterText]);

  const toggleNoLitter = () => {
    if (noLitter) {
      setNoLitter(false);
    } else {
      setNoLitter(true);
      setLitterText('');
    }
  };

  const toggleIssue = (opt: string) => {
    setSelectedOptions(prev =>
      prev.includes(opt) ? prev.filter(o => o !== opt) : [...prev, opt]
    );
  };

  const handleBack = () => {
    router.back();
  };

  const handleSubmit = () => {
    if (!canSubmit) return;
    router.push('/compost-report-form/submission');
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
          height: '1300px',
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
        >
          <FaArrowLeft style={{ fontSize: '49px', color: '#FFFFFF' }} />
        </button>

        {/* Title */}
        <h1 style={{ position: 'absolute', top: '25px', left: '117px', fontSize: '48px', fontFamily: 'Lalezar, sans-serif', color: '#000000' }}>
          Compost Log:
        </h1>
        <h2 style={{ position: 'absolute', top: '72px', left: '117px', fontSize: '32px', fontFamily: 'Lalezar, sans-serif', color: '#8F8F8F' }}>
          PFD Talley Day Park
        </h2>

        {/* Contact Info */}
        <p
          style={{
            position: 'absolute',
            top: '120px',
            left: '25px',
            width: '380px',
            fontSize: '18px',
            color: '#000000',
          }}
        >
          Please immediately notify the site’s manager, <b>Brigid Gregory</b>, by email at{' '}
          <a href="mailto:bgregory@plasticfreedelaware.org" style={{ color: '#00723B', textDecoration: 'underline' }}>
            bgregory@plasticfreedelaware.org
          </a>{' '}
          if you noticed any issues or litter.
        </p>


        <p style={{ position: 'absolute', top: '230px', left: '25px', width: '370px', fontSize: '24px', fontWeight: 'bold', color: '#000000' }}>
          Was there any litter in or around the bins? (MUST ANSWER)
        </p>

        <button
          onClick={toggleNoLitter}
          style={{
            position: 'absolute',
            top: '315px',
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
          {noLitter ? 'No litter ' : 'No litter'}
        </button>

        <p style={{ position: 'absolute', top: '385px', left: '25px', fontSize: '22px', color: '#000000' }}>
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
            top: '420px',
            left: '20px',
            width: '388px',
            height: '120px',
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

        <p style={{ position: 'absolute', top: '550px', left: '25px', width: '380px', fontSize: '24px', fontWeight: 'bold', color: '#000000' }}>
          Did you observe any of the following at/near the site?
        </p>

        <p style={{ position: 'absolute', top: '620px', left: '25px', fontSize: '18px', color: '#8F8F8F' }}>
          Select all that apply
        </p>

        {issuesOptions.map((opt, index) => (
          <button
            key={opt}
            onClick={() => toggleIssue(opt)}
            style={{
              position: 'absolute',
              top: `${660 + index * 70}px`,
              left: '15px',
              width: '396px',
              height: '55px',
              borderRadius: '20px',
              backgroundColor: selectedOptions.includes(opt) ? '#37BA58' : '#FFFFFF',
              border: '1px solid #00723B',
              boxShadow: '0 2px 4px rgba(0,0,0,0.2)',
              display: 'flex',
              alignItems: 'center',
              paddingLeft: '20px',
              fontSize: '18px',
              fontWeight: 'bold',
              color: '#000000',
              textAlign: 'left',
              cursor: 'pointer',
            }}
          >
            {opt}
          </button>
        ))}

        <p style={{ position: 'absolute', top: `${660 + issuesOptions.length * 70 + 10}px`, left: '25px', fontSize: '22px', color: '#000000' }}>
          Other:
        </p>
        <input
          value={otherText}
          onChange={(e) => setOtherText(e.target.value)}
          placeholder="Your answer"
          style={{
            position: 'absolute',
            top: `${665 + issuesOptions.length * 70 + 45}px`,
            left: '20px',
            width: '396px',
            height: '57px',
            borderRadius: '12px',
            backgroundColor: '#EEEEEE',
            border: '1px solid #ACACAC',
            paddingLeft: '13px',
            fontSize: '18px',
            color: '#000000',
          }}
        />

        <button
          onClick={handleSubmit}
          disabled={!canSubmit}
          style={{
            position: 'absolute',
            top: `${680 + issuesOptions.length * 70 + 120}px`,
            left: '47px',
            width: '334px',
            height: '117px',
            borderRadius: '69px',
            backgroundColor: canSubmit ? '#37BA58' : '#BDBDBD',
            boxShadow: '0 4px 6px rgba(0,0,0,0.2)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: canSubmit ? 'pointer' : 'not-allowed',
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
