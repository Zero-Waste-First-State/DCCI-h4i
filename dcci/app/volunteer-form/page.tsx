'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { Lalezar } from 'next/font/google';
import { FaUserCircle, FaArrowRight } from 'react-icons/fa';
import watermelon from '../volunteer-form/watermelon.jpg'

const lalezar = Lalezar({
  subsets: ['latin'],
  weight: '400',
  display: 'swap',
});

export default function VolunteerFormPage() {
  const router = useRouter();
  const [name, setName] = useState('');

  const handleNext = (e: React.FormEvent) => {
    e.preventDefault();
    router.push('/volunteer-form/tasks');
  };

  return (
    <main
      className={`min-h-screen flex items-center justify-center bg-gray-100 p-4 ${lalezar.className}`}
      style={{ margin: '0 auto' }}
    >
      <div
        className="relative shadow-xl"
        style={{
          width: '428px',
          height: '926px',
          backgroundColor: '#FFFFFF',
          borderRadius: '21px',
        }}
      >
        {/* Header */}
        <div
          style={{
            position: 'absolute',
            top: '20px',
            left: '10px',
            width: '302px',
            height: '89px',
          }}
        >
          <h1 className="text-[48px] text-black">Compost Log:</h1>
        </div>

        {/* Subheading */}
        <div
          style={{
            position: 'absolute',
            top: '67px',
            left: '10px',
            width: '302px',
            height: '89px',
          }}
        >
          <h2 className="text-[36px]" style={{ color: '#8F8F8F' }}>
            PFD Talley Day Park
          </h2>
        </div>

        {/* Watermelon Image */}
        <Image
          src={watermelon}
          alt="Don't Worry Be Scrappy Logo"
          width={90}
          height={90}
          className="rounded-full absolute"
          style={{ left: '329px', top: '24px' }}
        />

        {/* Grey Divider Line */}
        <hr
          className="absolute"
          style={{
            top: '117px',
            left: '2px',
            width: '424px',
            height: '0px',
            borderTop: '3px solid #ACACAC',
          }}
        />

        {/* White Rectangle with Drop Shadow */}
        <div
          className="absolute bg-white rounded-[26px] shadow-md"
          style={{
            top: '174px',
            left: '49px',
            width: '330px',
            height: '395px',
          }}
        />

        {/* Avatar */}
        <div
          className="absolute bg-white overflow-hidden"
          style={{
            top: '218px',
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

        {/* Full Name Label */}
        <label
          htmlFor="name"
          className="absolute font-bold"
          style={{
            top: '627px',
            left: '51px',
            width: '302px',
            height: '89px',
            fontFamily: 'PT Sans, sans-serif',
            fontWeight: 'bold',
            fontSize: '24px',
            color: '#00723B',
          }}
        >
          Full name:
        </label>

        {/* Input Field */}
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
            top: '665px',
            left: '47px',
            width: '325px',
            height: '57px',
            backgroundColor: '#EEEEEE',
            border: '1px solid #ACACAC',
            borderRadius: '16px',
            fontFamily: 'PT Sans, sans-serif',
            fontWeight: 'normal',
            fontSize: '20px',
            color: '#8F8F8F',
          }}
        />

        {/* NEXT Button (Container) */}
        <button
          onClick={handleNext}
          disabled={name.trim() === ''}
          className="absolute flex items-center justify-center gap-4 shadow-md"
          style={{
            top: '771px',
            left: '47px',
            width: '334px',
            height: '118px',
            backgroundColor: name.trim() === '' ? '#E0E0E0' : '#FFFFFF',
            border: '2px solid #37BA58',
            borderRadius: '69px',
            cursor: name.trim() === '' ? 'not-allowed' : 'pointer',
            opacity: name.trim()  === '' ? 0.6 : 1,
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
      </div>
    </main>
  );
}

