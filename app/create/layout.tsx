import { redirect } from "next/navigation";
import { getUserIdSafe } from "@/actions/authActions";

export default async function CreateLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const userId = await getUserIdSafe();
  if (!userId) {
    redirect("/signin");
  }

  return <>{children}</>;
}
