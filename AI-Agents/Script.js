import { GoogleGenAI } from "@google/genai";
import readlineSync from 'readline-sync';
import fetch from 'node-fetch';

const History = [];
const ai = new GoogleGenAI({ apiKey: ""}); 

function sum({num1,num2}){
    return num1+num2;
}


function prime({num}){

    if(num<2)
        return false;

    for(let i=2;i<=Math.sqrt(num);i++)
        if(num%i==0) return false;

    return true;
}


async function getCryptoPrice({coin}){

   const response = await fetch(`https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&ids=${coin}`)
   const data = await response.json();
 
   return data[0] || data;
}

const sumDeclaration = {
    name:'sum',
    description:"Get the sum of 2 number",
    parameters:{
        type:'object',
        properties:{
            num1:{
                type:'number',
                description: 'It will be first number for addition ex: 10'
            },
            num2:{
                type:'number',
                description:'It will be Second number for addition ex: 10'
            }
        },
        required: ['num1','num2']   
    }
}



const primeDeclaration = {
    name:'prime',
    description:"Get if number if prime or not",
    parameters:{
        type:'object',
        properties:{
            num:{
                type:'number',
                description: 'It will be the number to find it is prime or not ex: 13'
            },
        },
        required: ['num']   
    }
}



const cryptoDeclaration = {
    name:'getCryptoPrice',
    description:"Get the current price of any crypto Currency like bitcoin",
    parameters:{
        type:'object',
        properties:{
            coin:{
                type:'string',
                description: 'It will be the crypto currency name, like bitcoin'
            },
        },
        required: ['coin']   
    }
}


const availableTools = {
    sum:sum,
    prime:prime,
    getCryptoPrice:getCryptoPrice,
}



async function runAgent(userProblem) {

    History.push({
        role:'user',
        parts:[{text:userProblem}]
    });

   
    while(true){
    
   const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: History,
    config: {
        systemInstruction: `You are an AI Agent, You have access of 3 available tools like to
        to find sum of 2 number, get crypto price of any currency and find a number is prime or not
        
        Use these tools whenever required to confirm user query.
        If user ask general question you can answer it directly if you don't need help of these three tools`,
    },
    tools: [{
      functionDeclarations: [sumDeclaration,primeDeclaration,cryptoDeclaration]
    }],
   });

   const parts = response.candidates?.[0]?.content?.parts || [];
   
   let hasFunctionCall = false;
   for (const part of parts) {
     if (part.functionCall) {
       hasFunctionCall = true;
       const { name, args } = part.functionCall;
       
       const funCall = availableTools[name];
       if (!funCall) {
         break;
       }
       
       const result = await funCall(args);
       console.log("→", result);

       const functionResponsePart = {
         name: name,
         response: {
           result: result,
         },
       };
      
       History.push({
         role: "model",
         parts: [
           {
             functionCall: part.functionCall,
           },
         ],
       });

       History.push({
         role: "user",
         parts: [
           {
             functionResponse: functionResponsePart,
           },
         ],
       });
       break;
     }
   }

   if (!hasFunctionCall) {
     const text = parts[0]?.text || "";
     History.push({
       role:'model',
       parts:[{text:text}]
     });
     console.log("→", text);
     break;
   }


  }




}


async function main() {
    const userProblem = readlineSync.question("Ask me anything--> ");
    await runAgent(userProblem);
    main();
}


main();





