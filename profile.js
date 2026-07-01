/*
Submitted by:
דניאל עיסא
גורג שבאט

Date:
09.05.2026

GitHub:
https://github.com/georgeshbat/ex1B-profile-json

Description:
This file is the Node.js server file.
It creates JSON responses for the profile website.
The server reads data from the SQLite database in the private folder
and sends the profile data to the client as JSON.
This file does not create HTML and does not use EJS.

Imported modules:
express, path, fs, sqlite3

AI usage:
AI was used to help organize the code and add explanatory comments.
*/

"use strict";

const express = require("express");
const path = require("path");
const fs = require("fs");
const sqlite3 = require("sqlite3").verbose();

const app = express();
const PORT = 3000;

// Serve static files from the public folder.
app.use(express.static(path.join(__dirname, "public")));

// Connect to the SQLite database in the private folder.
const db = new sqlite3.Database(
  path.join(__dirname, "private", "profiles.db"),
  (err) => {
    if (err) {
      console.error("Database connection error:", err.message);
    } else {
      console.log("Connected to profiles database.");
    }
  }
);

// Read the names of all profile folders from the public folder.
function getProfileIds() {
  const publicPath = path.join(__dirname, "public");

  return fs.readdirSync(publicPath, { withFileTypes: true })
    .filter((item) => item.isDirectory())
    .map((item) => item.name);
}

// Create data for links to the other profiles.
function getOtherProfiles(currentId) {
  const allProfiles = getProfileIds();

  return allProfiles
    .filter((profileId) => profileId !== currentId)
    .map((profileId) => ({
      id: profileId,
      profileImage: `/${profileId}/profile.png`,
      link: `/profile.html?id=${profileId}`
    }));
}

// Send the selected profile data as JSON.
app.get("/profile-data", (req, res) => {
  const id = req.query.id;

  const animalQuery = "SELECT * FROM animals WHERE animal_name = ?";
  const traitsQuery = "SELECT * FROM animal_traits WHERE animal_name = ?";
  const reviewsQuery =
    "SELECT * FROM reviews WHERE animal_name = ? ORDER BY review_number";

  // Read the main profile data.
  db.get(animalQuery, [id], (animalErr, animal) => {
    if (animalErr) {
      console.error(animalErr.message);
      return res.status(500).json({ error: "Database error" });
    }

    // Read the profile traits.
    db.all(traitsQuery, [id], (traitsErr, traits) => {
      if (traitsErr) {
        console.error(traitsErr.message);
        return res.status(500).json({ error: "Database error" });
      }

      // Read the profile reviews.
      db.all(reviewsQuery, [id], (reviewsErr, reviews) => {
        if (reviewsErr) {
          console.error(reviewsErr.message);
          return res.status(500).json({ error: "Database error" });
        }

        return res.json({
          animal: animal,
          traits: traits,
          reviews: reviews,
          otherProfiles: getOtherProfiles(id),
          images: {
            banner: `/${id}/banner.png`,
            profile: `/${id}/profile.png`,
            imageOne: `/${id}/image1.png`,
            imageTwo: `/${id}/image2.png`
          }
        });
      });
    });
  });
});

// Redirect the main address to a default profile.
app.get("/", (req, res) => {
  res.redirect("/profile.html?id=mickey");
});

// Start the server.
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}/profile.html?id=mickey`);
});