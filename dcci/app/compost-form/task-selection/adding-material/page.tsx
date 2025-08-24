"use client";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { FaArrowLeft } from "react-icons/fa";
import AddingMaterial from "@/components/adding-material";
import { parseFormDataFromURL } from "@/lib/utils";

export default function AddingMaterialPage() {
  const searchParams = useSearchParams();
  const formData = parseFormDataFromURL(searchParams);

  const handleBack = () => {
    window.history.back();
  };

  if (!formData) {
    return (
      <motion.main
        initial={{ x: 300, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        exit={{ x: -300, opacity: 0 }}
        transition={{ duration: 0.4, ease: "easeInOut" }}
        className="relative"
        style={{
          width: "428px",
          height: "1132px",
          margin: "0 auto",
          backgroundColor: "#FFFFFF",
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
            backgroundColor: "#FB3939",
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
            color: "#000000",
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
            color: "#8F8F8F",
          }}
        >
          Error
        </h2>

        <p
          style={{
            position: "absolute",
            top: "151px",
            left: "26px",
            fontSize: "24px",
            color: "#8F8F8F",
            textAlign: "center",
            width: "396px",
          }}
        >
          Missing required form data. Please go back and start over.
        </p>
      </motion.main>
    );
  }

  return (
    <motion.main
      initial={{ x: 300, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      exit={{ x: -300, opacity: 0 }}
      transition={{ duration: 0.4, ease: "easeInOut" }}
      className="relative"
      style={{
        width: "428px",
        height: "1132px",
        margin: "0 auto",
        backgroundColor: "#FFFFFF",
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
          backgroundColor: "#FB3939",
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
          color: "#000000",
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
          color: "#8F8F8F",
        }}
      >
        Add Material
      </h2>

      <div style={{ position: "absolute", top: "150px", left: "0px", width: "100%", padding: "0 24px" }}>
        <AddingMaterial searchParams={searchParams} />
      </div>
    </motion.main>
  );
}
