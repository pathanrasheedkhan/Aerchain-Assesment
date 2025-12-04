import express from "express";
import { parseTaskFromText } from "../aiParser.js";

const router = express.Router();

router.post("/parse-task", async (req, res) => {
  try {
    const { transcript } = req.body;

    if (!transcript) {
      return res.status(400).json({
        success: false,
        error: "Transcript is required",
      });
    }

    const result = await parseTaskFromText(transcript);
    res.json(result);

  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

export default router;
