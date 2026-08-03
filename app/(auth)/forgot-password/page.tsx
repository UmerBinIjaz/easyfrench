"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useToast } from "@/components/providers/ToastProvider"
import { Mail } from "lucide-react"

export default function ForgotPasswordPage() {
  const router = useRouter()
  const { showToast } = useToast()
  
  const [email, setEmail] = useState("")
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      const res = await fetch("/api/auth/verify-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email })
      })

      if (!res.ok) {
        const error = await res.json()
        showToast(error.message || "Email not found.")
        setIsLoading(false)
        return
      }

      // Email exists, proceed to reset password page
      router.push(`/reset-password?email=${encodeURIComponent(email)}`)
    } catch (err) {
      showToast("An unexpected error occurred.")
      setIsLoading(false)
    }
  }

  return (
    <>
      <div className="auth-page-header">
        <div className="auth-icon-badge">
          <Mail size={22} />
        </div>
        <h2>Forgot Password?</h2>
        <p>Enter your email and we&apos;ll help you get back in.</p>
      </div>

      <form className="auth-form" onSubmit={handleSubmit}>
        <div className="auth-field">
          <label htmlFor="forgot-email">Email address</label>
          <Input
            id="forgot-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="example@gmail.com"
          />
        </div>

        <Button type="submit" className="w-full touch-target" disabled={isLoading || !email}>
          {isLoading ? "Verifying..." : "Continue"}
        </Button>
      </form>

      <div className="auth-switch-text">
        <span>Remember your password?{" "}</span>
        <Link href="/login">Sign in</Link>
      </div>

      <style>{`
        .auth-page-header {
          text-align: center;
          margin-bottom: 1.75rem;
        }
        .auth-icon-badge {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 52px;
          height: 52px;
          border-radius: 50%;
          background: rgba(255,255,255,0.12);
          border: 1px solid rgba(255,255,255,0.25);
          color: rgba(255,255,255,0.9);
          margin-bottom: 0.75rem;
        }
        .auth-page-header h2 {
          font-size: 1.6rem;
          font-weight: 800;
          letter-spacing: -0.02em;
          margin: 0 0 0.3rem;
        }
        .auth-page-header p {
          font-size: 0.85rem;
          margin: 0;
        }
        .auth-form {
          display: flex;
          flex-direction: column;
          gap: 1.25rem;
        }
        .auth-field {
          display: flex;
          flex-direction: column;
          gap: 0.4rem;
        }
        .auth-field label {
          font-size: 0.82rem;
          font-weight: 500;
        }
        .auth-switch-text {
          margin-top: 1.25rem;
          text-align: center;
          font-size: 0.82rem;
          color: rgba(255,255,255,0.6);
        }
        .auth-switch-text span {
          color: rgba(255,255,255,0.6);
        }
      `}</style>
    </>
  )
}
