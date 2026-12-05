var reviewMovies = getMovies();
var reviewSelect = document.getElementById("reviewFilm");
reviewSelect.innerHTML = '<option value="">Select a film</option>' +
    reviewMovies.map(function (movie) {
        return `<option value="${escapeHtml(movie.title)}">${escapeHtml(movie.title)}</option>`;
    }).join("");

function showAllReviews() {
    var reviews = JSON.parse(localStorage.getItem("sineKulturaReviews") || "[]");
    var target = document.getElementById("allReviews");
    if (!reviews.length) {
        target.innerHTML = '<p class="muted">No reviews yet.</p>';
        return;
    }
    target.innerHTML = reviews.map(function (review, index) {
        return { review: review, index: index };
    }).reverse().map(function (item) {
        var review = item.review;
        return `<article class="review-card">
            <h3>${escapeHtml(review.film)}</h3>
            <div class="stars">${"★".repeat(Number(review.rating))}${"☆".repeat(5 - Number(review.rating))}</div>
            <small>By ${escapeHtml(review.name)}</small>
            <p>${escapeHtml(review.text)}</p>
            <button type="button" class="review-delete-button" data-review-index="${item.index}">Delete Review</button>
        </article>`;
    }).join("");
}

document.getElementById("allReviews").addEventListener("click", function (event) {
    var button = event.target.closest(".review-delete-button");
    if (!button) return;
    if (!confirm("Are you sure you want to delete this review? This action cannot be undone.")) return;
    var reviews = JSON.parse(localStorage.getItem("sineKulturaReviews") || "[]");
    var index = Number(button.getAttribute("data-review-index"));
    if (!Number.isInteger(index) || index < 0 || index >= reviews.length) return;
    reviews.splice(index, 1);
    localStorage.setItem("sineKulturaReviews", JSON.stringify(reviews));
    showAllReviews();
});

document.getElementById("reviewForm").addEventListener("submit", function (event) {
    event.preventDefault();
    var reviews = JSON.parse(localStorage.getItem("sineKulturaReviews") || "[]");
    reviews.push({
        film: reviewSelect.value,
        name: document.getElementById("reviewName").value.trim(),
        rating: document.getElementById("reviewRating").value,
        text: document.getElementById("reviewText").value.trim()
    });
    localStorage.setItem("sineKulturaReviews", JSON.stringify(reviews));
    this.reset();
    showAllReviews();
    alert("Your review has been submitted!");
});
showAllReviews();
