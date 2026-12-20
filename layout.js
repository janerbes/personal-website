(() => {
  const stage = document.querySelector('#stage');
  const images = [...stage.querySelectorAll('img')];
  const undo = [];
  let selected, drag;

  document.body.classList.remove('dark-mode');
  const style = document.createElement('style');
  style.textContent = `
    #stage img {
      pointer-events: auto; cursor: grab; touch-action: none;
      user-select: none; transition: none; animation: none;
    }
    #stage .klick .item { transform: none; filter: none; }
    #stage .klick .poster { transform: rotate(-3deg); }
    #stage #majora-moon:not(.chosen) { pointer-events: none; }
    #stage img.chosen { outline: 3px dashed #ffda50; outline-offset: 3px; z-index: 999; opacity: 1; }
    #stage img:active { cursor: grabbing; }
    #swipe-hint { display: none !important; }
    #tools {
      position: fixed; top: 8px; left: 50%; transform: translateX(-50%);
      width: max-content; max-width: 94vw; z-index: 3000;
      display: flex; flex-wrap: wrap; align-items: center; justify-content: center;
      gap: 7px; padding: 8px; background: #fff9e6; box-shadow: 2px 3px 0 #14162a;
      color: #14162a; font: bold 14px monospace;
    }
    #tools button, #tools select, #tools a {
      font: inherit; color: inherit; background: white; padding: 5px;
      border: 1px solid; cursor: pointer; text-decoration: none; max-width: 44vw;
    }
    #tools button:disabled { opacity: .4; }
    #tools #save { background: #ffda50; }
    #tools.bottom { top: auto; bottom: 8px; }
  `;
  document.head.append(style);
  const bar = document.createElement('aside');
  bar.id = 'tools';
  bar.innerHTML = `
    <select aria-label="Bild auswählen"><option value="">Bild wählen</option></select>
    <output>ziehen oder Pfeiltasten</output>
    <button id="undo" disabled>zurück</button>
    <button id="save">positionen.css ↓</button>
    <button id="dock" aria-label="Leiste verschieben">↕</button>
    <a href="index.html">beenden</a>`;
  document.body.append(bar);
  const picker = bar.querySelector('select');
  const output = bar.querySelector('output');
  const back = bar.querySelector('#undo');

  images.forEach((img, i) => {
    img.draggable = false;
    picker.add(new Option(img.alt || img.getAttribute('src'), i));
  });
  stage.querySelectorAll('a, [tabindex]').forEach(el => el.tabIndex = -1);
  for (const type of ['click', 'auxclick', 'dragstart']) {
    stage.addEventListener(type, event => {
      event.preventDefault();
      event.stopPropagation();
    }, true);
  }

  function position(img) {
    const css = getComputedStyle(img);
    return { x: parseFloat(css.left) || 0, y: parseFloat(css.top) || 0 };
  }

  function select(img) {
    selected?.classList.remove('chosen');
    selected = img;
    picker.value = img ? images.indexOf(img) : '';
    if (!img) {
      output.value = 'ziehen oder Pfeiltasten';
      return;
    }
    img.classList.add('chosen');
    const { x, y } = position(img);
    output.value = Math.round(x) + ', ' + Math.round(y);
  }

  function move(img, x, y) {
    img.style.left = Math.round(x * 100) / 100 + 'px';
    img.style.top = Math.round(y * 100) / 100 + 'px';
    output.value = Math.round(x) + ', ' + Math.round(y);
  }

  function remember(img) {
    undo.push({ img, left: img.style.left, top: img.style.top });
    back.disabled = false;
  }

  function restore() {
    if (!undo.length || drag) return;
    const { img, left, top } = undo.pop();
    img.style.left = left;
    img.style.top = top;
    select(img);
    back.disabled = !undo.length;
  }

  picker.onchange = () => {
    select(images[picker.value]);
    picker.blur();
  };
  back.onclick = restore;
  bar.querySelector('#dock').onclick = () => bar.classList.toggle('bottom');

  stage.addEventListener('pointerdown', e => {
    if (drag || e.button !== 0 || !images.includes(e.target)) return;
    e.preventDefault();
    select(e.target);
    selected.setPointerCapture(e.pointerId);
    drag = {
      id: e.pointerId, startX: e.clientX, startY: e.clientY,
      scale: stage.getBoundingClientRect().width / stage.offsetWidth,
      ...position(selected)
    };
  });

  stage.addEventListener('pointermove', e => {
    if (drag?.id !== e.pointerId) return;
    const dx = (e.clientX - drag.startX) / drag.scale;
    const dy = (e.clientY - drag.startY) / drag.scale;
    if (!drag.moved) {
      if (!dx && !dy) return;
      remember(selected);
      drag.moved = true;
    }
    move(selected, drag.x + dx, drag.y + dy);
  });
  stage.addEventListener('lostpointercapture', e => {
    if (drag?.id === e.pointerId) drag = null;
  });

  const arrows = { ArrowLeft: [-1,0], ArrowRight: [1,0], ArrowUp: [0,-1], ArrowDown: [0,1] };
  document.addEventListener('keydown', e => {
    if (drag || e.target === picker) return;
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
      e.preventDefault();
      restore();
    } else if (e.key === 'Escape') {
      select(null);
    } else if (selected && Object.hasOwn(arrows, e.key)) {
      e.preventDefault();
      e.stopPropagation();
      const [dx, dy] = arrows[e.key];
      const step = e.shiftKey ? 10 : 1;
      const { x, y } = position(selected);
      remember(selected);
      move(selected, x + dx * step, y + dy * step);
    }
  }, true);

  // Bereits exportierte Positionen beim nächsten Durchgang mitnehmen.
  bar.querySelector('#save').onclick = () => {
    const lines = ['/* Bildpositionen aus layout.js */'];
    for (const img of images) {
      if (!img.style.left && !getComputedStyle(img).getPropertyValue('--placed')) continue;
      const src = CSS.escape(img.getAttribute('src'));
      const selector = img.id ? '#' + CSS.escape(img.id) : '#stage img[src="' + src + '"]';
      if (stage.querySelectorAll(selector).length !== 1) {
        alert('Bitte gib doppelt verwendeten Bildern eine eigene id: ' + img.alt);
        return;
      }
      const { x, y } = position(img);
      lines.push(selector + ' { --placed: 1; left: ' + x + 'px; top: ' + y + 'px; }');
    }
    const link = document.createElement('a');
    link.download = 'positionen.css';
    link.href = URL.createObjectURL(new Blob([lines.join('\n') + '\n'], { type: 'text/css' }));
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 30000);
  };
})();
