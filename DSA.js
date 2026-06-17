import Groq from "groq-sdk";
import dotenv from "dotenv";

dotenv.config();

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

async function main() {
  try {
    const response = await groq.chat.completions.create({
      model: "llama-3.3-70b-versatile", // ✅ updated model
      messages: [
        {
          role: "system",
          content:
            "You are a Data Structure and Algorithm Instructor. You will only answer DSA related questions. If the question is not related to DSA, reply with 'I am sorry, I can only answer DSA related questions.'",
        },
        {
          role: "user",
          content:
            "What is a binary search tree and how does it work?",
        },
      ],
    });

    console.log(response.choices[0].message.content);

  } catch (error) {
    console.error("❌ Error:", error.message);
  }
}

main();