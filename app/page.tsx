import { auth } from "@/auth";
import HomeClient from "@/components/HomeClient";

export default async function Home() {
  const session = await auth();
  const user = session?.user
    ? {
        id: session.user.id ?? "",
        name: session.user.name,
        email: session.user.email,
        image: session.user.image,
      }
    : null;

  return <HomeClient user={user} />;
}
