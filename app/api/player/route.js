import { GoogleGenerativeAI } from "@google/generative-ai";

export async function POST(req) {
  try {
    const { playerName } = await req.json();
    
    // We access the key without the "!" symbol
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

    const prompt = `
      Act as a professional football scout. Provide a detailed "Tactical Breakdown" for: ${playerName}.
      Return the data in this exact format:
      FULL NAME: [Full legal name]
      HEIGHT: [Height in cm]
      NATIONALITY: [Country]
      POSITION: [General position]
      PLAYING STYLE: [Detailed sentence about their style]
      STRENGTHS: [Comma separated list]
      WEAKNESSES: [Comma separated list]
      BEST POSITION: [Specific tactical role]
      CAREER HIGHLIGHTS: [Major achievements and honors]
    `;

    const result = await model.generateContent(prompt);
    const text = result.response.text();

    const extract = (key) => {
      const regex = new RegExp(`${key}:\\s*(.*)`, "i");
      return text.match(regex)?.[1]?.trim() || "N/A";
    };

    return new Response(JSON.stringify({
      fullName: extract("FULL NAME"),
      height: extract("HEIGHT"),
      nationality: extract("NATIONALITY"),
      position: extract("POSITION"),
      playingStyle: extract("PLAYING STYLE"),
      strengths: extract("STRENGTHS"),
      weaknesses: extract("WEAKNESSES"),
      bestPosition: extract("BEST POSITION"),
      careerHighlights: extract("CAREER HIGHLIGHTS")
    }), { status: 200 });

  } catch (error) {
    console.error(error);
    return new Response(JSON.stringify({ error: "AI database error" }), { status: 500 });
  }
}