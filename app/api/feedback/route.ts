import { NextResponse } from "next/server";
import { supabase } from "@/app/lib/supabase";
import { Resend } from "resend";
const resend = new Resend(
  process.env.RESEND_API_KEY!
);
export async function POST(request: Request) {
  try {
    const body = await request.json();

    const {
      name,
      email,
      url,
      category,
      message,
    } = body;

    const { error } = await supabase
      .from("feedback")
      .insert({
        name,
        email,
        url,
        category,
        message,
        status: "new",
      });

    if (error) {
      return NextResponse.json(
        {
          success: false,
          error: error.message,
        },
        { status: 500 }
      );
    }

    await resend.emails.send({
      from: "onboarding@resend.dev",
      to: "kristopher.hackett@outlook.com", // replace this

      subject: `🚀 GridMiles Feedback | ${category}`,

      html: `
        <h2>New Feedback Received</h2>

        <p><strong>Name:</strong> ${
          name || "Not Provided"
        }</p>

        <p><strong>Email:</strong> ${
          email || "Not Provided"
        }</p>

        <p><strong>Category:</strong> ${category}</p>

        <p><strong>Related URL:</strong> ${
          url || "Not Provided"
        }</p>

        <p><strong>Message:</strong></p>

        <p>${message}</p>
        <p><strong>Submitted:</strong> ${new Date().toLocaleString("en-GB")}</p>
      `,
    });

    return NextResponse.json({
      success: true,
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Unknown error",
      },
      {
        status: 500,
      }
    );
  }
}