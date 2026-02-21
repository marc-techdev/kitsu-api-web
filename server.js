import express from "express";
import axios from "axios";

const app = express();
const PORT = 3000;
const BASE_URL = "https://kitsu.io/api/edge";
const config = {
  headers: {
    Accept: "application/vnd.api+json",
    "Content-Type": "application/vnd.api+json",
  },
  timeout: 5000
};

app.use(express.static("public"));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/", async (req, res) => {
  const searchQuery = req.query.search;
  const offset = req.query.offset || 0; // Get current offset from URL
  const limit = 10; // Kitsu default

  // Build the URL with limit and offset
  let endpoint = `${BASE_URL}/anime?page[limit]=${limit}&page[offset]=${offset}`;

  if (searchQuery) {
    endpoint += `&filter[text]=${searchQuery}`;
  }

  try {
    const response = await axios.get(endpoint, config);
    const animeList = response.data.data;
    const links = response.data.links; 

    res.render("index.ejs", {
      animeList,
      links,
      offset: parseInt(offset),
      limit,
      searchQuery,
    });
  } catch (error) {
    console.error("Error:", error);
    res.status(500).send("Error fetching data");
  }
});

app.get("/anime/:id", async (req, res) => {
  const animeId = req.params.id;

  try {
    const response = await axios.get(`${BASE_URL}/anime/${animeId}`, config);
    
    const anime = response.data.data; 

    res.render("details.ejs", { anime });
  } catch (error) {
    console.error("Error fetching details:", error);
    res.status(404).send("Anime not found");
  }
});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
