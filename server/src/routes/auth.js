import { Router } from "express";
import { supabaseAuth } from "../lib/supabaseAuth.js";
import { requireAuth } from "../middleware/requireAuth.js";

const authRouter = Router();

authRouter.post("/signup", async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required" });
  }

  const { data, error } = await supabaseAuth.auth.signUp({ email, password });

  if (error) {
    return res.status(400).json({ error: error.message });
  }

  return res.status(201).json({
    user: data.user,
    session: data.session,
    message: "Signup successful",
  });
});

authRouter.post("/login", async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required" });
  }

  const { data, error } = await supabaseAuth.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    return res.status(401).json({ error: error.message });
  }

  return res.json({ user: data.user, session: data.session });
});

authRouter.get("/me", requireAuth, async (req, res) => {
  return res.json({ user: req.user });
});

authRouter.post("/logout", async (req, res) => {
  return res.json({ message: "Logout successful. Clear client-side session." });
});

export default authRouter;
