// server.js
import express from "express";
import OpenAI from "openai";
import twilio from "twilio";
import bodyParser from "body-parser";

const app = express();
app.use(bodyParser.urlencoded({ extended: false }));

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

app.post("/whatsapp", async (req, res) => {
  try {
    const userMsg = req.body.Body || "";
    const from = req.body.From || "unknown";

    const ai = await openai.responses.create({
      model: "gpt-5.2",
      input: [
        { role: "system", content: "أنت مساعد ودود، تجاوب بالعربية بوضوح واختصار." },
        { role: "user", content: `المستخدم (${from}) يقول: ${userMsg}` }
      ]
    });

    const reply = ai.output_text || "عذرًا، لم أستطع توليد رد الآن.";

    const twiml = new twilio.twiml.MessagingResponse();
    twiml.message(reply);

    res.type("text/xml").send(twiml.toString());
  } catch (e) {
    const twiml = new twilio.twiml.MessagingResponse();
    twiml.message("حدث خطأ مؤقت، حاول مرة أخرى.");
    res.type("text/xml").send(twiml.toString());
  }
});

app.listen(3000, () => {
  console.log("Running on http://localhost:3000");
});
