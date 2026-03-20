"use client";

import { spi } from "@/lib/api/sdk";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose,
  DialogDescription,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useState, useEffect } from "react";
import { z } from "zod";
import { APIError } from "@/lib/api";
import { User, Mail, AlertCircle } from "lucide-react";
import Link from "next/link";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";


const loginSchema = z.object({
  identifier: z.string().min(1, "Username musí mít alespoň 1 znak"),
  pass: z.string().min(1, "Heslo musí mít alespoň 1 znak"),
});

const registerSchema = z.object({
  identifier: z.string().min(3, "Username musí mít alespoň 3 znaky"),
  pass: z.string().min(6, "Heslo musí mít alespoň 6 znaků"),
  email: z.string().email("Neplatná emailová adresa"),
});

const verifySchema = z.object({
  email: z.string().email("Neplatná emailová adresa"),
  code: z.string().min(1, "Ověřovací kód je povinný"),
});

export default function LoginRegister() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isRegistering, setIsRegistering] = useState(false);
  const [isVerificationStep, setIsVerificationStep] = useState(false);
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");
  const [identifier, setIdentifier] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const checkLoginStatus = async () => {
    try {
      const response = await spi.users.isLoggedIn();
      setIsLoggedIn(response);
    } catch (error) {
      setIsLoggedIn(false);
    }
  };

  useEffect(() => {
    checkLoginStatus();
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    try {
      const validatedData = loginSchema.parse({ identifier, pass });

      await spi.users.login(validatedData.identifier, validatedData.pass);
      setIsLoggedIn(true);
      setIsDialogOpen(false);
      setEmail("");
      setPass("");

      // Vyvolat event pro změnu stavu přihlášení
      window.dispatchEvent(new Event('authStateChanged'));
    } catch (error) {
      if (error instanceof z.ZodError) {
        const firstError = error.issues?.[0];
        setError(firstError?.message || "Chyba validace");
      } else if (error instanceof APIError) {
        setError(error.data?.message?.content || error.message);
      } else if (error instanceof Error) {
        setError(error.message);
      } else {
        setError("Nepodařilo se přihlásit. Zkuste to znovu.");
      }
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    try {
      const validatedData = registerSchema.parse({ identifier, pass, email });

      const response = await spi.users.register(validatedData.identifier, validatedData.pass, validatedData.email);
      console.log("ASDJASDIOJASDIOASDIO")
      if (response === "Registration has been successful") {
        setIsVerificationStep(true);
        setIsRegistering(false);
        setError("");
        
      }
    } catch (error) {
      if (error instanceof z.ZodError) {
        const firstError = error.issues?.[0];
        setError(firstError?.message || "Chyba validace");
      } else if (error instanceof APIError) {
        setError(error.data?.message?.content || error.message);
      } else if (error instanceof Error) {
        setError(error.message);
      } else {
        setError("Nepodařilo se registrovat. Zkuste to znovu.");
      }
    }
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    try {
      const validatedData = verifySchema.parse({ email, code });

      await spi.users.verify(validatedData.email, validatedData.code);
      setIsLoggedIn(true);
      setIsDialogOpen(false);
      setEmail("");
      setPass("");
      setCode("");

      // Vyvolat event pro změnu stavu přihlášení
      window.dispatchEvent(new Event('authStateChanged'));
    } catch (error) {
      if (error instanceof z.ZodError) {
        const firstError = error.issues?.[0];
        setError(firstError?.message || "Chyba validace");
      } else if (error instanceof APIError) {
        setError(error.data?.message?.content || error.message);
      } else if (error instanceof Error) {
        setError(error.message);
      } else {
        setError("Nepodařilo se ověřit kód. Zkuste to znovu.");
      }
    }
  };

  const toggleMode = () => {
    setIsRegistering(!isRegistering);
    setError("");
    setEmail("");
    setPass("");
    setCode("");
    setIsVerificationStep(false);
  };

  return (
    <>
      {isLoggedIn ? (
          <Link href="/acc">
            <Button variant={"ghost"}><User /> Můj účet</Button>
          </Link>
        
      ) : (
        <>
          <Button 
            variant="outline" 
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setIsDialogOpen(true);
            }}
          >
            Přihlásit se / Registrovat
          </Button>

        
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
           <DialogContent 
              className="sm:max-w-[425px]"
              onClick={(e) => e.stopPropagation()}
            >
              <DialogHeader>
                <DialogTitle>{isRegistering ? "Registrace" : "Přihlášení"}</DialogTitle>
                <DialogDescription>
                  {isRegistering
                    ? "Vytvořte nový účet."
                    : "Přihlaste se do svého účtu."}
                </DialogDescription>
              </DialogHeader>

              {/* Zabránime aj prebublávaniu samotného submit eventu */}
              <form 
                onSubmit={(e) => {
                  e.preventDefault();
                  e.stopPropagation(); // Toto je kľúčové pre mobil!
                  
                  if (isVerificationStep) {
                    handleVerify(e);
                  } else if (isRegistering) {
                    handleRegister(e);
                  } else {
                    handleLogin(e);
                  }
                }}
              >
                <div className="grid gap-4">
                  {isVerificationStep && (
                    <Alert className="border-blue-500 bg-blue-50 dark:bg-blue-950">
                      <Mail className="h-4 w-4 text-blue-600" />
                      <AlertTitle className="text-blue-800 dark:text-blue-200">Ověřte váš email</AlertTitle>
                      <AlertDescription className="text-blue-700 dark:text-blue-300">
                        Poslali jsme vám ověřovací kód na adresu <strong>{email}</strong>. Zkontrolujte svou schránku a zadejte kód níže.
                      </AlertDescription>
                    </Alert>
                  )}

                  <div className="grid gap-3">
                    <Label htmlFor="identifier" className={isVerificationStep ? "text-muted-foreground" : ""}>Username</Label>
                    <Input
                      id="identifier"
                      name="identifier"
                      value={identifier}
                      onChange={(e) => setIdentifier(e.target.value)}
                      disabled={isVerificationStep}
                      className={isVerificationStep ? "bg-muted cursor-not-allowed" : ""}
                    />
                  </div>
                  {isRegistering && !isVerificationStep && (
                    <>
                      <div className="grid gap-3">
                        <Label htmlFor="email">Email</Label>
                        <Input
                          id="email"
                          name="email"
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                        />
                      </div>
                    </>
                  )}
                  <div className="grid gap-3">
                    <Label htmlFor="password" className={isVerificationStep ? "text-muted-foreground" : ""}>Heslo</Label>
                    <Input
                      id="password"
                      name="password"
                      type="password"
                      value={pass}
                      onChange={(e) => setPass(e.target.value)}
                      disabled={isVerificationStep}
                      className={isVerificationStep ? "bg-muted cursor-not-allowed" : ""}
                    />
                  </div>


                  {isVerificationStep && (
                    <div className="grid gap-3">
                      <Label htmlFor="code">Ověřovací kód</Label>
                      <Input
                        id="code"
                        name="code"
                        type="text"
                        value={code}
                        onChange={(e) => setCode(e.target.value)}
                        placeholder="Zadejte kód z emailu"
                        autoFocus
                      />
                    </div>
                  )}

                  {error && (
                    <Alert variant="destructive">
                      <AlertCircle className="h-4 w-4" />
                      <AlertTitle>Chyba</AlertTitle>
                      <AlertDescription>{error}</AlertDescription>
                    </Alert>
                  )}
                </div>

                <DialogFooter className="mt-4">
                  <DialogClose asChild>
                    <Button variant="outline">Zrušit</Button>
                  </DialogClose>
                  <Button type="submit">
                    {isRegistering && !isVerificationStep
                      ? "Registrovat"
                      : isVerificationStep
                      ? "Ověřit kód"
                      : "Přihlásit se"}
                  </Button>
                </DialogFooter>
              </form>

              {/* Button to toggle between login and register mode */}
              {!isVerificationStep && (
                <div className="text-center mt-4">
                  <Button variant="link" onClick={toggleMode}>
                    {isRegistering
                      ? "Máte účet? Přihlásit se"
                      : "Nemáte účet? Registrovat se"}
                  </Button>
                </div>
              )}
            </DialogContent>
          </Dialog>
        </>
      )}
    </>
  );
}
