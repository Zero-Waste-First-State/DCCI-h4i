"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import { FaCheck } from "react-icons/fa";
import { FaArrowRight } from "react-icons/fa";
export const dynamic = 'force-dynamic';
import { useRouter } from "next/navigation";

export default function ThankYouPage() {
  const router = useRouter();

  const handleStartNewSubmission = () => {
    router.push("/compost-form");
  };

  return (
    <main
      className="min-h-screen flex items-center justify-center"
      style={{ backgroundColor: "#FFFFFF" }}
    >
      <motion.main
        initial={{ x: 300, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        exit={{ x: -300, opacity: 0 }}
        transition={{ duration: 0.4, ease: "easeInOut" }}
        style={{
          width: "428px",
          height: "1100px",
          margin: "0 auto",
          backgroundColor: "#FFFFFF",
          borderRadius: "21px",
          position: "relative",
          fontFamily: "PT Sans, sans-serif",
        }}
      >
        <h1
          style={{
            position: "absolute",
            top: "39px",
            left: "10px",
            fontSize: "48px",
            fontFamily: "Lalezar, sans-serif",
            color: "#000000",
            width: "302px",
            height: "89px",
          }}
        >
          Compost Log:
        </h1>

        <h2
          style={{
            position: "absolute",
            top: "86px",
            left: "10px",
            fontSize: "36px",
            fontFamily: "Lalezar, sans-serif",
            color: "#8F8F8F",
            width: "302px",
            height: "89px",
          }}
        >
          Thank You
        </h2>

        <FaCheck
          style={{
            position: "absolute",
            top: "282px",
            left: "93px",
            width: "242px",
            height: "184px",
            stroke: "#00723B",
            strokeWidth: 42,
            color: "#00723B",
          }}
        />

        <p
          style={{
            position: "absolute",
            top: "477px",
            left: "47px",
            width: "302px",
            height: "89px",
            fontSize: "32px",
            fontWeight: "bold",
            color: "#00723B",
          }}
        >
          Your submission has been sent in!
        </p>

        <p
          style={{
            position: "absolute",
            top: "566px",
            left: "47px",
            width: "302px",
            height: "89px",
            fontSize: "32px",
            color: "#00723B",
          }}
        >
          Thank you!
        </p>

        {/* Start New Compost Record Button */}
        <button
          onClick={handleStartNewSubmission}
          style={{
            position: "absolute",
            top: "650px",
            left: "47px",
            width: "334px",
            height: "57px",
            backgroundColor: "#FFFFFF",
            border: "2px solid #00723B",
            borderRadius: "69px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "16px",
            cursor: "pointer",
          }}
        >
          <span
            style={{
              fontSize: "32px",
              fontFamily: "Lalezar, sans-serif",
              color: "#00723B",
            }}
          >
            NEW COMPOST LOG
          </span>
          <FaArrowRight
            style={{
              width: "30px",
              height: "30px",
              color: "#00723B",
            }}
          />
        </button>

        <Image
          src="/pfd-logo.jpg"
          alt="PFD Logo"
          width={188}
          height={188}
          style={{
            position: "absolute",
            top: "738px",
            left: "10px",
          }}
        />

        <Image
          src="/watermelon.jpg"
          alt="Watermelon"
          width={188}
          height={188}
          style={{
            position: "absolute",
            top: "738px",
            left: "240px",
          }}
        />
      </motion.main>
    </main>
  );
}
