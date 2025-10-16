const express = require("express");
const mongoose = require("mongoose");
const bodyParser = require("body-parser");
const session = require("express-session");
const bcrypt = require("bcrypt");

const User = require("./models/user");
const Course = require("./models/Course");

const app = express();

// Middleware
app.set("view engine", "ejs");
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static("public"));
app.use(
  session({
    secret: "mySecretKey",
    resave: false,
    saveUninitialized: true,
  })
);

// Connect MongoDB
mongoose.connect("mongodb://127.0.0.1:27017/courseAppDB")
  .then(() => console.log("✅ MongoDB connected"))
  .catch((err) => console.log(err));

// Routes
app.get("/", (req, res) => {
  res.redirect("/login");
});

app.get("/login", (req, res) => {
  res.render("login", { error: null });
});

app.post("/login", async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });

  if (user && (await bcrypt.compare(password, user.password))) {
    req.session.userId = user._id;
    res.redirect("/courses");
  } else {
    res.render("login", { error: "Invalid email or password" });
  }
});

app.get("/register", (req, res) => {
  res.render("register");
});

app.post("/register", async (req, res) => {
  const { name, email, password } = req.body;
  const hashed = await bcrypt.hash(password, 10);

  const newUser = new User({ name, email, password: hashed });
  await newUser.save();

  res.redirect("/login");
});

app.get("/courses", async (req, res) => {
  if (!req.session.userId) return res.redirect("/login");

  const courses = await Course.find();
  res.render("courses", { courses });
});

app.listen(3000, () => console.log("🚀 Server started on http://localhost:3000"));
