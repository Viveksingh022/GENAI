// pdf load karna hai

import * as dotenv from 'dotenv';
dotenv.config();

import { PineconeStore } from '@langchain/pinecone';
import { Pinecone } from '@pinecone-database/pinecone';
import { PDFLoader } from '@langchain/community/document_loaders/fs/pdf';
import { RecursiveCharacterTextSplitter } from '@langchain/textsplitters';
import { GoogleGenerativeAIEmbeddings } from '@langchain/google-genai';

async function indexDocument(){

const PDF_PATH = './dsa.pdf';
const pdfLoader = new PDFLoader(PDF_PATH);
const rawDocs = await pdfLoader.load();
console.log("PDF LOADED");

//chunking karo 

const textSplitter = new RecursiveCharacterTextSplitter({
    chunkSize: 1000,
    chunkOverlap: 200,
  });
const chunkedDocs = await textSplitter.splitDocuments(rawDocs);
console.log("PDF CHUNKED SUCCESSFULLY");
//console.log(chunkedDocs);

//Vector store me save karna hai


const embeddings = new GoogleGenerativeAIEmbeddings({
    apiKey: process.env.GEMINI_API_KEY,
  model: 'gemini-embedding-001',
  outputDimensionality: 1000,
  });
  embeddings.embedDocuments = async (documents) => {
    const vectors = [];
    for (const document of documents) {
      vectors.push(await embeddings.embedQuery(document));
    }
    return vectors;
  };

  console.log("EMBEDDINGS CREATED SUCCESSFULLY");

  //Database ko configure kar lete hai 
const pinecone = new Pinecone();
const pineconeIndex = pinecone.Index(process.env.PINECONE_INDEX_NAME);

//langchain ke through chunking , embedding aur vector store me save karna hai

await PineconeStore.fromDocuments(chunkedDocs, embeddings, {
    pineconeIndex,
    maxConcurrency: 5,
  });

//console.log(rawDocs.length);

console.log("Document indexed successfully!");

}

indexDocument();