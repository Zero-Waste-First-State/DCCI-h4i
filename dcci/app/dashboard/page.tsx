import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { FormSubmissionsTable } from "@/components/form-submissions-table";

export default async function DashboardPage() {
  const supabase = await createClient();

  // Check if user is authenticated
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user) {
    redirect("/auth/login");
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Staff Dashboard</h1>
          <p className="text-gray-600 mt-2">View and manage form submissions</p>
        </div>
        
        <FormSubmissionsTable />
      </div>
    </div>
  );
}
