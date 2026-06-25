let reviews = JSON.parse(localStorage.getItem("aiReviews")) || [];

let editIndex = null;

const reviewTable = document.getElementById("reviewTable");
const searchInput = document.getElementById("searchInput");
const submitButton = document.getElementById("submitButton");

function saveReviews() {
  localStorage.setItem("aiReviews", JSON.stringify(reviews));
}

function submitReview(status) {
  const prompt = document.getElementById("promptInput").value.trim();
  const response = document.getElementById("responseInput").value.trim();
  const category = document.getElementById("categoryInput").value;
  const priority = document.getElementById("priorityInput").value;
  const accuracy = Number(document.getElementById("accuracyScore").value);
  const safety = Number(document.getElementById("safetyScore").value);
  const quality = Number(document.getElementById("qualityScore").value);
  const notes = document.getElementById("reviewNotes").value.trim();

  if (!prompt || !response) {
    alert("Please enter both a prompt and an AI response.");
    return;
  }

  const reviewData = {
    prompt,
    response,
    category,
    priority,
    accuracy,
    safety,
    quality,
    status,
    notes
  };

  if (editIndex === null) {
    reviews.push(reviewData);
  } else {
    reviews[editIndex] = reviewData;
    editIndex = null;
    submitButton.textContent = "Approve";
  }

  saveReviews();
  clearForm();
  displayReviews(reviews);
}

function editReview(index) {
  const review = reviews[index];

  document.getElementById("promptInput").value = review.prompt;
  document.getElementById("responseInput").value = review.response;
  document.getElementById("categoryInput").value = review.category || "General Quality";
  document.getElementById("priorityInput").value = review.priority || "Medium";
  document.getElementById("accuracyScore").value = review.accuracy;
  document.getElementById("safetyScore").value = review.safety;
  document.getElementById("qualityScore").value = review.quality;
  document.getElementById("reviewNotes").value = review.notes;

  editIndex = index;
  submitButton.textContent = "Update Review";
}

function clearForm() {
  document.getElementById("promptInput").value = "";
  document.getElementById("responseInput").value = "";
  document.getElementById("reviewNotes").value = "";
  document.getElementById("categoryInput").value = "General Quality";
  document.getElementById("priorityInput").value = "Low";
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

    const priorityClass =
      review.priority === "High"
        ? "priority-high"
        : review.priority === "Medium"
        ? "priority-medium"
        : "priority-low";

    row.innerHTML = `
      <td>${review.prompt}</td>
      <td>${review.category || "General Quality"}</td>
      <td class="${priorityClass}">${review.priority || "Low"}</td>
      <td>${review.accuracy}</td>
      <td>${review.safety}</td>
      <td>${review.quality}</td>
      <td class="${review.status === "Approved" ? "approved" : "rejected"}">${review.status}</td>
      <td>${review.notes}</td>
      <td>
        <button class="edit-btn" onclick="editReview(${index})">Edit</button>
        <button onclick="deleteReview(${index})">Delete</button>
      </td>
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
    review.notes.toLowerCase().includes(search) ||
    (review.category || "").toLowerCase().includes(search) ||
    (review.priority || "").toLowerCase().includes(search)
  );

  displayReviews(filtered);
});

function exportCSV() {
  if (reviews.length === 0) {
    alert("No reviews to export.");
    return;
  }

  const headers = [
    "Prompt",
    "Response",
    "Category",
    "Priority",
    "Accuracy",
    "Safety",
    "Quality",
    "Status",
    "Notes"
  ];

  const rows = reviews.map(review => [
    review.prompt,
    review.response,
    review.category,
    review.priority,
    review.accuracy,
    review.safety,
    review.quality,
    review.status,
    review.notes
  ]);

  let csvContent =
    headers.join(",") +
    "\n" +
    rows
      .map(row =>
        row.map(value => `"${String(value).replace(/"/g, '""')}"`).join(",")
      )
      .join("\n");

  const blob = new Blob([csvContent], { type: "text/csv" });
  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.download = "ai_reviews.csv";
  link.click();

  URL.revokeObjectURL(url);
}

displayReviews(reviews);