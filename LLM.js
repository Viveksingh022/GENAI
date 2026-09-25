import { GoogleGenAI } from "@google/genai";
import readlineSync from "readline-sync";

const ai = new GoogleGenAI({ apiKey: "" });


const History = [];

async function main(userProblem) {

  // add message to history
  History.push({
    role: "user",
    parts: [{ text: userProblem }]
  });

  const response = await ai.models.generateContent({
    model: "gemini-2.0-flash",

    contents: History  // FIXED: contents must be provided
  });

  // print model reply
  console.log("AI:", response.candidates[0].content.parts[0].text);

  // add model reply to history  
  History.push({
    role: "model",
    parts: [{ text: response.candidates[0].content.parts[0].text }]
  });
}

async function chat() {
  while (true) {
    const userProblem = readlineSync.question("You: ");
    await main(userProblem);
  }
}

chat();
