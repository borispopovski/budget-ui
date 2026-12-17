import { useState, type FormEvent } from "react"

import { resetPassword } from "../../api"

interface ResetPasswordPageProps {
  token: string | null
}

export default function ResetPasswordPage({ token }: ResetPasswordPageProps) {
  const [password, setPassword] = useState("")

  const [confirmPassword, setConfirmPassword] = useState("")

  const [errorMessage, setErrorMessage] = useState("")

  const [isComplete, setIsComplete] = useState(false)

  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!token) {
      setErrorMessage("Линкот за ресетирање е невалиден или истечен.")

      return
    }

    if (password !== confirmPassword) {
      setErrorMessage("Лозинките не се совпаѓаат.")

      return
    }

    setErrorMessage("")

    setIsSubmitting(true)

    try {
      await resetPassword(token, password, confirmPassword)

      setIsComplete(true)
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Лозинката не може да се ресетира.",
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  const returnToLogin = () => {
    localStorage.removeItem("budget-api-token")

    window.location.assign("/")
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-canvas p-4 text-ink">
      <section className="w-full max-w-lg rounded-3xl border border-line bg-white p-6 shadow-card sm:p-8">
        <h1 className="text-2xl font-bold">Ресетирај лозинка</h1>
        <p className="mt-2 text-sm text-muted">
          Внесете нова лозинка за вашата сметка.
        </p>

        {isComplete ? (
          <div className="mt-6">
            <p
              className="rounded-xl bg-lime-soft p-4 text-sm text-lime-deep"
              role="status"
            >
              Лозинката е успешно променета.
            </p>
            <button
              className="mt-5 w-full rounded-xl bg-ink px-4 py-3 text-sm font-semibold text-white hover:bg-ink-soft"
              onClick={returnToLogin}
              type="button"
            >
              Продолжи кон најава
            </button>
          </div>
        ) : (
          <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
            {!token && (
              <p
                className="rounded-xl bg-peach-soft p-3 text-sm text-peach-deep"
                role="alert"
              >
                Линкот за ресетирање е невалиден или истечен.
              </p>
            )}
            <label className="block text-sm font-semibold">
              Нова лозинка
              <input
                autoComplete="new-password"
                className="mt-1.5 w-full rounded-xl border border-line px-3 py-2.5 font-normal outline-none focus:border-ink"
                onChange={(event) => setPassword(event.target.value)}
                required
                type="password"
                value={password}
              />
            </label>
            <label className="block text-sm font-semibold">
              Потврди нова лозинка
              <input
                autoComplete="new-password"
                className="mt-1.5 w-full rounded-xl border border-line px-3 py-2.5 font-normal outline-none focus:border-ink"
                onChange={(event) => setConfirmPassword(event.target.value)}
                required
                type="password"
                value={confirmPassword}
              />
            </label>
            {errorMessage && (
              <p
                className="rounded-xl bg-peach-soft p-3 text-sm text-peach-deep"
                role="alert"
              >
                {errorMessage}
              </p>
            )}
            <button
              className="w-full rounded-xl bg-ink px-4 py-3 text-sm font-semibold text-white hover:bg-ink-soft disabled:cursor-not-allowed disabled:opacity-60"
              disabled={isSubmitting || !token}
              type="submit"
            >
              {isSubmitting ? "Се зачувува..." : "Промени лозинка"}
            </button>
          </form>
        )}
      </section>
    </main>
  )
}
