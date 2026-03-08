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
  // If all inputs are somehow empty, return safe immediately
  if (
    !description &&
    !suspiciousLink &&
    !phoneNumber &&
    !emailContent &&
    !screenshotBuffer
  ) {
    return {
      threatDetected: "None",
      riskLevel: "Low",
      confidenceScore: 100,
      explanation: "No content was provided for analysis.",
      recommendedActions: [
        "Provide text, a link, a phone number, or an image to analyze.",
      ],
    };
  }

  // Construct a prompt based on provided inputs
  let promptText = `Analyze the following user input for potential cyber threats (Phishing, Scams, Malware, Social Engineering).
  
CRITICAL INSTRUCTIONS:
1. DO NOT assume the input is malicious. Many inputs will be completely benign (e.g., normal business emails, standard URLs like google.com, regular phone numbers, or casual text).
2. If the input appears benign, normal, or lacks clear Indicators of Compromise (IoCs), you MUST classify it as Safe/None with a Low risk level.
3. Only flag something as Medium or High risk if there are clear signs of a threat (e.g., urgency tactics, unknown/suspicious domains masking as legitimate ones, requests for sensitive info, known scam numbers).

Provide the output in strict JSON format matching exactly this structure:
{
  "threatDetected": "Threat Type Name" (or "None" if benign/safe),
  "riskLevel": "High" | "Medium" | "Low",
  "confidenceScore": 0-100,
  "explanation": "Detailed explanation of your reasoning. If Safe/None, explain why it looks legitimate.",
  "recommendedActions": ["Action 1", "Action 2"] (If Safe/None, you can say "No action needed" or "Proceed safely")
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
  let modelName = "llama-3.3-70b-versatile"; // High accuracy standard model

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
