import { Router } from "express";
import { supabaseAdmin } from "../lib/supabaseAdmin.js";
import { requireAuth } from "../middleware/requireAuth.js";

const runsRouter = Router();

runsRouter.use(requireAuth);

runsRouter.get("/", async (req, res) => {
  const { data, error } = await supabaseAdmin
    .from("runs")
    .select("id, user_id, date, distance_km, duration_min, notes, created_at")
    .eq("user_id", req.user.id)
    .order("date", { ascending: false });

  if (error) {
    return res.status(500).json({ error: error.message });
  }

  return res.json({ runs: data });
});

runsRouter.post("/", async (req, res) => {
  const body = req.body || {};
  const { date, distanceKm, durationMin, notes } = body;

  if (!req.body) {
    return res.status(400).json({
      error:
        "Missing JSON body. Send Content-Type: application/json with date, distanceKm, and durationMin.",
    });
  }

  if (!date || !distanceKm || !durationMin) {
    return res
      .status(400)
      .json({ error: "date, distanceKm, and durationMin are required" });
  }

  const payload = {
    user_id: req.user.id,
    date,
    distance_km: Number(distanceKm),
    duration_min: Number(durationMin),
    notes: notes || null,
  };

  const { data, error } = await supabaseAdmin
    .from("runs")
    .insert(payload)
    .select("id, user_id, date, distance_km, duration_min, notes, created_at")
    .single();

  if (error) {
    return res.status(500).json({ error: error.message });
  }

  return res.status(201).json({ run: data });
});

runsRouter.delete("/:id", async (req, res) => {
  const { id } = req.params;

  const { error } = await supabaseAdmin
    .from("runs")
    .delete()
    .eq("id", id)
    .eq("user_id", req.user.id);

  if (error) {
    return res.status(500).json({ error: error.message });
  }

  return res.status(204).send();
});

export default runsRouter;
