import os
from flask import Flask, request, jsonify
from flask_cors import CORS
from dotenv import load_dotenv

load_dotenv()

app = Flask(__name__)
CORS(app)


def get_ai_reply(message: str, patient_name: str = None, medical_notes: str = None) -> str:
    """Call OpenAI or return a helpful mock response."""
    api_key = os.getenv("OPENAI_API_KEY")
    if not api_key:
        return _mock_response(message, patient_name)

    try:
        from openai import OpenAI
        client = OpenAI(api_key=api_key)

        context = ""
        if patient_name:
            context += f"\nPatient name: {patient_name}"
        if medical_notes:
            context += f"\nRelevant medical notes: {medical_notes}"

        prompt = f"""You are a friendly, professional dental office assistant. Answer concisely and helpfully.
Patient question: {message}
{context}
Provide a warm, professional response. Keep it brief. If they need to speak with someone, suggest they call the office."""

        response = client.chat.completions.create(
            model=os.getenv("OPENAI_MODEL", "gpt-3.5-turbo"),
            messages=[{"role": "user", "content": prompt}],
            max_tokens=256,
        )
        return response.choices[0].message.content or _mock_response(message, patient_name)
    except Exception as e:
        print(f"OpenAI error: {e}")
        return _mock_response(message, patient_name)


def _mock_response(message: str, patient_name: str = None) -> str:
    """Fallback when the API isn't available."""
    msg = (message or "").lower()
    name = f", {patient_name}" if patient_name else ""

    if "appointment" in msg or "schedule" in msg or "book" in msg:
        return f"Thanks for reaching out{name}. You can schedule by calling us or using our online booking. We'll find a time that works for you."
    if any(w in msg for w in ["pain", "hurt", "ache", "discomfort"]):
        return "I'm sorry to hear you're in discomfort. Please contact our office soon so we can get you in for an evaluation. If the pain is severe, consider emergency care."
    if "cleaning" in msg or "hygiene" in msg:
        return "We recommend cleanings every six months. Would you like to book one? Our hygienists will take good care of you."
    if "hours" in msg or "open" in msg or "when" in msg:
        return "Our hours vary by location. Give us a call to confirm what works best for you."
    if "cost" in msg or "price" in msg or "insurance" in msg:
        return "Costs depend on treatment and insurance. Our front desk can walk you through it—just give us a call."

    return "Thanks for your message. Someone from our team will get back to you soon. If it's urgent, please call our office. Is there anything else I can help with?"


@app.route("/health", methods=["GET"])
def health():
    return jsonify({"status": "ok"})


@app.route("/generate", methods=["POST"])
def generate():
    try:
        data = request.get_json() or {}
        message = data.get("message", "").strip()
        patient_name = data.get("patient_name")
        medical_notes = data.get("medical_notes")

        if not message:
            return jsonify({"error": "message is required"}), 400

        reply = get_ai_reply(message, patient_name, medical_notes)
        return jsonify({"reply": reply})
    except Exception as e:
        return jsonify({"error": str(e)}), 500


if __name__ == "__main__":
    port = int(os.getenv("PORT", 5000))
    app.run(host="0.0.0.0", port=port, debug=os.getenv("FLASK_DEBUG", "false").lower() == "true")
