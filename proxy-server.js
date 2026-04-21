// proxy-server.js
// Deploy this on Glitch.com, Railway, or Render (all free tiers available)
// Then paste your deployed URL into the Roblox server script as PROXY_URL
 
const express = require("express");
const app = express();
app.use(express.json());
 
// ⚠️ Set this as an environment variable — never hardcode your key!
// On Glitch: .env file -> ANTHROPIC_API_KEY=sk-ant-...
// On Railway/Render: set it in the dashboard
const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY;
 
app.post("/spawn", async (req, res) => {
  const { prompt } = req.body;
 
  if (!prompt || typeof prompt !== "string") {
    return res.status(400).json({ error: "Missing prompt" });
  }
 
  try {
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": ANTHROPIC_API_KEY,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-haiku-4-5-20251001", // Fast + cheap for game use
        max_tokens: 200,
        messages: [{ role: "user", content: prompt }],
      }),
    });
 
    const data = await response.json();
 
    if (!data.content || !data.content[0]) {
      return res.status(500).json({ error: "Empty AI response" });
    }
 
    // Extract the text and parse JSON
    const text = data.content[0].text.trim();
 
    // Try to extract JSON from the response
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      return res.status(500).json({ error: "AI didn't return valid JSON" });
    }
 
    const parsed = JSON.parse(jsonMatch[0]);
 
    // Send the parsed object back to Roblox as JSON string
    res.send(JSON.stringify(parsed));
  } catch (err) {
    console.error("Error:", err);
    res.status(500).json({ error: "Server error: " + err.message });
  }
});
 
app.get("/", (req, res) => res.send("AI Spawner Proxy is running ✓"));
 
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Proxy running on port ${PORT}`));
