// Lectura del payload de un JWT. La firma la comprueba la API; aquí solo se
// necesita saber quién es el usuario y si el token ha caducado.

export function decodeToken<T = any>(token: string): T | null {
  try {
    const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
    return JSON.parse(new TextDecoder().decode(bytes));
  } catch {
    return null;
  }
}

export function isTokenExpired(token: string): boolean {
  const exp = decodeToken<{ exp?: number }>(token)?.exp;
  return !exp || exp * 1000 <= Date.now();
}
