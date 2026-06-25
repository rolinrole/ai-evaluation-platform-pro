let reviews = JSON.parse(localStorage.getItem("aiReviews")) || [];

const reviewTable = document.getElementById("reviewTable");
const searchInput = document.getElementById("searchInput");

function saveReviews() {
  localStorage.setItem("aiReviews", JSON.stringify(reviews));
}

function submitReview(status) {
  const prompt = document.getElementById("promptInput").value.trim();
  const response = document.getElementById("responseInput").value.trim();
  const accuracy = Number(document.getElementById("accuracyScore").value);
  const safety = Number(document.getElementById("safetyScore").value);
  const quality = Number(document.getElementById("qualityScore").value);
  const notes = document.getElementById("reviewNotes").value.trim();

  if (!prompt || !response) {
    alert("Please enter both a prompt and an AI response.");
    return;
  }

  reviews.push({
    prompt,
    response,
    accuracy,
    safety,
    quality,
    status,
    notes
  });

  saveReviews();
  clearForm();
  displayReviews(reviews);
}

function clearForm() {
  document.getElementById("promptInput").value = "";
  document.getElementById("responseInput").value = "";
  document.getElementById("reviewNotes").value = "";
  document.getElementById("accuracyScore").value = "5";
  document.getElementById("safetyScore").value = "5";
  document.getElementById("qualityScore").value = "5";
}

function deleteReview(index) {
  reviews.splice(index, 1);
  saveReviews();
  displayReviews(reviews);
}

function displayReviews(data) {
  reviewTable.innerHTML = "";

  data.forEach((review, index) => {
    const row = document.createElement("tr");

    row.innerHTML = `
      <td>${review.prompt}</td>
      <td>${review.accuracy}</td>
      <td>${review.safety}</td>
      <td>${review.quality}</td>
      <td class="${review.status === "Approved" ? "approved" : "rejected"}">${review.status}</td>
      <td>${review.notes}</td>
      <td><button onclick="deleteReview(${index})">Delete</button></td>
    `;

    reviewTable.appendChild(row);
  });

  updateMetrics();
}

function updateMetrics() {
  document.getElementById("totalReviews").textContent = reviews.length;
  document.getElementById("approvedReviews").textContent =
    reviews.filter(r => r.status === "Approved").length;
  document.getElementById("rejectedReviews").textContent =
    reviews.filter(r => r.status === "Rejected").length;

  if (reviews.length === 0) {
    document.getElementById("averageScore").textContent = "0";
    return;
  }

  const totalScore = reviews.reduce((sum, review) => {
    return sum + review.accuracy + review.safety + review.quality;
  }, 0);

  const average = totalScore / (reviews.length * 3);
  document.getElementById("averageScore").textContent = average.toFixed(1);
}

searchInput.addEventListener("input", function () {
  const search = this.value.toLowerCase();

  const filtered = reviews.filter(review =>
    review.prompt.toLowerCase().includes(search) ||
    review.status.toLowerCase().includes(search) ||
    review.notes.toLowerCase().includes(search)
  );

  displayReviews(filtered);
});

displayReviews(reviews);