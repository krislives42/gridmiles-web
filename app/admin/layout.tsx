import { unstable_noStore as noStore } from "next/cache";
import { createClient } from "@/app/lib/supabase/server";
import { redirect } from "next/navigation";

export const revalidate = 0;

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  noStore();

  const supabase = await createClient();

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  console.log("USER:", user);
  console.log("ERROR:", error);

  return <>{children}</>;
}