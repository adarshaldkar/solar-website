import { type NextRequest } from "next/server";
import {
  handleGetEnquiries,
  handlePostEnquiry,
} from "@/server/http/enquiriesHandler";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  return handlePostEnquiry(request);
}

export async function GET(request: NextRequest) {
  return handleGetEnquiries(request);
}
