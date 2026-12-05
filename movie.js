var params = new URLSearchParams(window.location.search);
var filmTitle = params.get("id");
var movieList = getMovies();
var currentMovie = movieList.find(function (movie) { return movie.title === filmTitle; });

var details = document.getElementById("movieDetails");
if (!currentMovie) {
    details.innerHTML = "<h1>Film not found</h1><p>Please return to the film collection.</p>";
} else {
    var posterName = currentMovie.title.toLowerCase()
        .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") + ".jpg";
    var posterSource = currentMovie.poster || ("images/" + posterName);
    details.innerHTML = `<div class="details-poster">
        <img src="${escapeHtml(posterSource)}" alt="${escapeHtml(currentMovie.title)}"
        onerror="this.style.display='none'; this.parentElement.innerHTML='<div class=&quot;poster-placeholder&quot;>Film Poster</div>'">
        </div>
        <div class="details-copy">
            <h1>${escapeHtml(currentMovie.title)}</h1>
            <p>Release Year: ${escapeHtml(currentMovie.year)}</p>
            <p>Director: ${escapeHtml(currentMovie.director)}</p>
            <p>Genre: ${escapeHtml(currentMovie.genre)}</p>
        </div>`;
    document.getElementById("movieSynopsis").textContent =
        currentMovie.synopsis || "Synopsis will be added soon.";
}

function renderFilmReviews() {
    var allReviews = JSON.parse(localStorage.getItem("sineKulturaReviews") || "[]");
    var reviews = allReviews.map(function (review, index) {
        return { review: review, index: index };
    }).filter(function (item) { return item.review.film === filmTitle; });
    var summary = document.getElementById("movieRatingSummary");
    var target = document.getElementById("movieReviews");
    if (!reviews.length) {
        summary.textContent = "☆☆☆☆☆  No ratings yet";
        target.innerHTML = '<p class="muted">No reviews yet. Be the first to review this film.</p>';
        return;
    }
    var total = reviews.reduce(function (sum, item) { return sum + Number(item.review.rating); }, 0);
    var average = total / reviews.length;
    summary.textContent = "★".repeat(Math.round(average)) + "☆".repeat(5 - Math.round(average)) +
        "  " + average.toFixed(1) + " / 5 (" + reviews.length + " reviews)";
    target.innerHTML = reviews.slice().reverse().map(function (item) {
        var review = item.review;
        return `<article class="review-card">
            <div class="stars">${"★".repeat(Number(review.rating))}${"☆".repeat(5 - Number(review.rating))}</div>
            <small>By ${escapeHtml(review.name)}</small>
            <p>${escapeHtml(review.text)}</p>
            <button type="button" class="review-delete-button" data-review-index="${item.index}">Delete Review</button>
        </article>`;
    }).join("");
}

document.getElementById("movieReviews").addEventListener("click", function (event) {
    var button = event.target.closest(".review-delete-button");
    if (!button) return;
    if (!confirm("Are you sure you want to delete this review? This action cannot be undone.")) return;
    var reviews = JSON.parse(localStorage.getItem("sineKulturaReviews") || "[]");
    var index = Number(button.getAttribute("data-review-index"));
    if (!Number.isInteger(index) || index < 0 || index >= reviews.length) return;
    reviews.splice(index, 1);
    localStorage.setItem("sineKulturaReviews", JSON.stringify(reviews));
    renderFilmReviews();
});

if (currentMovie) {
    document.getElementById("detailReviewForm").addEventListener("submit", function (event) {
        event.preventDefault();
        var reviews = JSON.parse(localStorage.getItem("sineKulturaReviews") || "[]");
        reviews.push({
            film: currentMovie.title,
            name: document.getElementById("detailReviewer").value.trim(),
            rating: document.getElementById("detailRating").value,
            text: document.getElementById("detailReviewText").value.trim()
        });
        localStorage.setItem("sineKulturaReviews", JSON.stringify(reviews));
        this.reset();
        renderFilmReviews();
        alert("Your review has been submitted!");
    });
}
renderFilmReviews();
