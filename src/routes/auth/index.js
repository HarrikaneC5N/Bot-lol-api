import express from "express";
import { supabase } from "../../lib/supabase.js";

const router = express.Router();

const formatUser = (user) => ({
  id: user.id,
  email: user.email,
});

const isInvalidCredentialsError = (message = "") =>
  message.toLowerCase().includes("invalid login credentials");

router.post("/signup", async (req, res) => {
  const { email, password, displayName } = req.body || {};

  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required" });
  }

  try {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: displayName ? { display_name: displayName } : {},
      },
    });

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    return res.status(201).json({
      message: data.session
        ? "User created successfully"
        : "User created successfully. Please confirm your email before logging in.",
      user: data.user ? formatUser(data.user) : null,
      session: data.session,
    });
  } catch (error) {
    console.error("Unexpected signup error:", error.message);
    return res.status(500).json({ error: "Internal Server Error" });
  }
});

router.post("/login", async (req, res) => {
  const { email, password } = req.body || {};

  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required" });
  }

  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      const statusCode = isInvalidCredentialsError(error.message) ? 401 : 400;
      return res.status(statusCode).json({ error: error.message });
    }

    return res.status(200).json({
      message: "Login successful",
      user: data.user ? formatUser(data.user) : null,
      session: data.session,
    });
  } catch (error) {
    console.error("Unexpected login error:", error.message);
    return res.status(500).json({ error: "Internal Server Error" });
  }
});

export default router;
