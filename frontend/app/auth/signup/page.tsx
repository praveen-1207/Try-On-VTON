import Link from "next/link";
import { SignupForm } from "@/components/shared/SignupForm";

export default function SignupPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4 py-12">
      <div className="w-full max-w-md space-y-8">
        <div className="text-center">
          <h1 className="font-heading text-[32px] font-semibold">TryIt</h1>
          <p className="mt-2 text-muted-foreground">
            Create your store and start trying on products
          </p>
        </div>
        <SignupForm />
        <p className="text-center text-sm text-muted-foreground">
          Already have an account?{" "}
          <Link href="/auth/login" className="font-bold text-primary underline underline-offset-4">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
