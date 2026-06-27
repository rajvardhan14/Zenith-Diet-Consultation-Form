const SHEET_NAME = "Diet Consultations";

const HEADERS = [
  "Timestamp",
  "Client ID",
  "Full Name",
  "Mobile Number",
  "Age",
  "Gender",
  "Height",
  "Current Weight",
  "Target Weight",
  "Goal",
  "Time Period to Achieve Goal",
  "Occupation",
  "Daily Activity Level",
  "Workout Currently Doing",
  "Workout Days per Week",
  "Sleep Hours",
  "Wake-up Time",
  "Bed Time",
  "Water Intake per Day",
  "Stress Level",
  "Diet Type",
  "Breakfast Time",
  "Breakfast Details",
  "Lunch Time",
  "Lunch Details",
  "Evening Snacks Time",
  "Evening Snacks Details",
  "Dinner Time",
  "Dinner Details",
  "Tea/Coffee Intake",
  "Sugar Intake",
  "Outside Food Frequency",
  "Food Allergies",
  "Foods Disliked",
  "Foods Preferred",
  "Medical History",
  "Current Medicines",
  "Past Surgery or Injury",
  "Doctor Restrictions",
  "Any Other Medical Note",
  "Plan Type",
  "Preferred Cuisine",
  "Budget",
  "Meal Frequency",
  "Supplements Used",
  "Special Instructions",
  "AI Prompt",
  "ChatGPT Link",
  "Gemini Link",
  "WhatsApp Message",
  "WhatsApp Link",
  "Diet Plan"
];

function doPost(e) {
  try {
    const data = e.parameter || {};
    const sheet = getOrCreateSheet_();
    ensureHeaders_(sheet);

    const timestamp = new Date();
    const clientId = generateClientId_(sheet);
    const aiPrompt = buildAiPrompt_(data, clientId);
    const chatGptLink = buildHyperlinkFormula_("https://chatgpt.com/", "Open ChatGPT");
    const geminiLink = buildHyperlinkFormula_("https://gemini.google.com/app", "Open Gemini");
    const whatsappMessage = buildWhatsAppMessage_(data, clientId);
    const whatsappLink = buildWhatsAppLink_(data.mobileNumber, whatsappMessage);

    const row = [
      timestamp,
      clientId,
      clean_(data.fullName),
      clean_(data.mobileNumber),
      clean_(data.age),
      clean_(data.gender),
      clean_(data.height),
      clean_(data.currentWeight),
      clean_(data.targetWeight),
      clean_(data.goal),
      clean_(data.goalTimeline),
      clean_(data.occupation),
      clean_(data.activityLevel),
      clean_(data.currentWorkout),
      clean_(data.workoutDays),
      clean_(data.sleepHours),
      clean_(data.wakeUpTime),
      clean_(data.bedTime),
      clean_(data.waterIntake),
      clean_(data.stressLevel),
      clean_(data.dietType),
      clean_(data.breakfastTime),
      clean_(data.breakfastDetails),
      clean_(data.lunchTime),
      clean_(data.lunchDetails),
      clean_(data.eveningSnacksTime),
      clean_(data.eveningSnacksDetails),
      clean_(data.dinnerTime),
      clean_(data.dinnerDetails),
      clean_(data.teaCoffeeIntake),
      clean_(data.sugarIntake),
      clean_(data.outsideFoodFrequency),
      clean_(data.foodAllergies),
      clean_(data.foodsDisliked),
      clean_(data.foodsPreferred),
      clean_(data.medicalHistory),
      clean_(data.currentMedicines),
      clean_(data.pastSurgeryInjury),
      clean_(data.doctorRestrictions),
      clean_(data.otherMedicalNote),
      clean_(data.planType),
      clean_(data.preferredCuisine),
      clean_(data.budget),
      clean_(data.mealFrequency),
      clean_(data.supplementsUsed),
      clean_(data.specialInstructions),
      aiPrompt,
      chatGptLink,
      geminiLink,
      whatsappMessage,
      whatsappLink,
      ""
    ];

    sheet.appendRow(row);

    return jsonResponse_({
      success: true,
      message: "Consultation saved successfully.",
      clientId: clientId
    });
  } catch (error) {
    return jsonResponse_({
      success: false,
      message: error.message
    });
  }
}

function doGet() {
  return jsonResponse_({
    success: true,
    message: "Zenith Fitness Diet Consultation endpoint is active."
  });
}

function setupSheet() {
  const sheet = getOrCreateSheet_();
  ensureHeaders_(sheet);
}

function getOrCreateSheet_() {
  const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = spreadsheet.getSheetByName(SHEET_NAME);

  if (!sheet) {
    sheet = spreadsheet.insertSheet(SHEET_NAME);
  }

  return sheet;
}

function ensureHeaders_(sheet) {
  removeOldEmailColumn_(sheet);
  resizeSheetColumns_(sheet);

  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
  } else {
    sheet.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]);
  }

  formatSheet_(sheet);
}

function removeOldEmailColumn_(sheet) {
  if (sheet.getLastRow() === 0 || sheet.getLastColumn() === 0) return;

  const currentHeaders = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
  const emailIndex = currentHeaders.indexOf("Email");

  if (emailIndex !== -1) {
    sheet.deleteColumn(emailIndex + 1);
  }
}

function resizeSheetColumns_(sheet) {
  const currentColumns = sheet.getMaxColumns();

  if (currentColumns < HEADERS.length) {
    sheet.insertColumnsAfter(currentColumns, HEADERS.length - currentColumns);
  }
}

