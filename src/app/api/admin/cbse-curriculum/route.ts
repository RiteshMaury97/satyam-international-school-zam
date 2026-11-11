import { NextRequest } from "next/server";
import {
  cbseDELETE,
  cbseGET,
  cbsePATCH,
  cbsePOST,
} from "@/features/cbse-curriculum/api";

export const runtime = "nodejs";

export const GET = (request: NextRequest) => cbseGET("curriculum", request);
export const POST = (request: NextRequest) => cbsePOST("curriculum", request);
export const PATCH = (request: NextRequest) => cbsePATCH("curriculum", request);
export const DELETE = (request: NextRequest) =>
  cbseDELETE("curriculum", request);
