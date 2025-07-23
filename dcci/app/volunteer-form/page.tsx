import Link from "next/link";

export default function VolunteerFormPage() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-8">
      <div className="w-full max-w-md bg-white rounded shadow p-6">
        <h1 className="text-2xl font-bold mb-4">Volunteer Sign Up</h1>
        <form>
          <div className="mb-4">
            <label className="block mb-1 font-medium" htmlFor="name">
              Name
            </label>
            <input
              className="w-full border rounded px-3 py-2"
              type="text"
              id="name"
              name="name"
              placeholder="Your name"
            />
          </div>
          <div className="mb-4">
            <label className="block mb-1 font-medium" htmlFor="email">
              Email
            </label>
            <input
              className="w-full border rounded px-3 py-2"
              type="email"
              id="email"
              name="email"
              placeholder="you@example.com"
            />
          </div>
          {/* Add more fields here as needed */}
          <button
            type="submit"
            className="w-full bg-blue-600 text-white py-2 rounded font-semibold hover:bg-blue-700"
          >
            Submit
          </button>
        </form>
        <div className="mt-4 text-center">
          <Link href="/" className="text-blue-600 hover:underline">
            ← Back to Home
          </Link>
        </div>
      </div>
    </main>
  );
}