let longPollLastId = 0;

async function longPollLoop() {
  const listElement = document.getElementById('long-poll-list');
  const statusElement = document.getElementById('long-poll-status');

  try {
    const response = await fetch(`${API_BASE}/messages/long-poll?lastId=${longPollLastId}`);
    const messages = await response.json();

    messages.forEach(message => {
      renderMessage(listElement, message);
      longPollLastId = message.id;
    });
  } catch (err) {
    console.error('long poll failed', err);
  }

  updateStatus(statusElement);
  longPollLoop();
}

longPollLoop();