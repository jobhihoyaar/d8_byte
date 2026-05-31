import { NextResponse } from "next/server";

export async function POST(request: Request) {
    console.log("🚀 Chat API route called");

    const { message, botName, userId } = await request.json(); // Extract userId from request
    console.log("📨 Request data:", { message, botName, userId });

    try {
        // Use the userId sent from the UI, or generate anonymous ID as fallback
        const finalUserId = userId || "anonymous_" + Date.now().toString();
        console.log("👤 Final User ID to use:", finalUserId);

        const payload = {
            api_tier: "FREE_TIER",
            user_id: finalUserId, // Use the userId from the UI
            persona_name: "Ravenna_Bloom",
            user_prompt: message,
        };
        console.log("📦 Payload to send:", payload);

        console.log("🔄 Making request to external API...");
        const response = await fetch('https://apis-service-237050011832.us-central1.run.app/chat', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(payload),
        });

        console.log("📡 External API response status:", response.status);
        console.log("📡 External API response ok:", response.ok);

        const data = await response.json();
        console.log("📄 External API response data:", data);

        if (!response.ok) {
            console.error("❌ External API returned error:", data);
            throw new Error(data.response || 'Failed to get response from AI');
        }

        console.log("✅ Successfully got response from external API");
        console.log("💬 Bot response:", data.response);

        // The new API returns the response directly in the "response" field
        return NextResponse.json({ response: data.response });

    } catch (error) {
        console.error("💥 Error in chat API route:", error);
        console.error("💥 Error message:", error instanceof Error ? error.message : 'Unknown error');
        console.error("💥 Error stack:", error instanceof Error ? error.stack : 'No stack trace');

        return NextResponse.json(
            { error: "Failed to get response from AI" },
            { status: 500 }
        );
    }
}
