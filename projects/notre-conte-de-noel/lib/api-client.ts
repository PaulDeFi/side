export const CLIENT_ERROR = "Oups, réessaie dans un instant.";

export async function readResponseJson<T extends { error?: string }>(res: Response): Promise<T> {
  const text = await res.text();
  if (!text) {
    if (!res.ok) throw new Error(CLIENT_ERROR);
    return {} as T;
  }
  try {
    return JSON.parse(text) as T;
  } catch {
    throw new Error(CLIENT_ERROR);
  }
}
