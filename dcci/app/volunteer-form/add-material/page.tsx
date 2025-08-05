'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { FaArrowLeft, FaArrowRight } from 'react-icons/fa';

export default function AddMaterialPage() {
  const router = useRouter();

  const [binType, setBinType] = useState('');
  const [isAtNoFillLine, setIsAtNoFillLine] = useState<'yes' | 'no' | null>(null);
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
        <button onClick={handleBack} style={{ position: 'absolute', top: '35px', left: '16px', width: '78px', height: '78px', borderRadius: '50%', backgroundColor: '#FB3939', opacity: 0.84, display: 'flex', alignItems: 'center', justifyContent: 'center', border: 'none' }}>
          <FaArrowLeft style={{ fontSize: '49px', color: '#FFFFFF' }} />
        </button>

        <h1 style={{ position: 'absolute', top: '25px', left: '117px', fontSize: '48px', fontFamily: 'Lalezar, sans-serif', color: '#000000' }}>Compost Log:</h1>
        <h2 style={{ position: 'absolute', top: '72px', left: '117px', fontSize: '36px', fontFamily: 'Lalezar, sans-serif', color: '#8F8F8F' }}>PFD Talley Day Park</h2>

        <label style={{ position: 'absolute', top: '150px', left: '5px', fontSize: '24px', fontWeight: 'bold', color: '#000000' }}>Bin Type</label>

        <select value={binType} onChange={(e) => setBinType(e.target.value)} style={{ position: 'absolute', top: '190px', left: '5px', width: '396px', height: '57px', borderRadius: '16px', backgroundColor: '#EEEEEE', border: '1px solid #ACACAC', fontSize: '20px', paddingLeft: '13px', color: '#000000', appearance: 'none' }}>
          <option value="">Select a bin type</option>
          <option value="lasagna">Bin 1 (lasagna layer)</option>
          <option value="browns">Browns Bins</option>
        </select>

        {binType === 'lasagna' && (
          <>
            <div style={{ position: 'absolute', top: '270px', left: '5px', width: '396px', height: '65px', borderRadius: '26px', backgroundColor: '#00723B', border: '1px solid #37BA58', boxShadow: '0 2px 4px rgba(0,0,0,0.2)', display: 'flex', alignItems: 'center', paddingLeft: '12px' }}>
              <span style={{ fontSize: '22px', fontWeight: 'bold', color: '#000000' }}>Adding material to Bin 1 (lasagna layer)</span>
            </div>

            <p style={{ position: 'absolute', top: '355px', left: '5px', width: '418px', fontSize: '24px', color: '#000000' }}>
              What is the <b><u>weight in pounds</u></b> of <b><u>greens</u></b> you added?
            </p>
            <p style={{ position: 'absolute', top: '425px', left: '5px', fontSize: '20px', color: '#8F8F8F' }}>
              Don't worry about subtracting the weight of the bucket, we will subtract from the total later
            </p>
            <input placeholder="Your answer" style={{ position: 'absolute', top: '490px', left: '1px', width: '396px', height: '57px', borderRadius: '16px', backgroundColor: '#EEEEEE', border: '1px solid #ACACAC', fontSize: '20px', paddingLeft: '13px', color: '#8F8F8F' }} />

            <p style={{ position: 'absolute', top: '550px', left: '5px', width: '418px', fontSize: '24px', color: '#000000' }}>
              How many <b><u>gallons</u></b> of <b><u>greens</u></b> did you add?
            </p>
            <input placeholder="Your answer" style={{ position: 'absolute', top: '625px', left: '2px', width: '396px', height: '57px', borderRadius: '16px', backgroundColor: '#EEEEEE', border: '1px solid #ACACAC', fontSize: '20px', paddingLeft: '13px', color: '#8F8F8F' }} />

            <p style={{ position: 'absolute', top: '690px', left: '5px', width: '418px', fontSize: '24px', color: '#000000' }}>
              How many <b><u>gallons</u></b> of brown material did you add to <b><u>Browns Bin A</u></b>?
            </p>
            <input placeholder="Your answer" style={{ position: 'absolute', top: '765px', left: '5px', width: '396px', height: '57px', borderRadius: '16px', backgroundColor: '#EEEEEE', border: '1px solid #ACACAC', fontSize: '20px', paddingLeft: '13px', color: '#8F8F8F' }} />

            <p style={{ position: 'absolute', top: '825px', left: '5px', width: '418px', fontSize: '24px', color: '#000000' }}>
              Is the pile in Bin 1 at the red, <b><u>NO FILL LINE</u></b>?
            </p>
            <p style={{ position: 'absolute', top: '900px', left: '5px', fontSize: '20px', color: '#8F8F8F' }}>
              (Please select one)
            </p>

            <button onClick={() => setIsAtNoFillLine('yes')} style={{ position: 'absolute', top: '935px', left: '16px', width: '188px', height: '65px', borderRadius: '26px', backgroundColor: isAtNoFillLine === 'yes' ? '#37BA58' : '#FFFFFF', border: '1px solid #00723B', boxShadow: '0 2px 4px rgba(0,0,0,0.2)', fontSize: '20px', fontWeight: 'bold', color: '#000000' }}>Yes</button>
            <button onClick={() => setIsAtNoFillLine('no')} style={{ position: 'absolute', top: '935px', left: '224px', width: '188px', height: '65px', borderRadius: '26px', backgroundColor: isAtNoFillLine === 'no' ? '#37BA58' : '#FFFFFF', border: '1px solid #00723B', boxShadow: '0 2px 4px rgba(0,0,0,0.2)', fontSize: '20px', fontWeight: 'bold', color: '#000000' }}>No</button>

            <button onClick={() => router.push('/volunteer-form/check-up')} style={{ position: 'absolute', top: '1025px', left: '47px', width: '334px', height: '57px', backgroundColor: '#FFFFFF', border: '2px solid #37BA58', borderRadius: '69px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '16px', cursor: 'pointer' }}>
              <span style={{ fontFamily: 'Lalezar, sans-serif', fontSize: '32px', color: '#37BA58' }}>NEXT</span>
              <FaArrowRight style={{ width: '30px', height: '30px', color: '#37BA58' }} />
            </button>
          </>
        )}

        {binType === 'browns' && (
          <>
            <div style={{ position: 'absolute', top: '270px', left: '5px', width: '396px', height: '65px', borderRadius: '26px', backgroundColor: '#00723B', border: '1px solid #37BA58', boxShadow: '0 2px 4px rgba(0,0,0,0.2)', display: 'flex', alignItems: 'center', paddingLeft: '12px' }}>
              <span style={{ fontSize: '24px', fontWeight: 'bold', color: '#000000' }}>Adding material to the Browns Bins</span>
            </div>

            <p style={{ position: 'absolute', top: '355px', left: '5px', width: '418px', fontSize: '24px', color: '#000000' }}>
              How many <b><u>gallons</u></b> of brown material did you add to <b><u>Browns Bin A</u></b>?
            </p>
            <input placeholder="Your answer" style={{ position: 'absolute', top: '438px', left: '5px', width: '396px', height: '57px', borderRadius: '16px', backgroundColor: '#EEEEEE', border: '1px solid #ACACAC', fontSize: '20px', paddingLeft: '13px', color: '#8F8F8F' }} />

            <p style={{ position: 'absolute', top: '525px', left: '5px', width: '418px', fontSize: '24px', color: '#000000' }}>
              How many <b><u>gallons</u></b> of brown material did you add to <b><u>Browns Bin B</u></b>?
            </p>
            <input placeholder="Your answer" style={{ position: 'absolute', top: '605px', left: '5px', width: '396px', height: '57px', borderRadius: '16px', backgroundColor: '#EEEEEE', border: '1px solid #ACACAC', fontSize: '20px', paddingLeft: '14px', color: '#8F8F8F' }} />

            <p style={{ position: 'absolute', top: '672px', left: '5px', width: '418px', fontSize: '24px', color: '#000000' }}>
              Are either Browns bin piles at the red, <b>NO FILL LINE</b>?
            </p>
            <p style={{ position: 'absolute', top: '738px', left: '5px', fontSize: '24px', color: '#8F8F8F' }}>
              (Check all that apply)
            </p>

            <button onClick={() => toggle(setBinAChecked, binAChecked)} style={{ position: 'absolute', top: '789px', left: '5px', width: '396px', height: '65px', borderRadius: '26px', backgroundColor: binAChecked ? '#37BA58' : '#FFFFFF', border: '1px solid #00723B', boxShadow: '0 2px 4px rgba(0,0,0,0.2)', display: 'flex', alignItems: 'center', paddingLeft: '12px' }}>
              <span style={{ fontSize: '20px', fontWeight: 'bold', color: '#000000' }}>Browns Bin A pile is at/near the red line</span>
            </button>

            <button onClick={() => toggle(setBinBChecked, binBChecked)} style={{ position: 'absolute', top: '881px', left: '5px', width: '396px', height: '65px', borderRadius: '26px', backgroundColor: binBChecked ? '#37BA58' : '#FFFFFF', border: '1px solid #00723B', boxShadow: '0 2px 4px rgba(0,0,0,0.2)', display: 'flex', alignItems: 'center', paddingLeft: '12px' }}>
              <span style={{ fontSize: '20px', fontWeight: 'bold', color: '#000000' }}>Browns Bin B pile is at/near the red line</span>
            </button>

            <button onClick={() => toggle(setNeitherChecked, neitherChecked)} style={{ position: 'absolute', top: '973px', left: '5px', width: '396px', height: '65px', borderRadius: '26px', backgroundColor: neitherChecked ? '#37BA58' : '#FFFFFF', border: '1px solid #00723B', boxShadow: '0 2px 4px rgba(0,0,0,0.2)', display: 'flex', alignItems: 'center', paddingLeft: '12px' }}>
              <span style={{ fontSize: '20px', fontWeight: 'bold', color: '#000000' }}>Neither pile is at/near the red line</span>
            </button>

            <button onClick={() => router.push('/volunteer-form/check-up')} style={{ position: 'absolute', top: '1060px', left: '47px', width: '334px', height: '57px', backgroundColor: '#FFFFFF', border: '2px solid #37BA58', borderRadius: '69px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '16px', cursor: 'pointer' }}>
              <span style={{ fontFamily: 'Lalezar, sans-serif', fontSize: '32px', color: '#37BA58' }}>NEXT</span>
              <FaArrowRight style={{ width: '30px', height: '30px', color: '#37BA58' }} />
            </button>
          </>
        )}
      </motion.main>
    </main>
  );
}