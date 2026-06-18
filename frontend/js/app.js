const API_BASE = 'http://localhost:3000';

function renderMessage(listElement, message) {
  const li = document.createElement('li');
  li.textContent = message.text;
  listElement.appendChild(li);
}

function updateStatus(statusElement) {
  const now = new Date();
  statusElement.textContent = now.toLocaleTimeString();
}

document.getElementById('message-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const input = document.getElementById('message-input');
  const text = input.value.trim();
  if (!text) return;

  await fetch(`${API_BASE}/messages`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text })
  });

  input.value = '';
});
