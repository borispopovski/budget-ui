import { useState } from "react"

import {
  ApiError,
  requestPasswordReset,
  type UserProfileResponse,
} from "../../api"

interface ProfilePageProps {
  profile: UserProfileResponse | null
}

export default function ProfilePage({ profile }: ProfilePageProps) {
  const [isRequestingReset, setIsRequestingReset] = useState(false)

  const [resetMessage, setResetMessage] = useState("")

  const [resetError, setResetError] = useState("")

  const handlePasswordResetRequest = async () => {
    if (!profile) return

    setIsRequestingReset(true)

    setResetMessage("")

    setResetError("")

    try {
      await requestPasswordReset(profile.email)

      setResetMessage(
        "Барањето е обработено. Во локална развојна поставка, линкот за ресетирање се прикажува во логот на backend.",
      )
    } catch (error) {
      setResetError(
        error instanceof Error
          ? error.message
          : "Барањето за ресетирање не успеа.",
      )
    } finally {
      setIsRequestingReset(false)
    }
  }

  if (!profile) {
    return (
      <section className="rounded-3xl border border-line bg-white p-6 text-sm text-muted shadow-card">
        Податоците за профилот се вчитуваат...
      </section>
    )
  }

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <section className="rounded-3xl border border-line bg-white p-5 shadow-card sm:p-6">
        <h2 className="text-lg font-semibold">Лични податоци</h2>
        <p className="mt-1 text-sm text-muted">
          Податоци поврзани со вашата регистрирана сметка.
        </p>
        <dl className="mt-6 space-y-4">
          <div className="rounded-2xl bg-stone/50 p-4">
            <dt className="text-xs font-semibold text-muted">Име и презиме</dt>
            <dd className="mt-1 font-semibold">
              {profile.firstName} {profile.lastName}
            </dd>
          </div>
          <div className="rounded-2xl bg-stone/50 p-4">
            <dt className="text-xs font-semibold text-muted">Е-пошта</dt>
            <dd className="mt-1 font-semibold">{profile.email}</dd>
          </div>
        </dl>
      </section>

      <section className="rounded-3xl border border-line bg-white p-5 shadow-card sm:p-6">
        <h2 className="text-lg font-semibold">Безбедност</h2>
        <p className="mt-1 text-sm text-muted">
          Побарајте линк за да поставите нова лозинка за вашата сметка.
        </p>
        <button
          className="mt-6 rounded-xl bg-ink px-4 py-3 text-sm font-semibold text-white transition hover:bg-ink-soft disabled:cursor-not-allowed disabled:opacity-60"
          disabled={isRequestingReset}
          onClick={handlePasswordResetRequest}
          type="button"
        >
          {isRequestingReset
            ? "Се испраќа барањето..."
            : "Побарај линк за ресетирање"}
        </button>
        {resetMessage && (
          <p
            className="mt-4 rounded-xl bg-lime-soft p-3 text-sm text-lime-deep"
            role="status"
          >
            {resetMessage}
          </p>
        )}
        {resetError && (
          <p
            className="mt-4 rounded-xl bg-peach-soft p-3 text-sm text-peach-deep"
            role="alert"
          >
            {resetError}
          </p>
        )}
      </section>
    </div>
  )
}
