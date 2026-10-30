export function emailHref(value: string | null): string | null {
  const email = value?.trim()
  if (!email || !/^[^\s<>@?%#]+@[^\s<>@?%#]+\.[^\s<>@?%#]+$/.test(email)) return null
  return `mailto:${email}`
}

export function githubHref(value: string | null): string | null {
  if (!value) return null
  try {
    const url = new URL(value)
    if (url.protocol !== 'https:' || !['github.com', 'www.github.com'].includes(url.hostname) || url.username || url.password) return null
    return url.href
  } catch { return null }
}
