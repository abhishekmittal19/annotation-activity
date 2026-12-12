import { NextResponse } from "next/server";

const BACKEND_API_URL =
  process.env.BACKEND_API_URL ||
  (process.env.NODE_ENV === "production" ? "" : "http://localhost:4000/api");

async function proxyRequest(request, context) {
  try {
    if (!BACKEND_API_URL) {
      console.error("BACKEND_API_URL is not configured");

      return NextResponse.json(
        { message: "Backend API URL is not configured" },
        { status: 500 },
      );
    }

    const { path } = await context.params;
    const backendPath = path.join("/");
    const search = request.nextUrl.search;

    const token = request.cookies.get("aurora_token")?.value;

    if (!token) {
      return NextResponse.json(
        { message: "Authentication required" },
        { status: 401 },
      );
    }

    const isReadRequest = request.method === "GET" || request.method === "HEAD";

    const body = isReadRequest ? undefined : await request.arrayBuffer();

    const headers = new Headers();

    headers.set("Cookie", `aurora_token=${token}`);

    const contentType = request.headers.get("content-type");

    if (contentType) {
      headers.set("Content-Type", contentType);
    }

    const backendResponse = await fetch(
      `${BACKEND_API_URL.replace(/\/$/, "")}/${backendPath}${search}`,
      {
        method: request.method,
        headers,
        body,
        cache: "no-store",
      },
    );

    const responseBody = await backendResponse.arrayBuffer();

    const responseHeaders = new Headers();
    const responseContentType = backendResponse.headers.get("content-type");

    if (responseContentType) {
      responseHeaders.set("Content-Type", responseContentType);
    }

    return new NextResponse(responseBody, {
      status: backendResponse.status,
      headers: responseHeaders,
    });
  } catch (error) {
    console.error("BACKEND PROXY ERROR:", error);

    return NextResponse.json(
      { message: "Backend service unavailable" },
      { status: 502 },
    );
  }
}

export const GET = proxyRequest;
export const POST = proxyRequest;
export const PATCH = proxyRequest;
export const PUT = proxyRequest;
export const DELETE = proxyRequest;
export const OPTIONS = proxyRequest;
