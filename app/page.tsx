import { SecretsApp } from '@/components/secrets-app'

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ secret?: string | string[] }>
}) {
  const { secret } = await searchParams
  const raw = Array.isArray(secret) ? secret[0] : secret
  const initialSecretId = raw && /^\d{1,7}$/.test(raw) ? Number(raw) : null

  return <SecretsApp initialSecretId={initialSecretId} />
}
