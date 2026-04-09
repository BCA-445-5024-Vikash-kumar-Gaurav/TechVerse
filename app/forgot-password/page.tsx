"use client";

import { useActionState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { KeyRound, Mail, Lock } from "lucide-react";
import { resetPassword } from "@/actions/authActions";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

const initialState = {
  error: undefined,
  success: undefined,
};

export default function ForgotPasswordPage() {
  const [state, formAction, pending] = useActionState(resetPassword, initialState);
  const router = useRouter();

  useEffect(() => {
    if (state?.error) {
      toast.error(state.error);
    }
  }, [state?.error]);

  useEffect(() => {
    if (state?.success) {
      toast.success(state.success);
      router.push("/signin");
    }
  }, [state?.success, router]);

  return (
    <div className="min-h-screen bg-black flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-violet-950/30 via-black to-purple-950/30" />
      <div className="absolute top-20 -left-20 w-80 h-80 bg-violet-600/20 rounded-full blur-3xl" />
      <div className="absolute bottom-20 -right-20 w-96 h-96 bg-purple-600/20 rounded-full blur-3xl" />
      <div className="absolute inset-0 backdrop-blur-[1px]" />

      <div className="relative w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">
            Reset{" "}
            <span className="bg-gradient-to-r from-violet-400 to-purple-400 bg-clip-text text-transparent">
              Password
            </span>
          </h1>
          <p className="text-gray-400">Set a new password for your account</p>
        </div>

        <Card className="bg-black/40 border-violet-500/20 backdrop-blur-xl shadow-2xl shadow-violet-500/5">
          <CardHeader className="space-y-1 border-b border-violet-500/10 pb-6">
            <CardTitle className="text-2xl text-white flex items-center gap-2">
              <KeyRound className="h-6 w-6 text-violet-400" />
              Forgot Password
            </CardTitle>
            <CardDescription className="text-gray-400">
              Enter your account email and your new password
            </CardDescription>
          </CardHeader>

          <CardContent className="pt-6">
            <form action={formAction} className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="email" className="text-gray-300 text-sm font-medium flex items-center gap-2">
                  <Mail className="h-4 w-4 text-violet-400" />
                  Email Address
                </Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  required
                  placeholder="you@example.com"
                  className="w-full bg-black/60 border-violet-500/30 text-white placeholder:text-gray-600 
                             focus-visible:ring-2 focus-visible:ring-violet-500/50 focus-visible:border-violet-500
                             transition-all duration-200 h-12"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="password" className="text-gray-300 text-sm font-medium flex items-center gap-2">
                  <Lock className="h-4 w-4 text-violet-400" />
                  New Password
                </Label>
                <Input
                  id="password"
                  name="password"
                  type="password"
                  required
                  minLength={8}
                  placeholder="Minimum 8 characters"
                  className="w-full bg-black/60 border-violet-500/30 text-white placeholder:text-gray-600 
                             focus-visible:ring-2 focus-visible:ring-violet-500/50 focus-visible:border-violet-500
                             transition-all duration-200 h-12"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="confirmPassword" className="text-gray-300 text-sm font-medium flex items-center gap-2">
                  <Lock className="h-4 w-4 text-violet-400" />
                  Confirm New Password
                </Label>
                <Input
                  id="confirmPassword"
                  name="confirmPassword"
                  type="password"
                  required
                  minLength={8}
                  placeholder="Re-enter new password"
                  className="w-full bg-black/60 border-violet-500/30 text-white placeholder:text-gray-600 
                             focus-visible:ring-2 focus-visible:ring-violet-500/50 focus-visible:border-violet-500
                             transition-all duration-200 h-12"
                />
              </div>

              <Button
                type="submit"
                disabled={pending}
                className="w-full bg-violet-600 hover:bg-violet-700 text-white font-semibold h-12 text-base
                           transition-all duration-200 border border-violet-500/20"
              >
                {pending ? "Updating password..." : "Update Password"}
              </Button>
            </form>
          </CardContent>

          <CardFooter className="border-t border-violet-500/10 py-6">
            <p className="text-center text-sm text-gray-400 w-full">
              Remember your password?{" "}
              <Link href="/signin" className="text-violet-400 hover:text-violet-300 font-medium transition-colors">
                Sign in
              </Link>
            </p>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
