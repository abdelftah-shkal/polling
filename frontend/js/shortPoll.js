let shortPollLastId = 0;

async function fetchShortPoll() {
  const listElement = document.getElementById('short-poll-list');
  const statusElement = document.getElementById('short-poll-status');

  try {
    const response = await fetch(`${API_BASE}/messages/short-poll?lastId=${shortPollLastId}`);
    const messages = await response.json();

    messages.forEach(message => {
      renderMessage(listElement, message);
      shortPollLastId = message.id;
    });
  } catch (err) {
    console.error('short poll failed', err);
  }

  updateStatus(statusElement);
}

setInterval(fetchShortPoll, 3000);
fetchShortPoll();