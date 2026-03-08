const Groq = require("groq-sdk");
require("dotenv").config();

let groq = null;
if (process.env.GROQ_API_KEY) {
  groq = new Groq({ apiKey: process.env.GROQ_API_KEY });
}

async function analyzeThreat({
  description,
  suspiciousLink,
  phoneNumber,
  emailContent,
  screenshotBuffer,
  screenshotMimeType,
}) {
  // Construct a prompt based on provided inputs
  let promptText = `Analyze the following user report for potential cyber threats (like Phishing, Scams, Malware, Social Engineering).
  
Provide the output in strict JSON format matching this structure:
{
  "threatDetected": "Threat Type Name or None",
  "riskLevel": "High" | "Medium" | "Low",
  "confidenceScore": 85,
  "explanation": "Detailed explanation of why this is dangerous, analyzing bullet points of indicators.",
  "recommendedActions": ["Action 1", "Action 2", "Action 3"]
}
`;

  if (description) promptText += `\nUser Description: ${description}`;
  if (suspiciousLink) promptText += `\nSuspicious Link: ${suspiciousLink}`;
  if (phoneNumber) promptText += `\nSuspicious Phone Number: ${phoneNumber}`;
  if (emailContent) promptText += `\nEmail Content: ${emailContent}`;

  let messages = [
    {
      role: "system",
      content:
        "You are an elite AI cybersecurity analyst and threat detection engine.",
    },
  ];

  // If there is an image, use the vision model, else use standard model
  let modelName = "llama-3.1-8b-instant"; // Standard model

  if (screenshotBuffer) {
    modelName = "meta-llama/llama-4-scout-17b-16e-instruct"; // Vision capable model
    const base64Image = screenshotBuffer.toString("base64");
    messages.push({
      role: "user",
      content: [
        { type: "text", text: promptText },
        {
          type: "image_url",
          image_url: {
            url: `data:${screenshotMimeType};base64,${base64Image}`,
          },
        },
      ],
    });
  } else {
    messages.push({ role: "user", content: promptText });
  }

  try {
    if (!groq) {
      console.warn(
        "GROQ_API_KEY is not set. Returning mock threat analysis data.",
      );
      return {
        threatDetected: "Mock: Phishing Attempt",
        riskLevel: "High",
        confidenceScore: 95,
        explanation:
          "This is a mock analysis. The system detected urgent language and suspicious links characteristic of phishing.",
        recommendedActions: [
          "Do not click links",
          "Verify sender",
          "Contact bank directly",
        ],
      };
    }

    const chatCompletion = await groq.chat.completions.create({
      messages: messages,
      model: modelName,
      temperature: 0.1, // Low temperature for factual analysis
      response_format: { type: "json_object" },
    });

    const responseContent = chatCompletion.choices[0]?.message?.content;
    const parsedResult = JSON.parse(responseContent);
    return parsedResult;
  } catch (error) {
    console.error("Groq API Error:", error);
    throw new Error("Failed to analyze threat through AI.");
  }
}

module.exports = { analyzeThreat };
