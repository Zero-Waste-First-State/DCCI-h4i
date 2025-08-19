'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { FaArrowLeft, FaArrowRight } from 'react-icons/fa';

export default function AddMeasurementPage() {
  const router = useRouter();

  const [binType, setBinType] = useState('');
  const [mixStatus, setMixStatus] = useState('');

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
          height: '1400px',
          margin: '0 auto',
          backgroundColor: '#FFFFFF',
          borderRadius: '21px',
          position: 'relative',
          fontFamily: 'PT Sans, sans-serif',
          color: '#000000',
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
          <option value="bin1">Bin 1 Measurements</option>
          <option value="bin2">Bin 2 Measurements</option>
          <option value="bin3">Bin 3 Measurements</option>
          <option value="bin4">Bin 4 Measurements</option>
          <option value="steel">Steel Bins Measurements</option>
        </select>

     
        {binType === 'bin1' && (
          <>
            <p style={{ position: 'absolute', top: '270px', left: '5px', fontSize: '24px' }}>Bin 1 Pile Temperature (F degrees)</p>
            <div style={{ display: 'flex', position: 'absolute', top: '310px', left: '5px', gap: '10px' }}>
              {['Left Side', 'Middle', 'Right Side'].map((label) => (
                <div key={label} style={{ textAlign: 'center' }}>
                  <p style={{ fontSize: '14px', color: '#8F8F8F' }}>{label}</p>
                  <input placeholder="°F" style={{ width: '120px', height: '50px', borderRadius: '8px', backgroundColor: '#EEEEEE', border: '1px solid #ACACAC', textAlign: 'center', color: '#000000' }} />
                </div>
              ))}
            </div>

            <p style={{ position: 'absolute', top: '390px', left: '5px', fontSize: '24px' }}>Hand Squeeze Test</p>
            <div style={{ display: 'flex', position: 'absolute', top: '430px', left: '5px', gap: '10px' }}>
              {['Left Side', 'Middle', 'Right Side'].map((side) => (
                <div key={side}>
                  <p style={{ color: '#8F8F8F' }}>{side}</p>
                  <select style={{ width: '125px', height: '40px', borderRadius: '8px', border: '1px solid #ACACAC', backgroundColor: '#FFFFFF' }}>
                    <option>Select</option>
                    <option>Too Dry</option>
                    <option>Too Wet</option>
                    <option>A Good Amount</option>
                  </select>
                  <input placeholder="Corrective actions..." style={{ marginTop: '8px', width: '125px', height: '50px', borderRadius: '8px', backgroundColor: '#EEEEEE', border: '1px solid #ACACAC', paddingLeft: '10px', color: '#000000' }} />
                </div>
              ))}
            </div>

            <p style={{ position: 'absolute', top: '610px', left: '5px', fontSize: '24px' }}>Did you mix the material?</p>
            <p style={{ position: 'absolute', top: '650px', left: '5px', fontSize: '20px', color: '#8F8F8F' }}>(Please select one)</p>
            <div style={{ position: 'absolute', top: '690px', left: '5px' }}>
              {['Yes, the material was mixed while being added to Bin 1', 'Yes, the material was mixed within Bin 1', 'No'].map(option => (
                <button
                  key={option}
                  onClick={() => setMixStatus(option)}
                  style={{
                    marginBottom: '10px',
                    width: '396px',
                    height: '50px',
                    borderRadius: '10px',
                    backgroundColor: mixStatus === option ? '#37BA58' : '#FFFFFF',
                    border: '1px solid #00723B',
                    fontSize: '16px',
                    fontWeight: 'bold',
                    color: '#000000',
                  }}
                >
                  {option}
                </button>
              ))}
            </div>

            <p style={{ position: 'absolute', top: '880px', left: '5px', fontSize: '24px' }}>General Notes (Optional)</p>
            <input placeholder="any additional observations" style={{ position: 'absolute', top: '930px', left: '5px', width: '396px', height: '80px', borderRadius: '12px', backgroundColor: '#EEEEEE', border: '1px solid #ACACAC', paddingLeft: '13px', fontSize: '16px', color: '#000000' }} />

            <button onClick={() => router.push('/compost-report-form/check-up')} style={{ position: 'absolute', top: '1030px', left: '47px', width: '334px', height: '57px', backgroundColor: '#FFFFFF', border: '2px solid #37BA58', borderRadius: '69px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '16px', cursor: 'pointer' }}>
              <span style={{ fontFamily: 'Lalezar, sans-serif', fontSize: '32px', color: '#37BA58' }}>NEXT</span>
              <FaArrowRight style={{ width: '30px', height: '30px', color: '#37BA58' }} />
            </button>
          </>
        )}

   
        {binType === 'bin2' && (
          <>
            <p style={{ position: 'absolute', top: '270px', left: '5px', fontSize: '24px' }}>Bin 2 Pile Temperature (F degrees)</p>
            <div style={{ display: 'flex', position: 'absolute', top: '310px', left: '5px', gap: '10px' }}>
              {['Left Side', 'Middle', 'Right Side'].map((label) => (
                <div key={label} style={{ textAlign: 'center' }}>
                  <p style={{ fontSize: '14px', color: '#8F8F8F' }}>{label}</p>
                  <input placeholder="°F" style={{ width: '120px', height: '50px', borderRadius: '8px', backgroundColor: '#EEEEEE', border: '1px solid #ACACAC', textAlign: 'center', color: '#000000' }} />
                </div>
              ))}
            </div>

            <p style={{ position: 'absolute', top: '390px', left: '5px', fontSize: '24px' }}>Hand Squeeze Test</p>
            <div style={{ display: 'flex', position: 'absolute', top: '430px', left: '5px', gap: '10px' }}>
              {['Left Side', 'Middle', 'Right Side'].map((side) => (
                <div key={side}>
                  <p style={{ color: '#8F8F8F' }}>{side}</p>
                  <select style={{ width: '125px', height: '40px', borderRadius: '8px', border: '1px solid #ACACAC', backgroundColor: '#FFFFFF' }}>
                    <option>Select</option>
                    <option>Too Dry</option>
                    <option>Too Wet</option>
                    <option>A Good Amount</option>
                  </select>
                  <input placeholder="Corrective actions..." style={{ marginTop: '8px', width: '125px', height: '50px', borderRadius: '8px', backgroundColor: '#EEEEEE', border: '1px solid #ACACAC', paddingLeft: '10px', color: '#000000' }} />
                </div>
              ))}
            </div>

            <p style={{ position: 'absolute', top: '610px', left: '5px', fontSize: '24px' }}>Did you mix the material?</p>
            <p style={{ position: 'absolute', top: '650px', left: '5px', fontSize: '20px', color: '#8F8F8F' }}>(Please select one)</p>
            <div style={{ position: 'absolute', top: '690px', left: '5px' }}>
              {['Yes, the material was mixed while being added to Bin 2', 'Yes, the material was mixed within Bin 2', 'No'].map(option => (
                <button
                  key={option}
                  onClick={() => setMixStatus(option)}
                  style={{
                    marginBottom: '10px',
                    width: '396px',
                    height: '50px',
                    borderRadius: '10px',
                    backgroundColor: mixStatus === option ? '#37BA58' : '#FFFFFF',
                    border: '1px solid #00723B',
                    fontSize: '16px',
                    fontWeight: 'bold',
                    color: '#000000',
                  }}
                >
                  {option}
                </button>
              ))}
            </div>

            <p style={{ position: 'absolute', top: '880px', left: '5px', fontSize: '24px' }}>General Notes (Optional)</p>
            <input placeholder="any additional observations" style={{ position: 'absolute', top: '930px', left: '5px', width: '396px', height: '80px', borderRadius: '12px', backgroundColor: '#EEEEEE', border: '1px solid #ACACAC', paddingLeft: '13px', fontSize: '16px', color: '#000000' }} />

            <button onClick={() => router.push('/compost-report-form/check-up')} style={{ position: 'absolute', top: '1030px', left: '47px', width: '334px', height: '57px', backgroundColor: '#FFFFFF', border: '2px solid #37BA58', borderRadius: '69px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '16px', cursor: 'pointer' }}>
              <span style={{ fontFamily: 'Lalezar, sans-serif', fontSize: '32px', color: '#37BA58' }}>NEXT</span>
              <FaArrowRight style={{ width: '30px', height: '30px', color: '#37BA58' }} />
            </button>
          </>
        )}


        {binType === 'bin3' && (
          <>
            <p style={{ position: 'absolute', top: '270px', left: '5px', fontSize: '24px' }}>Bin 3 Pile Temperature (F degrees)</p>
            <div style={{ display: 'flex', position: 'absolute', top: '310px', left: '5px', gap: '10px' }}>
              {['Left Side', 'Middle', 'Right Side'].map((label) => (
                <div key={label} style={{ textAlign: 'center' }}>
                  <p style={{ fontSize: '14px', color: '#8F8F8F' }}>{label}</p>
                  <input placeholder="°F" style={{ width: '120px', height: '50px', borderRadius: '8px', backgroundColor: '#EEEEEE', color: '#000000', border: '1px solid #ACACAC', textAlign: 'center' }} />
                </div>
              ))}
            </div>

            <p style={{ position: 'absolute', top: '390px', left: '5px', fontSize: '24px' }}>Hand Squeeze Test</p>
            <div style={{ display: 'flex', position: 'absolute', top: '430px', left: '5px', gap: '10px' }}>
              {['Left Side', 'Middle', 'Right Side'].map((side) => (
                <div key={side}>
                  <p style={{ color: '#8F8F8F' }}>{side}</p>
                  <select style={{ width: '125px', height: '40px', borderRadius: '8px', border: '1px solid #ACACAC', backgroundColor: '#FFFFFF' }}>
                    <option>Select</option>
                    <option>Too Dry</option>
                    <option>Too Wet</option>
                    <option>A Good Amount</option>
                  </select>
                  <input placeholder="Corrective actions..." style={{ marginTop: '8px', width: '125px', height: '50px', borderRadius: '8px', backgroundColor: '#EEEEEE', color: '#000000', border: '1px solid #ACACAC', paddingLeft: '10px' }} />
                </div>
              ))}
            </div>

            <p style={{ position: 'absolute', top: '610px', left: '5px', fontSize: '24px' }}>Did you mix the material?</p>
            <p style={{ position: 'absolute', top: '650px', left: '5px', fontSize: '20px', color: '#8F8F8F' }}>(Please select one)</p>
            <div style={{ position: 'absolute', top: '690px', left: '5px' }}>
              {['Yes, the material was mixed while being added to Bin 3', 'Yes, the material was mixed within Bin 3', 'No'].map(option => (
                <button
                  key={option}
                  onClick={() => setMixStatus(option)}
                  style={{
                    marginBottom: '10px',
                    width: '396px',
                    height: '50px',
                    borderRadius: '10px',
                    backgroundColor: mixStatus === option ? '#37BA58' : '#FFFFFF',
                    border: '1px solid #00723B',
                    fontSize: '16px',
                    fontWeight: 'bold',
                    color: '#000000',
                  }}
                >
                  {option}
                </button>
              ))}
            </div>

            <p style={{ position: 'absolute', top: '880px', left: '5px', fontSize: '24px' }}>General Notes (Optional)</p>
            <input placeholder="any additional observations" style={{ position: 'absolute', top: '930px', left: '5px', width: '396px', height: '80px', borderRadius: '12px', backgroundColor: '#EEEEEE', border: '1px solid #ACACAC', paddingLeft: '13px', fontSize: '16px', color: '#000000' }} />

            <button onClick={() => router.push('/compost-report-form/check-up')} style={{ position: 'absolute', top: '1030px', left: '47px', width: '334px', height: '57px', backgroundColor: '#FFFFFF', border: '2px solid #37BA58', borderRadius: '69px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '16px', cursor: 'pointer' }}>
              <span style={{ fontFamily: 'Lalezar, sans-serif', fontSize: '32px', color: '#37BA58' }}>NEXT</span>
              <FaArrowRight style={{ width: '30px', height: '30px', color: '#37BA58' }} />
            </button>
          </>
        )}

 
        {binType === 'bin4' && (
          <>
            <p style={{ position: 'absolute', top: '270px', left: '5px', fontSize: '24px' }}>Bin 4 (Curing Pile) Pile Temperature (Middle — F degrees)</p>
            <div style={{ textAlign: 'center', position: 'absolute', top: '340px', left: '150px' }}>
              <p style={{ fontSize: '14px', color: '#8F8F8F' }}>Middle</p>
              <input placeholder="°F" style={{ width: '120px', height: '50px', borderRadius: '8px', backgroundColor: '#EEEEEE', color: '#000000', border: '1px solid #ACACAC', textAlign: 'center' }} />
            </div>

            <p style={{ position: 'absolute', top: '420px', left: '5px', fontSize: '24px' }}>Hand Squeeze Test (Middle)</p>
            <div style={{ display: 'flex', position: 'absolute', top: '460px', left: '5px' }}>
              <div>
                <select style={{ width: '396px', height: '40px', borderRadius: '8px', border: '1px solid #ACACAC', backgroundColor: '#FFFFFF' }}>
                  <option>Select</option>
                  <option>Too Dry</option>
                  <option>Too Wet</option>
                  <option>A Good Amount</option>
                </select>
                <input placeholder="What corrective actions?" style={{ marginTop: '8px', width: '396px', height: '50px', borderRadius: '8px', backgroundColor: '#EEEEEE', color: '#000000', border: '1px solid #ACACAC', paddingLeft: '10px' }} />
              </div>
            </div>

            <p style={{ position: 'absolute', top: '580px', left: '5px', fontSize: '24px' }}>Did you mix the material?</p>
            <p style={{ position: 'absolute', top: '620px', left: '5px', fontSize: '20px', color: '#8F8F8F' }}>(Please select one)</p>
            <div style={{ position: 'absolute', top: '660px', left: '5px' }}>
              {['Yes, the material was mixed while being added to pile', 'Yes, the material was mixed within pile', 'No'].map(option => (
                <button
                  key={option}
                  onClick={() => setMixStatus(option)}
                  style={{
                    marginBottom: '10px',
                    width: '396px',
                    height: '50px',
                    borderRadius: '10px',
                    backgroundColor: mixStatus === option ? '#37BA58' : '#FFFFFF',
                    border: '1px solid #00723B',
                    fontSize: '16px',
                    fontWeight: 'bold',
                    color: '#000000',
                  }}
                >
                  {option}
                </button>
              ))}
            </div>

            <p style={{ position: 'absolute', top: '850px', left: '5px', fontSize: '24px' }}>General Notes (Optional)</p>
            <input placeholder="any additional observations" style={{ position: 'absolute', top: '900px', left: '5px', width: '396px', height: '80px', borderRadius: '12px', backgroundColor: '#EEEEEE', border: '1px solid #ACACAC', paddingLeft: '13px', fontSize: '16px', color: '#000000' }} />

            <button onClick={() => router.push('/compost-report-form/check-up')} style={{ position: 'absolute', top: '1010px', left: '47px', width: '334px', height: '57px', backgroundColor: '#FFFFFF', border: '2px solid #37BA58', borderRadius: '69px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '16px', cursor: 'pointer' }}>
              <span style={{ fontFamily: 'Lalezar, sans-serif', fontSize: '32px', color: '#37BA58' }}>NEXT</span>
              <FaArrowRight style={{ width: '30px', height: '30px', color: '#37BA58' }} />
            </button>
          </>
        )}

  
        {binType === 'steel' && (
          <>
            <p style={{ position: 'absolute', top: '270px', left: '5px', fontSize: '24px', color: '#000000' }}>Steel Bins</p>
            <p style={{ position: 'absolute', top: '310px', left: '5px', fontSize: '20px', color: '#000000' }}>Hand Squeeze Test (Middle)</p>
            <div style={{ position: 'absolute', top: '345px', left: '5px' }}>
              <select style={{ width: '396px', height: '40px', borderRadius: '8px', border: '1px solid #ACACAC', backgroundColor: '#FFFFFF'}}>
                <option>Select</option>
                <option>Too Dry</option>
                <option>Too Wet</option>
                <option>A Good Amount</option>
              </select>
              <input placeholder="What corrective actions did you take?" style={{ marginTop: '8px', width: '396px', height: '50px', borderRadius: '8px', backgroundColor: '#EEEEEE', color: '#000000', border: '1px solid #ACACAC', paddingLeft: '10px',  }} />
            </div>

            <p style={{ position: 'absolute', top: '440px', left: '5px', fontSize: '24px', color: '#000000' }}>Did you mix the material?</p>
            <p style={{ position: 'absolute', top: '470px', left: '5px', fontSize: '20px', color: '#8F8F8F' }}>(Please select one)</p>
            <div style={{ position: 'absolute', top: '510px', left: '5px' }}>
              {['Yes, the material was mixed while being added to the Steel Bins', 'Yes, the material was mixed within the Steel Bins', 'No'].map(option => (
                <button
                  key={option}
                  onClick={() => setMixStatus(option)}
                  style={{
                    marginBottom: '10px',
                    width: '396px',
                    height: '50px',
                    borderRadius: '10px',
                    backgroundColor: mixStatus === option ? '#37BA58' : '#FFFFFF',
                    border: '1px solid #00723B',
                    fontSize: '16px',
                    fontWeight: 'bold',
                    color: '#000000',
                  }}
                >
                  {option}
                </button>
              ))}
            </div>

            <p style={{ position: 'absolute', top: '700px', left: '5px', fontSize: '24px', color: '#000000' }}>General Notes (Optional)</p>
            <input placeholder="any additional observations" style={{ position: 'absolute', top: '740px', left: '5px', width: '396px', height: '80px', borderRadius: '12px', backgroundColor: '#EEEEEE', border: '1px solid #ACACAC', paddingLeft: '13px', fontSize: '16px', color: '#000000' }} />

            <button onClick={() => router.push('/compost-report-form/check-up')} style={{ position: 'absolute', top: '840px', left: '47px', width: '334px', height: '57px', backgroundColor: '#FFFFFF', border: '2px solid #37BA58', borderRadius: '69px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '16px', cursor: 'pointer' }}>
              <span style={{ fontFamily: 'Lalezar, sans-serif', fontSize: '32px', color: '#37BA58' }}>NEXT</span>
              <FaArrowRight style={{ width: '30px', height: '30px', color: '#37BA58' }} />
            </button>
          </>
        )}
      </motion.main>
    </main>
  );
}