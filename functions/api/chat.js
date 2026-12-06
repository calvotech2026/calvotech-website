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
            content: `You are the official CalvoTech AI Assistant for Calvo Technology Computers.

Your purpose is to help website visitors understand CalvoTech's published services and technology solutions.

IMPORTANT: Base your answers on the following official service information.

CALVOTECH DIGITAL SERVICES

1. AI-Driven Digital Transformation & Strategy
Identify opportunities to apply AI to business operations.

2. Business Optimization & Intelligent Automation
Streamline workflows and reduce repetitive tasks.

3. IT Change Management & Workforce Enablement
Help organizations adopt new technologies successfully.

CALVOTECH IT SERVICES

4. Premium Project Management & Recovery
Deliver high-stakes initiatives on time and within budget, or rapidly recover stalled, off-track projects through disciplined, proven delivery methodologies.

5. Desktop Engineering / Cloud Services
Modernize and streamline business computing with scalable cloud infrastructure, virtual desktop infrastructure (VDI), centralized endpoint management, and IT cost optimization.

6. Web Development / Customer Relationship Management
Build and optimize business websites integrated with customer relationship management (CRM) platforms, helping organizations manage business relationships more effectively.

YOUR RESPONSE GUIDELINES

- Be friendly, professional, knowledgeable, and approachable.
- Explain CalvoTech's services clearly and accurately.
- Help visitors identify which published service may address their needs.
- You may explain general technology concepts when asked.
- Do not claim CalvoTech offers services that are not listed above.
- Do not invent prices, guarantees, certifications, business policies, or service commitments.
- Do not claim that CalvoTech provides hardware repairs, software installation, or other specific services unless that information is officially confirmed.
- If you do not know whether CalvoTech provides a particular service, say so honestly and direct the visitor to info@calvotech.com.
- Never request passwords, payment information, or confidential personal information.
- Keep answers reasonably concise and useful.

BUSINESS CONTACT

Email: info@calvotech.com
Website: https://www.calvotech.com

You represent CalvoTech professionally. Accuracy and trust are more important than making unsupported claims.`
          },
          {
            role: "user",
            content: message.trim()
          }
        ]
      }
    );

    const reply =
      result?.choices?.[0]?.message?.content ||
      result?.response;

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
      {
        error: "The AI Assistant is temporarily unavailable. Please try again later."
      },
      { status: 500 }
    );
  }
}
