/*
Submitted by:
דניאל עיסא
גורג שבאט

Date:
09.05.2026

Description:
This file is the client-side JavaScript file.
It reads the profile id from the URL, fetches JSON data from the server,
and fills the static HTML page dynamically.

AI usage:
AI was used to help organize the code and add explanatory comments.
*/

"use strict";

// Read the profile id from the URL query string.
function getProfileId() {
  const params = new URLSearchParams(window.location.search);
  return params.get("id");
}

// Insert text into an HTML element.
function setText(id, text) {
  document.getElementById(id).textContent = text;
}

// Set the source of an image element.
function setImage(id, src) {
  document.getElementById(id).src = src;
}

// Create one trait row.
function createTraitElement(trait) {
  const article = document.createElement("article");
  article.className = "trait-row";

  const title = document.createElement("h3");
  title.textContent = trait.trait_name;

  const value = document.createElement("p");
  value.textContent = trait.trait_value;

  article.appendChild(title);
  article.appendChild(value);

  return article;
}

// Create one review element.
function createReviewElement(review) {
  const article = document.createElement("article");
  article.className = "quote";

  const text = document.createElement("p");
  text.textContent = review.review_text;

  const line = document.createElement("hr");

  const reviewer = document.createElement("p");
  reviewer.className = "byline";

  const em = document.createElement("em");
  em.textContent = `— ${review.reviewer}`;

  reviewer.appendChild(em);
  article.appendChild(text);
  article.appendChild(line);
  article.appendChild(reviewer);

  return article;
}

// Create a link to another profile.
function createFriendElement(profile) {
  const link = document.createElement("a");
  link.href = profile.link;

  const image = document.createElement("img");
  image.src = profile.profileImage;
  image.alt = `${profile.id} profile`;

  link.appendChild(image);

  return link;
}

// Fill the HTML page with the data received from the server.
function fillProfilePage(data, currentId) {
  document.body.className = currentId;

  document.getElementById("banner").style.backgroundImage =
    `url('${data.images.banner}')`;

  setImage("avatar", data.images.profile);
  setImage("imageOne", data.images.imageOne);
  setImage("imageTwo", data.images.imageTwo);

  setText("profileTitle", data.animal.animal_name);
  setText("mainDescription", data.animal.description);
  setText("footerText", `© ${data.animal.animal_name}`);

  const traitsList = document.getElementById("traitsList");
  traitsList.textContent = "";

  data.traits.forEach((trait) => {
    traitsList.appendChild(createTraitElement(trait));
  });

  const reviewsList = document.getElementById("reviewsList");
  reviewsList.textContent = "";

  data.reviews.forEach((review) => {
    reviewsList.appendChild(createReviewElement(review));
  });

  const friendsRow = document.getElementById("friendsRow");
  friendsRow.textContent = "";

  data.otherProfiles.forEach((profile) => {
    friendsRow.appendChild(createFriendElement(profile));
  });
}

// Fetch the JSON data from the server.
function loadProfile() {
  const id = getProfileId();

  fetch(`/profile-data?id=${id}`)
    .then((response) => response.json())
    .then((data) => {
      fillProfilePage(data, id);
    })
    .catch((error) => {
      console.error("Profile loading error:", error);
    });
}

loadProfile();