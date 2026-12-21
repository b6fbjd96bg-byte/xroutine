import { useState } from "react";
import { AuthShell } from "@/components/auth/AuthShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Link, useNavigate } from "react-router-dom";
import { CheckCircle, Eye, EyeOff, ArrowLeft } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import GoogleButton, { OrDivider } from "@/components/auth/GoogleButton";
import { supabase } from "@/integrations/supabase/client";
import { Logo } from "@/components/brand/Logo";

const Signup = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [sentTo, setSentTo] = useState<string | null>(null);
  const navigate = useNavigate();
  const { toast } = useToast();
  const { signUp } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim() || !email.trim() || !password.trim()) {
      toast({ title: "Missing fields", description: "Please fill in all fields.", variant: "destructive" });
      return;
    }

    if (password.length < 6) {
      toast({ title: "Password too short", description: "Password must be at least 6 characters.", variant: "destructive" });
      return;
    }

    setIsLoading(true);
    const { error, session } = await signUp(email, password, name.trim());
    setIsLoading(false);

    if (error) {
      toast({ title: "Signup failed", description: error.message, variant: "destructive" });
      return;
    }

    // No email verification: the account is ready, go straight to the app.
    if (session) {
      toast({ title: "Welcome to Superoutine", description: "Your free trial has started." });
      navigate("/dashboard", { replace: true });
      return;
    }

    // Fallback while the backend still asks for email confirmation.
    setSentTo(email.trim());
  };

  return (
    <AuthShell scene="signup" title="Day 1 starts here" body="Every feature is free for 21 days. Tick your first habit today and watch the trail fill in.">
        <Link to="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-8 transition-colors">
          <ArrowLeft className="w-4 h-4" />
          Back to home
        </Link>

        <div className="glass-card p-8">
          <Logo className="mb-8" />

          <h1 className="text-2xl font-bold font-display mb-2">Create your account</h1>
          <p className="text-muted-foreground mb-8">Start building better habits today — it's free</p>

          {sentTo ? (
            <div className="text-center space-y-4">
              <CheckCircle className="w-12 h-12 text-primary mx-auto" />
              <h2 className="text-xl font-bold font-display">Check your email</h2>
              <p className="text-muted-foreground text-sm">We sent a verification link to <span className="text-foreground font-medium">{sentTo}</span>. Click it to activate your account, then sign in.</p>
              <Button variant="outline" className="w-full" onClick={async () => {
                const { error } = await supabase.auth.resend({ type: "signup", email: sentTo, options: { emailRedirectTo: `${window.location.origin}/login` } });
                toast(error ? { title: "Couldn't resend", description: error.message, variant: "destructive" } : { title: "Email sent again", description: "Check your inbox and spam folder." });
              }}>Resend email</Button>
              <Button variant="hero" className="w-full" onClick={() => navigate("/login")}>Go to sign in</Button>
            </div>
          ) : (<>
          <GoogleButton label="Sign up with Google" />
          <OrDivider />
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="name">Full Name</Label>
              <Input id="name" type="text" placeholder="John Doe" value={name} onChange={(e) => setName(e.target.value)} className="bg-secondary/50" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} className="bg-secondary/50" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Input id="password" type={showPassword ? "text" : "password"} placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} className="bg-secondary/50 pr-10" required minLength={6} />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              <p className="text-xs text-muted-foreground">Minimum 6 characters</p>
            </div>
            <Button type="submit" variant="hero" className="w-full" size="lg" disabled={isLoading}>
              {isLoading ? "Creating account..." : "Create Account"}
            </Button>
          </form>
          </>)}

          <p className="text-sm text-muted-foreground text-center mt-6">
            Already have an account?{" "}
            <Link to="/login" className="text-primary hover:underline">Sign in</Link>
          </p>
        </div>
    </AuthShell>
  );
};

export default Signup;