function formatSheet_(sheet) {
  const lastRow = Math.max(sheet.getLastRow(), 1);
  const lastColumn = HEADERS.length;

  sheet.setFrozenRows(1);
  sheet.getRange(1, 1, 1, lastColumn)
    .setBackground("#e6c454")
    .setFontColor("#111111")
    .setFontWeight("bold")
    .setHorizontalAlignment("center")
    .setVerticalAlignment("middle")
    .setWrap(true);

  sheet.setRowHeight(1, 44);

  if (lastRow > 1) {
    sheet.getRange(2, 1, lastRow - 1, lastColumn)
      .setVerticalAlignment("top")
      .setWrap(true);
  }

  sheet.autoResizeColumns(1, lastColumn);
}

function generateClientId_(sheet) {
  const nextNumber = Math.max(sheet.getLastRow(), 1);
  const datePart = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), "yyyyMMdd");
  return `ZF-${datePart}-${String(nextNumber).padStart(4, "0")}`;
}

function buildAiPrompt_(data, clientId) {
  return [
    "You are a professional diet consultant for Zenith Fitness. Create a safe, practical Indian diet plan based on the following client details.",
    "",
    `Client ID: ${clientId}`,
    `Name: ${clean_(data.fullName)}`,
    `Age: ${clean_(data.age)}`,
    `Gender: ${clean_(data.gender)}`,
    `Height: ${clean_(data.height)}`,
    `Current Weight: ${clean_(data.currentWeight)}`,
    `Target Weight: ${clean_(data.targetWeight)}`,
    `Goal: ${clean_(data.goal)}`,
    `Goal Timeline: ${clean_(data.goalTimeline)}`,
    `Occupation: ${clean_(data.occupation)}`,
    "",
    "Lifestyle:",
    `Activity Level: ${clean_(data.activityLevel)}`,
    `Current Workout: ${clean_(data.currentWorkout)}`,
    `Workout Days per Week: ${clean_(data.workoutDays)}`,
    `Sleep Hours: ${clean_(data.sleepHours)}`,
    `Wake-up Time: ${clean_(data.wakeUpTime)}`,
    `Bed Time: ${clean_(data.bedTime)}`,
    `Water Intake: ${clean_(data.waterIntake)}`,
    `Stress Level: ${clean_(data.stressLevel)}`,
    "",
    "Eating Habits:",
    `Diet Type: ${clean_(data.dietType)}`,
    `Breakfast: ${clean_(data.breakfastTime)} - ${clean_(data.breakfastDetails)}`,
    `Lunch: ${clean_(data.lunchTime)} - ${clean_(data.lunchDetails)}`,
    `Evening Snacks: ${clean_(data.eveningSnacksTime)} - ${clean_(data.eveningSnacksDetails)}`,
    `Dinner: ${clean_(data.dinnerTime)} - ${clean_(data.dinnerDetails)}`,
    `Tea/Coffee Intake: ${clean_(data.teaCoffeeIntake)}`,
    `Sugar Intake: ${clean_(data.sugarIntake)}`,
    `Outside Food Frequency: ${clean_(data.outsideFoodFrequency)}`,
    `Food Allergies: ${clean_(data.foodAllergies)}`,
    `Foods Disliked: ${clean_(data.foodsDisliked)}`,
    `Foods Preferred: ${clean_(data.foodsPreferred)}`,
    "",
    "Medical History:",
    `Conditions: ${clean_(data.medicalHistory)}`,
    `Current Medicines: ${clean_(data.currentMedicines)}`,
    `Past Surgery or Injury: ${clean_(data.pastSurgeryInjury)}`,
    `Doctor Restrictions: ${clean_(data.doctorRestrictions)}`,
    `Other Medical Note: ${clean_(data.otherMedicalNote)}`,
    "",
    "Plan Preferences:",
    `Plan Type: ${clean_(data.planType)}`,
    `Preferred Cuisine: ${clean_(data.preferredCuisine)}`,
    `Budget: ${clean_(data.budget)}`,
    `Meal Frequency: ${clean_(data.mealFrequency)}`,
    `Supplements Used: ${clean_(data.supplementsUsed)}`,
    `Special Instructions: ${clean_(data.specialInstructions)}`,
    "",
    "Please generate:",
    "1. BMI",
    "2. Maintenance calories",
    "3. Calorie deficit or surplus",
    "4. Protein, carbs, fats target",
    "5. Full Indian diet plan with meal timing",
    "6. Foods to avoid",
    "7. Weekly progress tracking suggestion",
    "8. Medical precautions",
    "9. Final motivational note",
    "",
    "Important safety instruction: keep the plan practical, culturally suitable, and medically cautious. Mention that the client should follow doctor advice for any medical condition."
  ].join("\n");
}

function buildWhatsAppMessage_(data, clientId) {
  return [
    `Hey ${clean_(data.fullName)},`,
    "",
    "Here is a detailed diet plan curated to your requirement by Zenith Fitness.",
    "",
    "Please track your daily calorie intake, as it will help you achieve your desired result more effectively.",
    "Also take a BMI test every 45 days to track your progress.",
    "",
    "For any doubts, contact the front desk or call at 9272112745.",
    "",
    "Thank You,",
    "Team Zenith"
  ].join("\n");
}

function buildWhatsAppLink_(mobileNumber, message) {
  const digits = String(mobileNumber || "").replace(/\D/g, "");
  const phone = digits.length === 10 ? `91${digits}` : digits;
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}

function buildHyperlinkFormula_(url, label) {
  return `=HYPERLINK("${url}", "${label}")`;
}

function clean_(value) {
  return String(value || "").trim();
}

function jsonResponse_(payload) {
  return ContentService
    .createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}
