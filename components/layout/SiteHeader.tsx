import { getUserIdSafe, getUserProfile } from "@/actions/authActions";
import { Navbar } from "@/components/layout/Navbar";

export async function SiteHeader() {
  const userId = await getUserIdSafe();
  if (!userId) {
    return <Navbar user={null} />;
  }

  const profile = await getUserProfile(userId);
  const name = profile?.name?.trim() || "Member";
  const rawPic = profile
    ? (profile as { profilePicture?: string }).profilePicture?.trim()
    : undefined;
  const profilePicture = rawPic || null;

  return <Navbar user={{ name, profilePicture }} />;
}
