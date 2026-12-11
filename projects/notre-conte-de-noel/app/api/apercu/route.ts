import { POST as previewPost } from "@/app/api/preview/route";

/** Alias de /api/preview — équivalent du /api/plakat du concurrent. */
export async function POST(request: Request) {
  return previewPost(request);
}
