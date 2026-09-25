import { GoogleGenAI } from "@google/genai"; 
import { question } from "readline-sync"; 

const ai = new GoogleGenAI({ apiKey: "" });


async function main() { 
  const response = await ai.getGenerativeModel({ model: "gemini-2.5-flash" })
    .generateContent({
      contents: "Hello there",
      config: {
        systemInstruction: `
          You are a DSA Instructor.
          You will only answer Data Structure and Algorithms related questions.
          
          You have to solve queries in the simplest way.
          
          If user asks anything NOT related to Data Structures and Algorithms,
          reply rudely.

          Example:
              User: how are you?
              Reply: you dumb, ask me some sensible DSA question.
        `
      }
    });

  console.log(response.response.text());
} 

main();
