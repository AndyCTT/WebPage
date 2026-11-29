/* Programa: src/chatbox.js | Utilidad: Widget de ChatBox preparado para futura integración de IA en Primer Acto. */
(function (global) {
  'use strict';

  let customHandler = null;
  let initialized = false;

  function escaparHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function createWidget() {
    if (initialized || document.getElementById('ia-chatbox-root')) return;
    initialized = true;

    const root = document.createElement('aside');
    root.id = 'ia-chatbox-root';
    root.className = 'ia-chatbox-root';
    root.setAttribute('aria-label', 'Asistente virtual Primer Acto');
    root.innerHTML = `
      <button type="button" id="ia-chatbox-toggle" class="ia-chatbox-launcher" aria-expanded="false" aria-controls="ia-chatbox-panel">
        <span class="ia-chatbox-launcher-icon">🎭</span>
        <span>Asistente IA</span>
      </button>

      <section id="ia-chatbox-panel" class="ia-chatbox-panel is-hidden" aria-hidden="true">
        <header class="ia-chatbox-header">
          <div class="ia-chatbox-title-group">
            <span class="ia-chatbox-avatar">🤖</span>
            <div>
              <h3 class="ia-chatbox-title">Asistente Teatral · Primer Acto</h3>
              <span class="ia-chatbox-status">Listo para conectar IA</span>
            </div>
          </div>
          <button type="button" id="ia-chatbox-close" class="ia-chatbox-close" aria-label="Cerrar chat">✕</button>
        </header>

        <div id="ia-chatbox-messages" class="ia-chatbox-messages" role="log" aria-live="polite">
          <div class="ia-chatbox-msg is-bot">
            ¡Hola! Soy el asistente de <strong>Primer Acto</strong>. Este chat está preparado para conectarse próximamente con nuestra IA de recomendaciones teatrales, horarios y butacas.
          </div>
        </div>

        <div class="ia-chatbox-chips">
          <button type="button" class="ia-chatbox-chip" data-prompt="¿Qué obras están en cartelera hoy?">Cartelera</button>
          <button type="button" class="ia-chatbox-chip" data-prompt="¿Cuáles son los precios de membresía?">Membresías</button>
          <button type="button" class="ia-chatbox-chip" data-prompt="¿Cómo verifico mi entrada QR?">Ayuda QR</button>
        </div>

        <form id="ia-chatbox-form" class="ia-chatbox-form" autocomplete="off">
          <input
            type="text"
            id="ia-chatbox-input"
            class="ia-chatbox-input"
            placeholder="Escribe tu consulta para la IA..."
            aria-label="Mensaje para el asistente IA"
            required
          />
          <button type="submit" id="ia-chatbox-send" class="ia-chatbox-send">Enviar</button>
        </form>
      </section>
    `;

    document.body.appendChild(root);

    const toggleBtn = document.getElementById('ia-chatbox-toggle');
    const closeBtn = document.getElementById('ia-chatbox-close');
    const panel = document.getElementById('ia-chatbox-panel');
    const form = document.getElementById('ia-chatbox-form');
    const input = document.getElementById('ia-chatbox-input');
    const chips = root.querySelectorAll('.ia-chatbox-chip');

    function setOpen(abierto) {
      panel.classList.toggle('is-hidden', !abierto);
      panel.setAttribute('aria-hidden', abierto ? 'false' : 'true');
      toggleBtn.setAttribute('aria-expanded', abierto ? 'true' : 'false');
      if (abierto && input) {
        setTimeout(() => input.focus(), 60);
      }
    }

    toggleBtn.addEventListener('click', () => {
      setOpen(panel.classList.contains('is-hidden'));
    });

    closeBtn.addEventListener('click', () => setOpen(false));

    chips.forEach((chip) => {
      chip.addEventListener('click', () => {
        const prompt = chip.getAttribute('data-prompt') || '';
        if (prompt) handleUserSubmit(prompt);
      });
    });

    form.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const text = (input.value || '').trim();
      if (!text) return;
      input.value = '';
      handleUserSubmit(text);
    });

    global.TeatroChatBox._setOpen = setOpen;
  }

  function appendMessage(role, text) {
    const list = document.getElementById('ia-chatbox-messages');
    if (!list) return;
    const div = document.createElement('div');
    div.className = `ia-chatbox-msg ${role === 'user' ? 'is-user' : 'is-bot'}`;
    div.innerHTML = escaparHtml(text).replace(/\n/g, '<br>');
    list.appendChild(div);
    list.scrollTop = list.scrollHeight;
  }

  async function handleUserSubmit(text) {
    appendMessage('user', text);

    if (typeof customHandler === 'function') {
      try {
        const reply = await customHandler(text);
        if (reply) appendMessage('bot', reply);
        return;
      } catch (err) {
        console.error('[TeatroChatBox] Error en handler IA:', err);
        appendMessage('bot', 'Ocurrió un error al consultar el servicio de IA.');
        return;
      }
    }

    appendMessage(
      'bot',
      'Consulta recibida. El módulo de IA aún está en preparación; cuando se conecte el proveedor de IA responderá aquí automáticamente.'
    );
  }

  global.TeatroChatBox = {
    init: createWidget,
    open: () => global.TeatroChatBox._setOpen && global.TeatroChatBox._setOpen(true),
    close: () => global.TeatroChatBox._setOpen && global.TeatroChatBox._setOpen(false),
    toggle: () => {
      const panel = document.getElementById('ia-chatbox-panel');
      if (panel && global.TeatroChatBox._setOpen) {
        global.TeatroChatBox._setOpen(panel.classList.contains('is-hidden'));
      }
    },
    appendMessage,
    setHandler: (fn) => {
      customHandler = typeof fn === 'function' ? fn : null;
    },
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', createWidget);
  } else {
    createWidget();
  }
})(window);
