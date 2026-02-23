const AI_SERVICE_URL = process.env.AI_SERVICE_URL || 'http://localhost:5000';

export async function generateAIResponse(message, context = {}) {
  try {
    const res = await fetch(`${AI_SERVICE_URL}/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message,
        patient_name: context.patientName,
        medical_notes: context.medicalNotes,
      }),
      signal: AbortSignal.timeout(30000),
    });

    if (!res.ok) throw new Error(`AI service returned ${res.status}`);
    const data = await res.json();
    return data.reply || 'I\'m sorry, I couldn\'t generate a response right now. Please try again or call our office directly.';
  } catch (err) {
    console.warn('AI service failed, using mock:', err.message);
    return getMockResponse(message, context);
  }
}

function getMockResponse(message, context) {
  const name = context.patientName ? `, ${context.patientName}` : '';
  const lower = (message || '').toLowerCase();

  if (lower.includes('appointment') || lower.includes('schedule') || lower.includes('book')) {
    return `Thanks for reaching out${name}. You can schedule an appointment by giving us a call or using our online booking. We\'re happy to find a time that works for you.`;
  }
  if (lower.includes('pain') || lower.includes('hurt') || lower.includes('ache') || lower.includes('discomfort')) {
    return `I\'m sorry to hear you\'re in discomfort. Please contact our office as soon as you can so we can get you in for an evaluation. If the pain is severe, don\'t hesitate to seek emergency care.`;
  }
  if (lower.includes('cleaning') || lower.includes('hygiene')) {
    return `We typically recommend cleanings every six months. Would you like to book one? Our hygienists will take good care of you.`;
  }
  if (lower.includes('hours') || lower.includes('open') || lower.includes('when')) {
    return `Our office hours vary by location. I\'d suggest giving us a call to confirm the schedule that works best for you.`;
  }
  if (lower.includes('cost') || lower.includes('price') || lower.includes('insurance')) {
    return `Costs depend on the treatment and your insurance. Our front desk can walk you through the details—give us a call when you have a moment.`;
  }

  return `Thanks for your message. Someone from our team will get back to you soon. If it\'s urgent, please call our office directly. Is there anything else I can help with?`;
}
