const fs = require("fs");
const readline = require("readline");

// ==========================================
// LOAD DATASET FROM CSV
// ==========================================

const rawData = fs.readFileSync("emails.csv", "utf8");

const lines = rawData.trim().split("\n");

let trainingData = [];

// Skip header row
for (let i = 1; i < lines.length; i++) {

  const parts = lines[i].split(",");

  const text = parts[0].trim().toLowerCase();
  const label = parts[1].trim().toLowerCase();

  trainingData.push([text, label]);
}

// ==========================================
// TRAINING PHASE
// ==========================================

let phishingWords = {};
let safeWords = {};

trainingData.forEach(data => {

  const text = data[0];
  const label = data[1];

  const words = text.split(" ");

  words.forEach(word => {

    // Remove symbols
    word = word.replace(/[^a-zA-Z0-9]/g, "");

    if (word.length === 0) return;

    if (label === "phishing") {

      phishingWords[word] =
        (phishingWords[word] || 0) + 1;

    } else {

      safeWords[word] =
        (safeWords[word] || 0) + 1;
    }

  });

});

console.log("\n✅ Model Trained Successfully");

// ==========================================
// EMAIL CLASSIFICATION
// ==========================================

function classifyEmail(email) {

  const words =
    email.toLowerCase().split(" ");

  let phishingScore = 0;
  let safeScore = 0;

  words.forEach(word => {

    word = word.replace(/[^a-zA-Z0-9]/g, "");

    phishingScore +=
      phishingWords[word] || 0;

    safeScore +=
      safeWords[word] || 0;

  });

  // URL Detection
  if (
    email.includes("http://") ||
    email.includes("https://")
  ) {
    phishingScore += 5;
  }

  // Suspicious Keywords
  const suspicious = [
    "verify",
    "bank",
    "password",
    "urgent",
    "click",
    "reward",
    "free",
    "winner"
  ];

  suspicious.forEach(word => {

    if (
      email.toLowerCase().includes(word)
    ) {
      phishingScore += 2;
    }

  });

  // Confidence Score
  const total =
    phishingScore + safeScore;

  let confidence = 50;

  if (total > 0) {

    confidence =
      Math.max(
        phishingScore,
        safeScore
      ) / total * 100;
  }

  // Final Prediction
  let prediction =
    phishingScore > safeScore
      ? "phishing"
      : "safe";

  return {
    prediction,
    confidence: confidence.toFixed(2)
  };

}

// ==========================================
// TEST DATA
// ==========================================

const testEmails = [

  ["Click here to win free gift", "phishing"],
  ["Bank verification needed urgently", "phishing"],
  ["Meeting starts at 10 AM", "safe"],
  ["Project presentation tomorrow", "safe"]

];

// ==========================================
// MODEL EVALUATION
// ==========================================

let correct = 0;

let TP = 0;
let TN = 0;
let FP = 0;
let FN = 0;

console.log("\n========== TEST RESULTS ==========");

testEmails.forEach(email => {

  const text = email[0];
  const actual = email[1];

  const result =
    classifyEmail(text);

  const prediction =
    result.prediction;

  console.log("\nEmail:", text);

  console.log(
    "Prediction:",
    prediction.toUpperCase()
  );

  console.log(
    "Confidence:",
    result.confidence + "%"
  );

  console.log(
    "Actual:",
    actual.toUpperCase()
  );

  if (prediction === actual) {
    correct++;
  }

  // Confusion Matrix
  if (
    prediction === "phishing" &&
    actual === "phishing"
  ) {
    TP++;
  }

  else if (
    prediction === "safe" &&
    actual === "safe"
  ) {
    TN++;
  }

  else if (
    prediction === "phishing" &&
    actual === "safe"
  ) {
    FP++;
  }

  else if (
    prediction === "safe" &&
    actual === "phishing"
  ) {
    FN++;
  }

});

// ==========================================
// ACCURACY
// ==========================================

const accuracy =
  (correct / testEmails.length) * 100;

console.log(
  "\n========== MODEL PERFORMANCE =========="
);

console.log(
  "Accuracy:",
  accuracy.toFixed(2) + "%"
);

// ==========================================
// CONFUSION MATRIX
// ==========================================

console.log("\nConfusion Matrix");

console.log("TP:", TP);
console.log("TN:", TN);
console.log("FP:", FP);
console.log("FN:", FN);

// ==========================================
// LIVE USER TESTING
// ==========================================

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function askEmail() {

  rl.question(
    "\nEnter Email Text (type exit): ",
    function(input) {

      if (
        input.toLowerCase() === "exit"
      ) {
        rl.close();
        return;
      }

      const result =
        classifyEmail(input);

      console.log(
        "\nPrediction:",
        result.prediction.toUpperCase()
      );

      console.log(
        "Confidence:",
        result.confidence + "%"
      );

      askEmail();

    }
  );

}

askEmail();