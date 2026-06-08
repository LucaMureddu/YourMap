"use client";
import { useState, type ChangeEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { auth } from "@/lib/firebase/client";
import { signInWithEmailAndPassword } from "firebase/auth";
import { toast } from "sonner";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleLogin(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setIsLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email, password);
      toast.success("Accesso effettuato!");
      router.push("/dashboard");
    } catch (err: any) {
      const code = err?.code || "auth/error";
      if (code === "auth/wrong-password") {
        setError("Password errata.");
      } else if (code === "auth/user-not-found") {
        setError("Utente non trovato.");
      } else {
        setError(err?.message || "Errore durante il login.");
      }
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <main className="max-w-md mx-auto p-4 sm:p-6">
      <Card className="motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-bottom-4 motion-safe:duration-500 motion-reduce:animate-none">
        <CardHeader>
          <CardTitle className="text-2xl">Accedi</CardTitle>
          <CardDescription>Bentornato: accedi a YourMap e riprendi i tuoi progetti.</CardDescription>
        </CardHeader>
        <CardContent>
          {error && (
            <p className="mb-3 text-sm text-red-600" role="alert">
              {error}
            </p>
          )}
          <form onSubmit={handleLogin} className="space-y-4">
            <div className="grid gap-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="tu@email.com"
                value={email}
                onChange={(e: ChangeEvent<HTMLInputElement>) =>
                  setEmail(e.target.value)
                }
                required
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="••••••"
                value={password}
                onChange={(e: ChangeEvent<HTMLInputElement>) =>
                  setPassword(e.target.value)
                }
                required
              />
            </div>
            <Button type="submit" disabled={isLoading} className="w-full bg-brand text-brand-foreground hover:bg-brand/90">
              {isLoading ? "Accesso..." : "Accedi"}
            </Button>
          </form>
        </CardContent>
        <CardFooter>
          <p className="text-sm text-muted-foreground">
            Non hai un account?{" "}
            <Link
              href="/register"
              className="font-semibold text-brand hover:underline"
            >
              Registrati
            </Link>
          </p>
        </CardFooter>
      </Card>
      <div className="mt-4 text-center text-sm">
        <Link href="/reset-password" className="underline text-muted-foreground hover:text-brand">
          Password dimenticata?
        </Link>
      </div>
    </main>
  );
}