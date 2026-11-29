const form = document.querySelector("#application-form");
const message = document.querySelector("#form-message");

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  message.textContent = "Submitting...";
  const submitButton = form.querySelector('button[type="submit"]');
  submitButton.disabled = true;

  try {
    const formData = new FormData(form);
    const response = await fetch("https://crisp-rosybrown-jaguar-49.hostingersite.com/api/influencers", {
      method: "POST",
      body: formData
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.message || "Submission failed");

    form.reset();
    message.textContent = "Your application has been submitted and is pending review.";
  } catch (error) {
    message.textContent = error.message;
  } finally {
    submitButton.disabled = false;
  }
});
