const GOOGLE_APPS_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbyES1_k08eR7bJkcXEDBG1IJQMa4op3TmH9ebg-Uu4_A4aSlK1wFyfuEhI4zQO3TbCi8w/exec";

const form = document.getElementById("consultationForm");
const submitButton = document.getElementById("submitButton");
const successMessage = document.getElementById("successMessage");
const errorMessage = document.getElementById("errorMessage");

function showMessage(type, message = "") {
  successMessage.classList.remove("show");
  errorMessage.classList.remove("show");

  if (type === "success") {
    successMessage.classList.add("show");
  }

  if (type === "error") {
    errorMessage.textContent = message;
    errorMessage.classList.add("show");
  }
}

function setLoading(isLoading) {
  submitButton.disabled = isLoading;
  submitButton.classList.toggle("is-loading", isLoading);
}

function getCheckedValues(name) {
  return Array.from(form.querySelectorAll(`input[name="${name}"]:checked`)).map((item) => item.value);
}

function validateForm() {
  const requiredFields = Array.from(form.querySelectorAll("[required]"));
  let isValid = true;

  form.querySelectorAll(".invalid").forEach((field) => field.classList.remove("invalid"));

  requiredFields.forEach((field) => {
    if (!field.value.trim()) {
      field.classList.add("invalid");
      isValid = false;
    }
  });

  const medicalHistory = getCheckedValues("medicalHistory");
  if (medicalHistory.length === 0) {
    isValid = false;
    form.querySelector(".checkbox-group").scrollIntoView({ behavior: "smooth", block: "center" });
    showMessage("error", "Please select at least one medical history option.");
    return false;
  }

  const mobileNumber = form.mobileNumber.value.replace(/\D/g, "");
  if (mobileNumber.length < 10) {
    form.mobileNumber.classList.add("invalid");
    isValid = false;
  }

  if (!isValid) {
    showMessage("error", "Please complete all required fields correctly.");
    const firstInvalid = form.querySelector(".invalid");
    if (firstInvalid) {
      firstInvalid.scrollIntoView({ behavior: "smooth", block: "center" });
      firstInvalid.focus({ preventScroll: true });
    }
  }

  return isValid;
}

function buildPayload() {
  const formData = new FormData(form);
  const payload = new URLSearchParams();

  for (const [key, value] of formData.entries()) {
    if (key !== "medicalHistory") {
      payload.append(key, value);
    }
  }

  payload.append("medicalHistory", getCheckedValues("medicalHistory").join(", "));
  return payload;
}

form.addEventListener("change", (event) => {
  if (event.target.name === "medicalHistory" && event.target.value === "None" && event.target.checked) {
    form.querySelectorAll('input[name="medicalHistory"]').forEach((checkbox) => {
      if (checkbox.value !== "None") checkbox.checked = false;
    });
  }

  if (event.target.name === "medicalHistory" && event.target.value !== "None" && event.target.checked) {
    const noneCheckbox = form.querySelector('input[name="medicalHistory"][value="None"]');
    if (noneCheckbox) noneCheckbox.checked = false;
  }
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  showMessage("");

  if (GOOGLE_APPS_SCRIPT_URL.includes("PASTE_YOUR")) {
    showMessage("error", "Please add your Google Apps Script Web App URL in script.js before submitting.");
    return;
  }

  if (!validateForm()) return;

  setLoading(true);

  try {
    const response = await fetch(GOOGLE_APPS_SCRIPT_URL, {
      method: "POST",
      body: buildPayload(),
    });

    const result = await response.json();

    if (!result.success) {
      throw new Error(result.message || "Submission failed.");
    }

    form.reset();
    showMessage("success");
    window.scrollTo({ top: 0, behavior: "smooth" });
  } catch (error) {
    showMessage("error", `Unable to submit right now. ${error.message}`);
  } finally {
    setLoading(false);
  }
});
