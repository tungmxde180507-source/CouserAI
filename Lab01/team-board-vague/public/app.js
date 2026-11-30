let board = { tasks: [], members: [] };

async function loadBoard() {
  const res = await fetch('/api/board');
  board = await res.json();
  render();
}

function render() {
  const sel = document.getElementById('assignee');
  sel.innerHTML = '<option value="">Unassigned</option>' +
    board.members.map(m => `<option>${m}</option>`).join('');

  document.querySelectorAll('.column').forEach(col => {
    const list = col.querySelector('.list');
    list.innerHTML = '';
    board.tasks.filter(t => t.status === col.dataset.status).forEach(t => {
      const card = document.createElement('div');
      card.className = `card prio-${t.priority}`;
      card.draggable = true;
      card.innerHTML = `<strong>${t.title}</strong>
        <div class="meta"><span>${t.assignee || 'Unassigned'}</span>
        <button class="del" title="Delete">✕</button></div>`;
      card.addEventListener('dragstart', e => e.dataTransfer.setData('id', t.id));
      card.querySelector('.del').onclick = () => deleteTask(t.id);
      list.appendChild(card);
    });
  });
}

document.querySelectorAll('.column').forEach(col => {
  col.addEventListener('dragover', e => { e.preventDefault(); col.classList.add('over'); });
  col.addEventListener('dragleave', () => col.classList.remove('over'));
  col.addEventListener('drop', async e => {
    col.classList.remove('over');
    const id = e.dataTransfer.getData('id');
    await fetch(`/api/tasks/${id}`, {
      method: 'PATCH', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: col.dataset.status }),
    });
    loadBoard();
  });
});

document.getElementById('new-task').addEventListener('submit', async e => {
  e.preventDefault();
  const title = document.getElementById('title').value;
  await fetch('/api/tasks', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      title,
      assignee: document.getElementById('assignee').value,
      priority: document.getElementById('priority').value,
    }),
  });
  document.getElementById('title').value = '';
  loadBoard();
});

async function deleteTask(id) {
  await fetch(`/api/tasks/${id}`, { method: 'DELETE' });
  loadBoard();
}

loadBoard();
