const API_BASE_URL = 'http://localhost:3001/api';

export async function searchLeads({ sessionId, focusArea, emailSubject, emailMessageBody, maxLeads, mode }) {
  const response = await fetch(`${API_BASE_URL}/search`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ sessionId, focusArea, emailSubject, emailMessageBody, maxLeads, mode }),
  });
  
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || `Failed to search leads: Server returned status ${response.status}`);
  }
  
  return await response.json();
}

export async function sendOutreachEmail({ recipientEmail, subject, body, settings }) {
  const response = await fetch(`${API_BASE_URL}/send-email`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ recipientEmail, subject, body, settings }),
  });
  
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || `Failed to send email: Server returned status ${response.status}`);
  }
  
  return await response.json();
}

export async function getBackendSettings() {
  const response = await fetch(`${API_BASE_URL}/settings`);
  if (!response.ok) {
    throw new Error('Failed to fetch settings from server');
  }
  return await response.json();
}

export async function saveBackendSettings(settings) {
  const response = await fetch(`${API_BASE_URL}/settings`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(settings),
  });
  
  if (!response.ok) {
    throw new Error('Failed to save settings on server');
  }
  
  return await response.json();
}

export function getLogsStreamUrl(sessionId) {
  return `${API_BASE_URL}/logs/stream?sessionId=${encodeURIComponent(sessionId)}`;
}
