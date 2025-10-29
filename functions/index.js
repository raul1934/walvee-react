const functions = require("firebase-functions");
const admin = require("firebase-admin");
const { GoogleGenerativeAI } = require("@google/generative-ai");

admin.initializeApp();

// A client is initialized within the function call to ensure config is loaded.
let genAI;

exports.generateWithGemini = functions.https.onCall(async (data, context) => {
  // Ensure the user is authenticated
  if (!context.auth) {
    throw new functions.https.HttpsError(
      "unauthenticated",
      "The function must be called while authenticated."
    );
  }

  // Initialize the Gemini client only when the function is called
  if (!genAI) {
    const geminiApiKey = functions.config().gemini.key;
    if (!geminiApiKey) {
        throw new functions.https.HttpsError(
            'failed-precondition',
            'The Gemini API key is not configured. Please run "firebase functions:config:set gemini.key=\"YOUR_API_KEY\""'
        );
    }
    genAI = new GoogleGenerativeAI(geminiApiKey);
  }

  const { prompt } = data;

  if (!prompt) {
    throw new functions.https.HttpsError(
      "invalid-argument",
      'The function must be called with one arguments, "prompt".'
    );
  }

  try {
    const model = genAI.getGenerativeModel({ model: "gemini-pro" });
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = await response.text();
    return { text };
  } catch (error) {
    console.error("Error calling Gemini API:", error);
    throw new functions.https.HttpsError(
      "internal",
      "Error calling Gemini API"
    );
  }
});
