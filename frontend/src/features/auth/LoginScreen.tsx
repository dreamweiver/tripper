import { SignInButton, SignUpButton } from "@clerk/react";
import { LogIn } from "lucide-react";
import { Logo } from "../../components/Logo";
import { Button } from "../../components/ui/button";
import { FeatureCarousel } from "./FeatureCarousel";

export const TAGLINE = "Your next adventure, mapped out.";

export function LoginScreen() {
  return (
    <main className="flex min-h-0 flex-1 flex-col items-center justify-center overflow-auto px-5 py-8 text-center">
      <Logo size={72} className="mb-3 drop-shadow-sm" />
      <h1 className="text-4xl font-extrabold min-[900px]:text-5xl">Tripper</h1>
      <p className="mb-6 mt-2 max-w-md text-base text-foreground/80 min-[900px]:text-lg">
        {TAGLINE}
      </p>
      <div className="mb-7 w-full max-w-sm min-[900px]:max-w-xl">
        <FeatureCarousel />
      </div>
      <div className="flex w-full max-w-xs flex-col gap-2">
        <SignInButton mode="modal">
          <Button className="bg-teal text-teal-foreground">
            <LogIn size={16} aria-hidden="true" />
            Sign in
          </Button>
        </SignInButton>
        <SignUpButton mode="modal">
          <Button variant="outline" className="bg-white/60">
            Create an account
          </Button>
        </SignUpButton>
        <p className="pt-2 text-xs text-muted-foreground">
          Google, GitHub or email · Secured by Clerk
        </p>
      </div>
    </main>
  );
}
