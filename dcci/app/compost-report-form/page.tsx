'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { Lalezar } from 'next/font/google';
const lalezar = Lalezar({
  subsets: ['latin'],
  weight: '400',
  display: 'swap',
});
import { motion } from 'framer-motion';
import { FaUserCircle, FaArrowRight } from 'react-icons/fa';

export default function CompostReportFormPage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');

  const handleNext = (e: React.FormEvent) => {
    e.preventDefault();
    router.push('/compost-report-form/tasks'); 
  };

  return (
    <main
      className="min-h-screen flex items-center justify-center"
      style={{ backgroundColor: '#FFFFFF' }}
    >
      <motion.div
        initial={{ x: 300, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        exit={{ x: -300, opacity: 0 }}
        transition={{ duration: 0.4, ease: 'easeInOut' }}
        className={`relative ${lalezar.className}`}
        style={{
          width: '428px',
          height: '926px',
          backgroundColor: '#FFFFFF',
          borderRadius: '21px',
        }}
      >
        <div
          style={{ position: 'absolute', top: '-150px', left: '10px', width: '302px', height: '89px' }}
        >
          <h1 className="text-[48px] text-black">Compost Log:</h1>
        </div>

        <div
          style={{ position: 'absolute', top: '-107px', left: '10px', width: '302px', height: '89px' }}
        >
          <h2 className="text-[36px]" style={{ color: '#8F8F8F' }}>
            PFD Talley Day Park
          </h2>
        </div>

        <Image
          src="/watermelon.jpg"
          alt="Don't Worry Be Scrappy Logo"
          width={90}
          height={90}
          className="rounded-full absolute"
          style={{ left: '329px', top: '-138px' }}
        />

        <hr
          className="absolute"
          style={{
            top: '-50px',
            left: '-475px',
            width: '1454px',
            height: '0px',
            borderTop: '3px solid #ACACAC',
          }}
        />

        <div
          className="absolute bg-white rounded-[26px]"
          style={{ top: '124px', left: '49px', width: '330px', height: '395px' }}
        />

        <div
          className="absolute bg-white overflow-hidden"
          style={{
            top: '-15px',
            left: '60px',
            width: '308px',
            height: '308px',
            borderRadius: '500px',
            boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <FaUserCircle className="text-gray-400" style={{ fontSize: '300px' }} />
        </div>


        <label
          htmlFor="name"
          className="absolute font-bold"
          style={{
            top: '335px',
            left: '51px',
            width: '302px',
            height: '30px',
            fontFamily: 'PT Sans, sans-serif',
            fontSize: '24px',
            color: '#00723B',
          }}
        >
          Full name:
        </label>

        <input
          id="name"
          name="name"
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          placeholder="Enter your full name"
          className="absolute px-4 py-2 text-gray-700"
          style={{
            top: '380px',
            left: '47px',
            width: '325px',
            height: '57px',
            backgroundColor: '#EEEEEE',
            border: '1px solid #ACACAC',
            borderRadius: '16px',
            fontFamily: 'PT Sans, sans-serif',
            fontSize: '20px',
            color: '#8F8F8F',
          }}
        />


        <label
          htmlFor="email"
          className="absolute font-bold"
          style={{
            top: '460px',
            left: '51px',
            width: '302px',
            height: '30px',
            fontFamily: 'PT Sans, sans-serif',
            fontSize: '24px',
            color: '#00723B',
          }}
        >
          Email:
        </label>

        <input
          id="email"
          name="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          placeholder="Enter your email"
          className="absolute px-4 py-2 text-gray-700"
          style={{
            top: '510px',
            left: '47px',
            width: '325px',
            height: '57px',
            backgroundColor: '#EEEEEE',
            border: '1px solid #ACACAC',
            borderRadius: '16px',
            fontFamily: 'PT Sans, sans-serif',
            fontSize: '20px',
            color: '#8F8F8F',
          }}
        />

    
        <button
          onClick={handleNext}
          disabled={name.trim() === '' || email.trim() === ''}
          className="absolute flex items-center justify-center gap-4 shadow-md"
          style={{
            top: '650px',
            left: '47px',
            width: '334px',
            height: '118px',
            backgroundColor: name.trim() === '' || email.trim() === '' ? '#E0E0E0' : '#FFFFFF',
            border: '2px solid #37BA58',
            borderRadius: '69px',
            cursor: name.trim() === '' || email.trim() === '' ? 'not-allowed' : 'pointer',
            opacity: name.trim() === '' || email.trim() === '' ? 0.6 : 1,
          }}
        >
          <span
            style={{
              fontFamily: 'Lalezar, sans-serif',
              fontSize: '64px',
              color: '#37BA58',
              lineHeight: '79px',
              textAlign: 'center',
            }}
          >
            NEXT
          </span>
          <FaArrowRight
            style={{
              width: '70px',
              height: '65px',
              color: '#37BA58',
            }}
          />
        </button>
      </motion.div>
    </main>
  );
}
