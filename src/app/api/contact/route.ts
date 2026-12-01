import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";

export async function POST(req: Request) {
  try {
    const body = await req.json();

    const name = (body.name || "").trim();
    const email = (body.email || "").trim();
    const topic = (body.topic || "General Inquiry").trim();
    const message = (body.message || "").trim();

    if (!name || !email || !message) {
      return NextResponse.json(
        { error: "Name, email, and message are required." },
        { status: 400 }
      );
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    const { db } = await connectToDatabase();
    const contactCollection = db.collection("contact_messages");

    const doc = {
      name,
      email,
      topic,
      message,
      status: "unread",
      createdAt: new Date().toISOString(),
    };

    const result = await contactCollection.insertOne(doc);

    return NextResponse.json({
      success: true,
      id: result.insertedId.toString(),
    });
  } catch (error: any) {
    console.error("Contact form submission error:", error);
    return NextResponse.json(
      { error: "Failed to send message. Please try again later." },
      { status: 500 }
    );
  }
}