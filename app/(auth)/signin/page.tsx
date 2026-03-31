"use client";

import { useActionState, useEffect } from "react";
import { signIn } from "@/actions/authActions";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { LogIn, Mail, Lock } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";
import { GoogleOAuthButton } from "@/components/GoogleOAuthButton";

const initialState = {
  error: undefined
};

export default function SignInPage() {
  const [state, formAction, pending] = useActionState(signIn, initialState);

  useEffect(() => {
    if (state?.error) {
      toast.error(state.error);
    }
  }, [state?.error]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const err = params.get("error");
    if (err) {
      toast.error(decodeURIComponent(err));
      window.history.replaceState({}, "", "/signin");
    }
  }, []);

  return (
    <div className="min-h-screen bg-black flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Animated background elements */}
      <div className="absolute inset-0 bg-gradient-to-br from-violet-950/30 via-black to-purple-950/30" />
      <div className="absolute top-20 -left-20 w-80 h-80 bg-violet-600/20 rounded-full blur-3xl" />
      <div className="absolute bottom-20 -right-20 w-96 h-96 bg-purple-600/20 rounded-full blur-3xl" />
      
      {/* Glass overlay */}
      <div className="absolute inset-0 backdrop-blur-[1px]" />

      <div className="relative w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">
            Welcome{' '}
            <span className="bg-gradient-to-r from-violet-400 to-purple-400 bg-clip-text text-transparent">
              Back
            </span>
          </h1>
          <p className="text-gray-400">Sign in to your account</p>
        </div>

        {/* Sign In Card */}
        <Card className="bg-black/40 border-violet-500/20 backdrop-blur-xl shadow-2xl shadow-violet-500/5">
          <CardHeader className="space-y-1 border-b border-violet-500/10 pb-6">
            <CardTitle className="text-2xl text-white flex items-center gap-2">
              <LogIn className="h-6 w-6 text-violet-400" />
              Sign In
            </CardTitle>
            <CardDescription className="text-gray-400">
              Enter your credentials to access your account
            </CardDescription>
          </CardHeader>
          
          <CardContent className="pt-6">
            <form action={formAction} className="space-y-5">
              {/* Email Input */}
              <div className="space-y-2">
                <Label htmlFor="email" className="text-gray-300 text-sm font-medium flex items-center gap-2">
                  <Mail className="h-4 w-4 text-violet-400" />
                  Email Address
                </Label>
                <div className="relative group">
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    placeholder="you@example.com"
                    required
                    className="w-full bg-black/60 border-violet-500/30 text-white placeholder:text-gray-600 
                             focus-visible:ring-2 focus-visible:ring-violet-500/50 focus-visible:border-violet-500
                             transition-all duration-200 group-hover:border-violet-500/50 h-12"
                  />
                </div>
              </div>

              {/* Password Input */}
              <div className="space-y-2">
                <Label htmlFor="password" className="text-gray-300 text-sm font-medium flex items-center gap-2">
                  <Lock className="h-4 w-4 text-violet-400" />
                  Password
                </Label>
                <div className="relative group">
                  <Input
                    id="password"
                    name="password"
                    type="password"
                    placeholder="••••••••"
                    required
                    className="w-full bg-black/60 border-violet-500/30 text-white placeholder:text-gray-600 
                             focus-visible:ring-2 focus-visible:ring-violet-500/50 focus-visible:border-violet-500
                             transition-all duration-200 group-hover:border-violet-500/50 h-12"
                  />
                </div>
              </div>

              <Button 
                type="submit" 
                disabled={pending}
                className="w-full bg-violet-600 hover:bg-violet-700 text-white font-semibold h-12 text-base
                         transition-all duration-200 border border-violet-500/20"
              >
                {pending ? "Signing in..." : "Sign In"}
              </Button>

              <div className="relative py-2">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t border-violet-500/20" />
                </div>
                <div className="relative flex justify-center text-xs uppercase tracking-wide">
                  <span className="bg-black/40 px-2 text-gray-500">Or</span>
                </div>
              </div>

              <GoogleOAuthButton />
            </form>
          </CardContent>
          
          <CardFooter className="border-t border-violet-500/10 py-6">
            <p className="text-center text-sm text-gray-400 w-full">
              Don't have an account?{' '}
              <Link href="/signup" className="text-violet-400 hover:text-violet-300 font-medium transition-colors">
                Sign up
              </Link>
            </p>
          </CardFooter>
        </Card>

        {/* Forgot password link */}
        <div className="text-center mt-6">
          <Link href="/forgot-password" className="text-sm text-gray-500 hover:text-violet-400 transition-colors">
            Forgot your password?
          </Link>
        </div>
      </div>
    </div>
  );
}