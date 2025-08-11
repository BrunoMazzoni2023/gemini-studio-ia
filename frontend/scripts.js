const chatContainer = document.getElementById('chat-container');
const historyList = document.getElementById('history-list');
let historico = JSON.parse(localStorage.getItem('historicoChatGemini')) || [];

function salvarHistorico() {
  localStorage.setItem('historicoChatGemini', JSON.stringify(historico));
}

function renderizarHistorico() {
  chatContainer.innerHTML = '';
  historico.forEach(msg => addMensagem(msg.content, msg.role));
  chatContainer.scrollTop = chatContainer.scrollHeight;
}

function addMensagem(texto, tipo) {
  const div = document.createElement('div');
  div.classList.add('message', tipo);
  div.textContent = texto;
  chatContainer.appendChild(div);
  chatContainer.scrollTop = chatContainer.scrollHeight;
}

async function enviarMensagem() {
  const prompt = document.getElementById('prompt').value.trim();
  if (!prompt) return;

  addMensagem(prompt, 'user');
  historico.push({ role: 'user', content: prompt });
  salvarHistorico();

  document.getElementById('prompt').value = '';

  const loadingDiv = document.createElement('div');
  loadingDiv.classList.add('message', 'bot');
  loadingDiv.textContent = 'Pensando...';
  chatContainer.appendChild(loadingDiv);
  chatContainer.scrollTop = chatContainer.scrollHeight;

  try {
    const resp = await fetch('http://localhost:3000/gerar-site', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ historico })
    });

    const data = await resp.json();
    chatContainer.removeChild(loadingDiv);

    if (data.code) {
      addMensagem(data.code, 'bot');
      historico.push({ role: 'bot', content: data.code });
      salvarHistorico();
    } else if (data.error) {
      addMensagem(`Erro: ${data.error}`, 'bot');
    } else {
      addMensagem(JSON.stringify(data, null, 2), 'bot');
    }
  } catch (err) {
    chatContainer.removeChild(loadingDiv);
    addMensagem(`Erro: ${err.message}`, 'bot');
  }

   atualizarListaHistorico(); // Atualiza a lista do histórico após enviar a mensagem
}

function atualizarListaHistorico() {
  historyList.innerHTML = ''; // Limpa a lista antes de atualizar
  historico.forEach((msg, index) => {
    if (msg.role === 'user') {  // Adiciona apenas as mensagens do usuário na lista
        const listItem = document.createElement('li');
        listItem.textContent = `Mensagem ${index + 1}: ${msg.content.substring(0, 20)}...`; // Exibe parte da mensagem
        listItem.addEventListener('click', () => {
           exibirConversa(index);
        });
        historyList.appendChild(listItem);
    }
  });
}

function exibirConversa(index) {
    chatContainer.innerHTML = ''; // Limpa o chat
    // Exibe todas as mensagens da conversa selecionada
    for (let i = 0; i <= index; i++) {
      addMensagem(historico[i].content, historico[i].role);
    }
}


// Renderiza o histórico salvo ao abrir a página
renderizarHistorico();
atualizarListaHistorico(); // Inicializa a lista do histórico
