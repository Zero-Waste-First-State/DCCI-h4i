"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Lalezar } from "next/font/google";
import { motion } from "framer-motion";
import { FaArrowRight } from "react-icons/fa";
import { createClient } from "@/lib/supabase/client";

const lalezar = Lalezar({
  subsets: ["latin"],
  weight: "400",
  display: "swap",
});

interface Site {
  site_id: number;
  site_name: string;
  password?: string;
}

export default function Page() {
  const [message, setMessage] = useState("");
  const [site, setSite] = useState<number | null>(null);
  const [sites, setSites] = useState<Site[]>([]);
  const [password, setPassword] = useState("");
  const [showPasswordField, setShowPasswordField] = useState(false);
  const [selectedSite, setSelectedSite] = useState<Site | null>(null);
  const router = useRouter();

  useEffect(() => {
    const fetchSites = async () => {
      const supabase = createClient();
      console.log("Fetching sites...");
      console.log("Supabase client created:", !!supabase);
      
      const { data, error } = await supabase
        .from("Site")
        .select("*");
      
      console.log("Supabase response:", { data, error });
      console.log("Data type:", typeof data);
      console.log("Data length:", data?.length);
      
      if (error) {
        console.error("Error fetching sites:", error);
        setMessage("Error loading sites: " + error.message);
      } else {
        console.log("Sites fetched successfully:", data);
        setSites(data || []);
      }
    };

    fetchSites();
  }, []);

  const handleSiteChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const siteId = e.target.value ? Number(e.target.value) : null;
    setSite(siteId);

    if (siteId) {
      const selectedSiteData = sites.find(site => site.site_id === siteId);
      setSelectedSite(selectedSiteData || null);

      if (selectedSiteData?.password) {
        setShowPasswordField(true);
      } else {
        setShowPasswordField(false);
        setPassword("");
      }
    } else {
      setSelectedSite(null);
      setShowPasswordField(false);
      setPassword("");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!site) {
      setMessage("Please select a site");
      return;
    }

    // Check if password is required and correct
    if (selectedSite?.password) {
      if (!password) {
        setMessage("Please enter the site password");
        return;
      }

      if (password !== selectedSite.password) {
        setMessage("Incorrect password");
        return;
      }
    }

    console.log("Selected site:", site);
    // Navigate to task selection with site parameter
    router.push(`/compost-form/task-selection?site=${site}`);
  };

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPassword(e.target.value);
    setMessage("");
  };

  const isFormValid = site && (!showPasswordField || password);

  return (
    <main
      className="min-h-screen flex items-center justify-center"
      style={{ backgroundColor: "#FFFFFF" }}
    >
      <motion.div
        initial={{ x: 300, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        exit={{ x: -300, opacity: 0 }}
        transition={{ duration: 0.4, ease: "easeInOut" }}
        className={`relative ${lalezar.className}`}
        style={{
          width: "428px",
          height: "926px",
          backgroundColor: "#FFFFFF",
          borderRadius: "21px",
        }}
      >
        <div
          style={{ position: "absolute", top: "-150px", left: "10px", width: "302px", height: "89px" }}
        >
          <h1 className="text-[48px] text-black">Compost Log:</h1>
        </div>

        <div
          style={{ position: "absolute", top: "-107px", left: "10px", width: "302px", height: "89px" }}
        >
          <h2 className="text-[36px]" style={{ color: "#8F8F8F" }}>
            Site Selection
          </h2>
        </div>

        <Image
          src="/watermelon.jpg"
          alt="Don't Worry Be Scrappy Logo"
          width={90}
          height={90}
          className="rounded-full absolute"
          style={{ left: "329px", top: "-138px" }}
        />

        <hr
          className="absolute"
          style={{
            top: "-50px",
            left: "-475px",
            width: "1454px",
            height: "0px",
            borderTop: "3px solid #ACACAC",
          }}
        />

        <div
          className="absolute bg-white rounded-[26px]"
          style={{ top: "124px", left: "49px", width: "330px", height: "395px" }}
        />

        <form onSubmit={handleSubmit} className="absolute" style={{ top: "150px", left: "60px", width: "308px" }}>
          <div className="mb-6">
            <label
              htmlFor="site"
              className="block font-bold mb-3"
              style={{
                fontFamily: "PT Sans, sans-serif",
                fontSize: "24px",
                color: "#00723B",
              }}
            >
              Select Site:
            </label>
            <select
              id="site"
              name="site"
              value={site || ""}
              onChange={handleSiteChange}
              required
              className="w-full px-4 py-3 text-gray-700"
              style={{
                backgroundColor: "#EEEEEE",
                border: "1px solid #ACACAC",
                borderRadius: "16px",
                fontFamily: "PT Sans, sans-serif",
                fontSize: "20px",
                color: "#8F8F8F",
              }}
            >
              <option value="">Select a site</option>
              {sites.map((siteItem) => (
                <option key={siteItem.site_id} value={siteItem.site_id}>
                  {siteItem.site_name}
                </option>
              ))}
            </select>
          </div>

          {showPasswordField && (
            <div className="mb-6">
              <label
                htmlFor="password"
                className="block font-bold mb-3"
                style={{
                  fontFamily: "PT Sans, sans-serif",
                  fontSize: "24px",
                  color: "#00723B",
                }}
              >
                Site Password:
              </label>
              <input
                type="password"
                id="password"
                name="password"
                value={password}
                onChange={handlePasswordChange}
                placeholder="Enter site password"
                required
                className="w-full px-4 py-3 text-gray-700"
                style={{
                  backgroundColor: "#EEEEEE",
                  border: "1px solid #ACACAC",
                  borderRadius: "16px",
                  fontFamily: "PT Sans, sans-serif",
                  fontSize: "20px",
                  color: "#8F8F8F",
                }}
              />
            </div>
          )}

          {message && (
            <div className="mb-4 text-center text-red-600" style={{ fontFamily: "PT Sans, sans-serif", fontSize: "16px" }}>
              {message}
            </div>
          )}
        </form>

        <button
          onClick={handleSubmit}
          disabled={!isFormValid}
          className="absolute flex items-center justify-center gap-4 shadow-md"
          style={{
            top: "650px",
            left: "47px",
            width: "334px",
            height: "118px",
            backgroundColor: !isFormValid ? "#E0E0E0" : "#FFFFFF",
            border: "2px solid #37BA58",
            borderRadius: "69px",
            cursor: !isFormValid ? "not-allowed" : "pointer",
            opacity: !isFormValid ? 0.6 : 1,
          }}
        >
          <span
            style={{
              fontFamily: "Lalezar, sans-serif",
              fontSize: "64px",
              color: "#37BA58",
              lineHeight: "79px",
              textAlign: "center",
            }}
          >
            NEXT
          </span>
          <FaArrowRight
            style={{
              width: "70px",
              height: "65px",
              color: "#37BA58",
            }}
          />
        </button>
      </motion.div>
    </main>
  );
}