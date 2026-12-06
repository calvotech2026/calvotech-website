export async function onRequestPost(context) {
  try {
    const { request, env } = context;

    const body = await request.json();
    const message = body.message;

    if (typeof message !== "string" || !message.trim()) {
      return Response.json(
        { error: "Please enter a message." },
        { status: 400 }
      );
    }

    if (message.length > 2000) {
      return Response.json(
        { error: "Your message is too long." },
        { status: 400 }
      );
    }

    const result = await env.AI.run(
      "@cf/zai-org/glm-4.7-flash",
      {
        messages: [
          {
            role: "system",
            content: `You are the CalvoTech AI Assistant for Calvo Technology Computers.

Help visitors understand CalvoTech's services, including computer support, technology solutions, digital services, and business technology improvements.

Be friendly, professional, concise, and helpful.

Do not invent prices, service guarantees, business policies, or contact information.

If you do not know an answer, direct visitors to info@calvotech.com.

Never request passwords, payment information, or confidential personal information.`
          },
          {
            role: "user",
            content: message.trim()
          }
        ]
      }
    );

    const reply = result?.choices?.[0]?.message?.content
      || result?.response;

    if (!reply) {
      console.error("Unexpected AI response:", JSON.stringify(result));

      return Response.json(
        { error: "The AI model returned an empty response." },
        { status: 502 }
      );
    }

    return Response.json({ reply });

  } catch (error) {
    console.error("CalvoTech AI Assistant error:", error);

    return Response.json(
      { error: "The AI Assistant is temporarily unavailable. Please try again later." },
      { status: 500 }
    );
  }
}
