import { NextResponse } from "next/server";

const BACKEND_API_URL =
  process.env.BACKEND_API_URL ||
  (process.env.NODE_ENV === "production" ? "" : "http://localhost:4000/api");

export async function POST(request) {
  try {
    if (!BACKEND_API_URL) {
      return NextResponse.json(
        { message: "Backend API URL is not configured" },
        { status: 500 },
      );
    }

    const body = await request.json();

    const backendResponse = await fetch(
      `${BACKEND_API_URL.replace(/\/$/, "")}/auth/register`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: body.name,
          email: body.email,
          password: body.password,
        }),
        cache: "no-store",
      },
    );

    const data = await backendResponse.json();

    return NextResponse.json(data, {
      status: backendResponse.status,
    });
  } catch (error) {
    console.error("NEXT REGISTER ERROR:", error);

    return NextResponse.json(
      { message: "Verification service unavailable" },
      { status: 500 },
    );
  }
}
