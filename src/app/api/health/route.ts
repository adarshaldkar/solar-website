import { handleHealthCheck } from "@/server/http/healthHandler";

export const dynamic = "force-dynamic";

export async function GET() {
  return handleHealthCheck();
}
