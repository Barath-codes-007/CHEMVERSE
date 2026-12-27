/**
 * Optional local FastAPI scientific backend adapter (backend/main.py).
 * Frontend runs 100% standalone offline when backend is not running.
 */
const DEFAULT_BACKEND_URL = 'http://127.0.0.1:8000';

export interface BackendHealth {
  online: boolean;
  sympyAvailable?: boolean;
  numpyAvailable?: boolean;
  rdkitAvailable?: boolean;
  version?: string;
}

export async function checkBackendHealth(baseUrl = DEFAULT_BACKEND_URL): Promise<BackendHealth> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 1800);
  try {
    const res = await fetch(`${baseUrl}/api/health`, { signal: controller.signal });
    if (!res.ok) return { online: false };
    const data = await res.json();
    return {
      online: true,
      sympyAvailable: Boolean(data.sympy),
      numpyAvailable: Boolean(data.numpy),
      rdkitAvailable: Boolean(data.rdkit),
      version: String(data.version ?? '1.0'),
    };
  } catch {
    return { online: false };
  } finally {
    clearTimeout(timeout);
  }
}
