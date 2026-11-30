import { NextResponse } from "next/server";

export async function POST(request) {
  try {
    const token = request.cookies.get("aurora_token")?.value;

    if (!token) {
      return NextResponse.json(
        { message: "Authentication required" },
        { status: 401 },
      );
    }

    const backendBase = process.env.BACKEND_API_URL?.replace(/\/+$/, "");

    if (!backendBase || backendBase.includes("localhost")) {
      console.error("Invalid production BACKEND_API_URL");

      return NextResponse.json(
        { message: "Backend URL is not configured correctly" },
        { status: 500 },
      );
    }

    const apiBase = backendBase.endsWith("/api")
      ? backendBase
      : `${backendBase}/api`;

    const backendUrl = `${apiBase}/auth/socket-token`;

    const backendResponse = await fetch(backendUrl, {
      method: "POST",
      headers: {
        Cookie: `aurora_token=${token}`,
      },
      cache: "no-store",
    });

    const responseText = await backendResponse.text();

    let data;

    try {
      data = JSON.parse(responseText);
    } catch {
      console.error(
        "Backend returned non-JSON response:",
        backendResponse.status,
        responseText.slice(0, 500),
      );

      return NextResponse.json(
        { message: "Invalid response from authentication server" },
        { status: 502 },
      );
    }

    if (!backendResponse.ok) {
      console.error(
        "Backend socket-token request failed:",
        backendResponse.status,
        data,
      );
    }

    return NextResponse.json(data, {
      status: backendResponse.status,
      headers: {
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("SOCKET TOKEN API ERROR:", error);

    return NextResponse.json(
      { message: "Unable to authenticate socket connection" },
      { status: 500 },
    );
  }
}
