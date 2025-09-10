"use client";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { FaArrowLeft } from "react-icons/fa";
import IssueCorner from "@/components/issue-corner";

export default function IssueCornerPage() {
  const searchParams = useSearchParams();

  const handleBack = () => {
    window.history.back();
  };

  return (
    <>
      <style jsx>{`
        .scrollable-content::-webkit-scrollbar {
          display: none;
        }
      `}</style>
      <motion.main
        initial={{ x: 300, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        exit={{ x: -300, opacity: 0 }}
        transition={{ duration: 0.4, ease: "easeInOut" }}
        className="relative"
        style={{
          width: "428px",
          minHeight: "1132px",
          margin: "0 auto",
          backgroundColor: "#E1CAB2",
          border: "4px solid #916A4F",
          borderRadius: "21px",
          padding: "24px",
          fontFamily: "PT Sans, sans-serif",
        }}
      >
      <button
        onClick={handleBack}
        aria-label="Go back"
        style={{
          position: "absolute",
          top: "35px",
          left: "16px",
          width: "78px",
          height: "78px",
          borderRadius: "50%",
          backgroundColor: "#2B7180", // blue arrow
          opacity: 0.84,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          border: "none",
        }}
      >
        <FaArrowLeft
          style={{
            transform: "rotate(0deg)",
            stroke: "#FFFFFF",
            strokeWidth: "6px",
            fontSize: "49px",
            color: "#FFFFFF",
          }}
        />
      </button>

      <h1
        style={{
          position: "absolute",
          top: "25px",
          left: "117px",
          fontSize: "48px",
          fontFamily: "Lalezar, sans-serif",
          color: "#916A4F",
        }}
      >
        Compost Log:
      </h1>

      <h2
        style={{
          position: "absolute",
          top: "72px",
          left: "117px",
          fontSize: "36px",
          fontFamily: "Lalezar, sans-serif",
          color: "#758A48",
        }}
      >
        Issue Corner
      </h2>

      <div 
        className="scrollable-content"
        style={{
          position: "absolute",
          top: "151px",
          left: "50%",
          width: "396px",
          transform: "translateX(-50%)",
          maxHeight: "calc(100% - 150px)",
          overflowY: "auto",
          scrollbarWidth: "none", // Firefox
          msOverflowStyle: "none", // IE/Edge
        }}
      >
        <IssueCorner searchParams={searchParams} />
      </div>
    </motion.main>
    </>
  );
} 