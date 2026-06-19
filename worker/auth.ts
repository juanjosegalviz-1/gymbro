export async function safeTokenEqual(expected: string, actual: string): Promise<boolean> {
  if (!expected || !actual) return false
  const encoder = new TextEncoder()
  const [expectedHash, actualHash] = await Promise.all([
    crypto.subtle.digest('SHA-256', encoder.encode(expected)),
    crypto.subtle.digest('SHA-256', encoder.encode(actual)),
  ])
  const left = new Uint8Array(expectedHash)
  const right = new Uint8Array(actualHash)
  let difference = 0
  for (let index = 0; index < left.length; index += 1) difference |= left[index] ^ right[index]
  return difference === 0
}
