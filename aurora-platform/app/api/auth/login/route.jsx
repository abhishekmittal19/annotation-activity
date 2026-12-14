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
      `${BACKEND_API_URL.replace(/\/$/, "")}/auth/login`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
        cache: "no-store",
      },
    );

    const data = await backendResponse.json();

    if (!backendResponse.ok) {
      return NextResponse.json(data, {
        status: backendResponse.status,
      });
    }

    if (!data.token || !data.user) {
      return NextResponse.json(
        { message: "Invalid login response" },
        { status: 500 },
      );
    }

    const response = NextResponse.json({
      user: {
        _id: data.user._id,
        name: data.user.name,
        email: data.user.email,
        role: data.user.role,
      },
    });

    response.cookies.set("aurora_token", data.token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24,
    });

    return response;
  } catch (error) {
    console.error("NEXT LOGIN ERROR:", error);

    return NextResponse.json(
      { message: "Authentication service unavailable" },
      { status: 500 },
    );
  }
}
