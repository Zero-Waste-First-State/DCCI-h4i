'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { FaArrowLeft, FaArrowRight } from 'react-icons/fa';

export default function AddMaterialPage() {
  const router = useRouter();

  type BinType = '' | 'bin1' | 'bin2' | 'bin3' | 'browns';
  const [binType, setBinType] = useState<BinType>('');

  const [materials, setMaterials] = useState('');
  const [greensLb, setGreensLb] = useState('');
  const [greensGal, setGreensGal] = useState('');
  const [brownsGal, setBrownsGal] = useState('');
  const [binRedLineReached, setBinRedLineReached] = useState<'yes' | 'no' | null>(null);

  const [distribution, setDistribution] = useState<'A' | 'B' | 'Split' | ''>('');
  const [brownsAGal, setBrownsAGal] = useState('');
  const [brownsBGal, setBrownsBGal] = useState('');
  const [binARed, setBinARed] = useState(false);
  const [binBRed, setBinBRed] = useState(false);

  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const markTouched = (key: string) => setTouched((t) => ({ ...t, [key]: true }));

  const handleBack = () => router.back();

  const isNumber = (v: string) => v.trim() !== '' && !isNaN(Number(v));

  const bin123Valid =
    isNumber(greensLb) && isNumber(greensGal) && isNumber(brownsGal);

  const onNext = () => {
    if (binType === 'bin1' || binType === 'bin2' || binType === 'bin3') {

      markTouched('greensLb');
      markTouched('greensGal');
      markTouched('brownsGal');
      if (!bin123Valid) return;
    }

    router.push('/compost-report-form/check-up');
  };

  return (
    <main className="min-h-screen flex items-center justify-center bg-white text-black">
      <motion.section
        initial={{ x: 300, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        exit={{ x: -300, opacity: 0 }}
        transition={{ duration: 0.4, ease: 'easeInOut' }}
        className="w-[428px] min-h-[1132px] mx-auto bg-white rounded-[21px] relative font-sans text-black"
        style={{ fontFamily: 'PT Sans, sans-serif' }}
      >

        <button
          onClick={handleBack}
          className="absolute top-[35px] left-4 w-[78px] h-[78px] rounded-full bg-[#FB3939] opacity-85 flex items-center justify-center border-0"
        >
          <FaArrowLeft className="text-white" style={{ fontSize: '49px' }} />
        </button>

        <h1 className="absolute top-[25px] left-[117px] text-[48px] text-black" style={{ fontFamily: 'Lalezar, sans-serif' }}>
          Compost Log:
        </h1>
        <h2 className="absolute top-[72px] left-[117px] text-[36px] text-[#8F8F8F]" style={{ fontFamily: 'Lalezar, sans-serif' }}>
          PFD Talley Day Park
        </h2>

        <div className="pt-[140px] px-4 pb-28 space-y-6">

        <div className="space-y-2">
          <label className="text-2xl font-bold">Bin Type</label>
          <select
            value={binType}
            onChange={(e) => setBinType(e.target.value as BinType)}
            className="w-full h-[57px] rounded-2xl bg-white text-black border border-[#ACACAC] text-[20px] pl-3"
          >
           <option value="">Select a bin type</option>
            <option value="bin1">Bin 1</option>
            <option value="bin2">Bin 2</option>
            <option value="bin3">Bin 3</option>
            <option value="browns">Browns Bins</option>
          </select>
        </div>

          {(binType === 'bin1' || binType === 'bin2' || binType === 'bin3') && (
            <div className="space-y-5">
              <h3 className="text-2xl font-bold">{`Adding Material to ${binType.replace('bin', 'Bin ')}`}</h3>

              <div className="space-y-2">
                <label className="text-xl">Materials</label>
                <input
                  placeholder="e.g., kitchen scraps, coffee grounds"
                  value={materials}
                  onChange={(e) => setMaterials(e.target.value)}
                  className="w-full h-[57px] rounded-2xl bg-[#EEEEEE] border border-[#ACACAC] text-[20px] pl-3 placeholder:text-[#8F8F8F]"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xl">
                  Greens (<b><u>Pounds</u></b>) <span className="text-[#FB3939]">*</span>
                </label>
                <input
                  inputMode="decimal"
                  placeholder="Your answer"
                  value={greensLb}
                  onChange={(e) => setGreensLb(e.target.value)}
                  onBlur={() => markTouched('greensLb')}
                  className={`w-full h-[57px] rounded-2xl bg-[#EEEEEE] border text-[20px] pl-3 placeholder:text-[#8F8F8F] ${
                    touched['greensLb'] && !isNumber(greensLb)
                      ? 'border-red-500'
                      : 'border-[#ACACAC]'
                  }`}
                />
                {touched['greensLb'] && !isNumber(greensLb) && (
                  <p className="text-sm text-red-600">Please enter a valid number.</p>
                )}
              </div>

              <div className="space-y-1">
                <label className="text-xl">
                  Greens (<b><u>Gallons</u></b>) <span className="text-[#FB3939]">*</span>
                </label>
                <input
                  inputMode="decimal"
                  placeholder="Your answer"
                  value={greensGal}
                  onChange={(e) => setGreensGal(e.target.value)}
                  onBlur={() => markTouched('greensGal')}
                  className={`w-full h-[57px] rounded-2xl bg-[#EEEEEE] border text-[20px] pl-3 placeholder:text-[#8F8F8F] ${
                    touched['greensGal'] && !isNumber(greensGal)
                      ? 'border-red-500'
                      : 'border-[#ACACAC]'
                  }`}
                />
                {touched['greensGal'] && !isNumber(greensGal) && (
                  <p className="text-sm text-red-600">Please enter a valid number.</p>
                )}
              </div>

              <div className="space-y-1">
                <label className="text-xl">
                  Browns (<b><u>Gallons</u></b>) <span className="text-[#FB3939]">*</span>
                </label>
                <input
                  inputMode="decimal"
                  placeholder="Your answer"
                  value={brownsGal}
                  onChange={(e) => setBrownsGal(e.target.value)}
                  onBlur={() => markTouched('brownsGal')}
                  className={`w-full h-[57px] rounded-2xl bg-[#EEEEEE] border text-[20px] pl-3 placeholder:text-[#8F8F8F] ${
                    touched['brownsGal'] && !isNumber(brownsGal)
                      ? 'border-red-500'
                      : 'border-[#ACACAC]'
                  }`}
                />
                {touched['brownsGal'] && !isNumber(brownsGal) && (
                  <p className="text-sm text-red-600">Please enter a valid number.</p>
                )}
              </div>

              <div className="space-y-2">
                <p className="text-xl">
                  Is this pile at the red, <b><u>NO FILL LINE</u></b>?
                </p>
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => setBinRedLineReached('yes')}
                    className={`w-1/2 h-[57px] rounded-[26px] border shadow font-bold ${
                      binRedLineReached === 'yes'
                        ? 'bg-[#37BA58] border-[#00723B]'
                        : 'bg-white border-[#00723B]'
                    }`}
                  >
                    Yes
                  </button>
                  <button
                    type="button"
                    onClick={() => setBinRedLineReached('no')}
                    className={`w-1/2 h-[57px] rounded-[26px] border shadow font-bold ${
                      binRedLineReached === 'no'
                        ? 'bg-[#37BA58] border-[#00723B]'
                        : 'bg-white border-[#00723B]'
                    }`}
                  >
                    No
                  </button>
                </div>
              </div>
            </div>
          )}

          {binType === 'browns' && (
            <div className="space-y-5">
              <h3 className="text-2xl font-bold">Browns Bin</h3>

              <div className="space-y-2">
                <label className="text-xl">Browns Bin Distribution</label>
                <div className="grid grid-cols-3 gap-2">
                  {(['A', 'B', 'Split'] as const).map((opt) => (
                    <button
                      type="button"
                      key={opt}
                      onClick={() => setDistribution(opt)}
                      className={`h-[57px] rounded-[26px] border shadow font-bold ${
                        distribution === opt
                          ? 'bg-[#37BA58] border-[#00723B]'
                          : 'bg-white border-[#00723B]'
                      }`}
                    >
                      {opt === 'A' && 'All to Bin A'}
                      {opt === 'B' && 'All to Bin B'}
                      {opt === 'Split' && 'Split A & B'}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xl">Browns (<b><u>Gallons</u></b>) - Bin A</label>
                <input
                  inputMode="decimal"
                  placeholder="Your answer"
                  value={brownsAGal}
                  onChange={(e) => setBrownsAGal(e.target.value)}
                  className="w-full h-[57px] rounded-2xl bg-[#EEEEEE] border border-[#ACACAC] text-[20px] pl-3 placeholder:text-[#8F8F8F]"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xl">Browns (<b><u>Gallons</u></b>) - Bin B</label>
                <input
                  inputMode="decimal"
                  placeholder="Your answer"
                  value={brownsBGal}
                  onChange={(e) => setBrownsBGal(e.target.value)}
                  className="w-full h-[57px] rounded-2xl bg-[#EEEEEE] border border-[#ACACAC] text-[20px] pl-3 placeholder:text-[#8F8F8F]"
                />
              </div>

              <div className="space-y-3">
                <p className="text-xl">Red line reached?</p>
                <div className="space-y-2">
                  <label className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      checked={binARed}
                      onChange={(e) => setBinARed(e.target.checked)}
                      className="w-5 h-5"
                    />
                    <span className="text-lg font-semibold">Bin A red line reached</span>
                  </label>
                  <label className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      checked={binBRed}
                      onChange={(e) => setBinBRed(e.target.checked)}
                      className="w-5 h-5"
                    />
                    <span className="text-lg font-semibold">Bin B red line reached</span>
                  </label>
                </div>
              </div>
            </div>
          )}
        </div>
        <div className="sticky bottom-6 px-4 pb-6">
          <button
            onClick={onNext}
            className="w-full h-[57px] bg-white border-2 border-[#37BA58] rounded-[69px] flex items-center justify-center gap-4 cursor-pointer text-black"
          >
            <span className="text-[32px]" style={{ fontFamily: 'Lalezar, sans-serif', color: '#37BA58' }}>NEXT</span>
            <FaArrowRight className="w-[30px] h-[30px]" style={{ color: '#37BA58' }} />
          </button>
          {(binType === 'bin1' || binType === 'bin2' || binType === 'bin3') && !bin123Valid && (
            <p className="text-center text-sm text-red-600 mt-2">
              Please complete all required fields marked with * before continuing.
            </p>
          )}
        </div>
      </motion.section>
    </main>
  );
}
