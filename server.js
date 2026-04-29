require("dotenv").config();

const express = require("express");
const OpenAI = require("openai");
const twilio = require("twilio");

const app = express();
app.use(express.urlencoded({ extended: false }));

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

app.get("/", (req, res) => {
  res.status(200).send("WhatsApp bot is running.");
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Running on port ${PORT}`);
});
