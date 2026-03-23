import { redirect } from "next/navigation";
import { getUserIdSafe, getUserProfile } from "@/actions/authActions";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ProfileEditForm } from "@/components/profile/ProfileEditForm";

export default async function EditProfilePage() {
  const userId = await getUserIdSafe();
  if (!userId) {
    redirect("/signin");
  }

  const user = await getUserProfile(userId);
  if (!user) {
    redirect("/signin");
  }

  const name = user.name ?? "";
  const email = user.email ?? "";
  const bio = (user as { bio?: string }).bio?.trim() ?? "";
  const profilePicture =
    (user as { profilePicture?: string }).profilePicture?.trim() ?? null;

  return (
    <div className="mx-auto max-w-lg px-4 py-10 sm:px-6">
      <Card>
        <CardHeader>
          <CardTitle>Edit profile</CardTitle>
          <CardDescription>
            Update your name, bio, and profile photo.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ProfileEditForm
            initialName={name}
            initialBio={bio}
            initialProfilePicture={profilePicture}
            email={email}
          />
        </CardContent>
      </Card>
    </div>
  );
}
