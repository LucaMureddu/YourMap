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
import { toast } from "sonner";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "@/lib/firebase/client";

export default function RegisterPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleRegister(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    if (password.length < 6) {
      setError("La password deve contenere almeno 6 caratteri.");
      return;
    }

    setIsLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, displayName }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || "Errore durante la registrazione.");
        return;
      }

      // Login client-side immediato dopo la creazione dell'account
      try {
        await signInWithEmailAndPassword(auth, email, password);
        toast.success("Benvenuto! Registrazione completata.");
        router.push("/dashboard");
      } catch (authError) {
        console.error("Errore nel login automatico post-registrazione:", authError);
        toast.error("Account creato, ma login fallito. Prova ad accedere.");
        router.push("/login");
      }
    } catch (err: any) {
      setError(err?.message || "Errore di rete.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <main className="max-w-md mx-auto p-4 sm:p-6">
      <Card className="motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-bottom-4 motion-safe:duration-500 motion-reduce:animate-none">
        <CardHeader>
          <CardTitle className="text-2xl">Crea il tuo account</CardTitle>
          <CardDescription>
            Registrati e inizia a creare le tue mappe tematiche personalizzate.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {error && (
            <p className="mb-3 text-sm text-red-600" role="alert">
              {error}
            </p>
          )}
          <form onSubmit={handleRegister} className="space-y-4">
            <div className="grid gap-2">
              <Label htmlFor="displayName">Nome visibile</Label>
              <Input
                id="displayName"
                placeholder="Il tuo nome"
                value={displayName}
                onChange={(e: ChangeEvent<HTMLInputElement>) =>
                  setDisplayName(e.target.value)
                }
              />
            </div>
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
              {isLoading ? "Registrazione..." : "Registrati"}
            </Button>
          </form>
        </CardContent>
        <CardFooter>
          <p className="text-sm text-muted-foreground">
            Hai già un account?{" "}
            <Link
              href="/login"
              className="font-semibold text-brand hover:underline"
            >
              Accedi
            </Link>
          </p>
        </CardFooter>
      </Card>
    </main>
  );
}