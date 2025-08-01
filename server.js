const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");

const app = express();
app.use(cors());
app.use(express.json());

// MongoDB connection
mongoose.connect("mongodb+srv://kasivishwanath01:kNjW9gCFDaYeCxR5@cluster0.35vfgyt.mongodb.net/", {
    useNewUrlParser: true,
    useUnifiedTopology: true,
})
.then(() => console.log("✅ Connected to MongoDB"))
.catch(err => console.error("❌ MongoDB connection error:", err));

// User Schema and Model
const userSchema = new mongoose.Schema({
    name: String,
    email: { type: String, unique: true },
    password: String,
});

const User = mongoose.model("User", userSchema);

// Feedback Schema and Model
const feedbackSchema = new mongoose.Schema({
    user: String,
    roomNo: String,
    rating: Number,
    comments: String,
});

const Feedback = mongoose.model("Feedback", feedbackSchema);

/* ----------- USER Routes ----------- */

// Register
app.post("/register", async (req, res) => {
    const { name, email, password } = req.body;
    if (!name || !email || !password)
        return res.status(400).send("❌ Missing required fields");

    const userExists = await User.findOne({ email });
    if (userExists)
        return res.status(409).send("❌ Email already registered");

    try {
        await User.create({ name, email, password });
        res.status(201).send("✅ User registered successfully");
    } catch (err) {
        res.status(500).send("❌ Error registering user");
    }
});

// Login
app.post("/login", async (req, res) => {
    const { email, password } = req.body;
    const user = await User.findOne({ email, password });
    if (!user)
        return res.status(401).send("❌ Invalid email or password");
    res.status(200).json(user);
});

// Get all users
app.get("/register", async (req, res) => {
    const users = await User.find();
    res.status(200).json(users);
});
app.get("/login", async (req, res) => {
    const users = await User.find();
    res.status(200).json(users);
});

/* ----------- FEEDBACK Routes ----------- */

// Submit Feedback
app.post("/submit-feedback", async (req, res) => {
    const { user, roomNo, rating, comments } = req.body;
    if (!user || !roomNo || rating === undefined || !comments)
        return res.status(400).send("❌ Missing feedback fields");

    try {
        await Feedback.create({ user, roomNo, rating, comments });
        res.status(201).send("✅ Feedback submitted");
    } catch (err) {
        res.status(500).send("❌ Error submitting feedback");
    }
});

// Get all Feedback
app.get("/submit-feedback", async (req, res) => {
    const feedbacks = await Feedback.find();
    res.status(200).json(feedbacks);
});

/* ----------- Sentiment Analysis (Mock) ----------- */

app.get("/analyze-feedback", async (req, res) => {
    const feedbacks = await Feedback.find();
    const analysis = feedbacks.map(f => ({
        comment: f.comments,
        score: Math.floor(Math.random() * 11) - 5 // -5 to +5
    }));
    res.status(200).json({ analysis });
});

/* ----------- Start Server ----------- */

const PORT = 5000;
app.listen(PORT, () => {
    console.log(`🚀 Server running at http://localhost:${PORT}`);
});
// Export app for testing