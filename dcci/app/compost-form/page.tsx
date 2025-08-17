"use client";
import Link from "next/link";
import useVolunteerForm from "@/components/volunteer-form";

export default function Page() {
  const { message, site, sites, handleSubmit, handleSiteChange, showPasswordField, password, handlePasswordChange } = useVolunteerForm();

  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-8">
      <div className="w-full max-w-md bg-grey rounded shadow p-6">
        <h1 className="text-2xl font-bold mb-4">Compost Records Form</h1>
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="block mb-1 font-medium" htmlFor="site">
              Site
            </label>
            <select
              className="w-full border rounded px-3 py-2"
              id="site"
              name="site"
              value={site || ""}
              onChange={handleSiteChange}
              required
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
            <div className="mb-4">
              <label className="block mb-1 font-medium" htmlFor="password">
                Site Password
              </label>
              <input
                type="password"
                className="w-full border rounded px-3 py-2"
                id="password"
                name="password"
                value={password}
                onChange={handlePasswordChange}
                placeholder="Enter site password"
                required
              />
            </div>
          )}

          <button
            type="submit"
            className="w-full bg-blue-600 text-white py-2 rounded font-semibold hover:bg-blue-700"
          >
            Continue to Task Selection
          </button>
        </form>
        {message && <div className="mt-4 text-center">{message}</div>}
        <div className="mt-4 text-center">
          <Link href="/" className="text-blue-600 hover:underline">
            ← Back to Home
          </Link>
        </div>
      </div>
    </main>
  );
}