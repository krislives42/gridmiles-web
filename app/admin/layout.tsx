import { createClient } from "@/app/lib/supabase/server";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  console.log("USER:", user);
  console.log("ERROR:", error);

  return <>{children}</>;
}