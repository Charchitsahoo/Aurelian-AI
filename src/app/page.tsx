import { ThemeToggle } from "@/components/theme/theme-toggle";
import { UserMenu } from "@/features/auth/components/user-menu";
import { requireUser } from "@/lib/session";
import { siteConfig } from "@/lib/site";

export default async function HomePage() {
  const user = await requireUser();

  return (
    <div className="mx-auto flex w-full max-w-md flex-1 flex-col px-6">
      <header className="flex h-16 items-center justify-between">
        <span className="font-semibold tracking-tight">{siteConfig.name}</span>
        <ThemeToggle />
      </header>

      <main className="flex flex-1 flex-col justify-center gap-6 py-16 text-center">
        <h1 className="text-2xl font-semibold tracking-tight">
          You are signed in, {user.name.split(" ")[0]}.
        </h1>
        <p className="text-muted-foreground">The chat screen arrives in the next phase.</p>
        <UserMenu name={user.name} email={user.email} />
      </main>
    </div>
  );
}
