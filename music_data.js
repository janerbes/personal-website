// Neue Platten oben eintragen. Format: vinyl oder cd.

const collection = [
    {
        id: "never-too-much-lp",
        artist: "Luther Vandross",
        album:  "Never Too Much",
        type:   "LP",
        date:   "30.05",
        format: "vinyl",
        img:    "musicimages/nevertoomuch.webp",
        review: "Der Song Never Too Much ist einfach Legendär. Und als ich gesehen habe das die Vinyl nur 6 € kostet musste ich sie mitnehmen."
    }
];

// Eigene id bei mehrfach vorhandenen Ausgaben vergeben und später beibehalten.
function albumKey(item) {
    return item.id || [item.artist,item.album,item.format,item.type].join('-')
        .normalize('NFKD').toLowerCase().replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-');
}
function albumLink(item) { return 'MUSIC.html#album-' + encodeURIComponent(albumKey(item)); }

// Anzeige

const FALLBACK_IMG = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200'%3E%3Crect width='200' height='200' fill='%23ddd'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' font-family='monospace' font-size='11' fill='%23999'%3Ekein Cover%3C/text%3E%3C/svg%3E";

function escHtml(str) {
    return String(str == null ? '' : str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

function formatLabel(format) {
    return format === 'vinyl' ? 'VINYL' : 'CD';
}

function loadLatest() {
    const container = document.getElementById('latest-container');
    container.innerHTML = '';

    if (collection.length === 0) {
        container.innerHTML = '<p>Noch keine Einträge vorhanden.</p>';
        return;
    }

    collection.forEach(function (item, index) {
        if (index === 1) {
            const sep = document.createElement('h3');
            sep.className = 'archive-heading';
            sep.textContent = 'Archiv';
            container.appendChild(sep);
        }

        const card = document.createElement('div');
        card.className = 'latest-card';
        card.id = 'album-' + albumKey(item);
        card.innerHTML = `
            <div class="latest-img">
                <img src="${escHtml(item.img || FALLBACK_IMG)}" alt="Cover: ${escHtml(item.album)}" loading="lazy">
            </div>
            <div class="latest-info">
                <div class="meta">
                    ${item.date ? `<span class="date">${escHtml(item.date)}</span>` : ''}
                    <span class="tag">[ ${formatLabel(item.format)}${item.type ? ' · ' + escHtml(item.type) : ''} ]</span>
                </div>
                <h2>${escHtml(item.artist)}</h2>
                <h3>${escHtml(item.album)}</h3>
                ${item.review ? `<p class="review">"${escHtml(item.review)}"</p>` : ''}
            </div>
        `;
        const cover = card.querySelector('img');
        cover.addEventListener('error', () => { cover.src = FALLBACK_IMG; }, { once: true });
        container.appendChild(card);
    });
}

function loadTable(filter) {
    const tbody = document.getElementById('collection-table-body');
    tbody.innerHTML = '';

    collection
        .filter(function (item) { return filter === 'all' || item.format === filter; })
        .forEach(function (item) {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${escHtml(item.artist)}</td>
                <td>${escHtml(item.album)}</td>
                <td>${formatLabel(item.format)}</td>
            `;
            tbody.appendChild(row);
        });
}

function filterTable(format) {
    document.querySelectorAll('.filter-btn').forEach(function (b) { b.classList.remove('active'); });
    document.getElementById('filter-' + format).classList.add('active');
    loadTable(format);
}

function switchTab(tabName) {
    document.querySelectorAll('.nav-btn').forEach(function (b) { b.classList.remove('active'); });
    document.getElementById('view-latest').style.display = tabName === 'latest' ? 'block' : 'none';
    document.getElementById('view-collection').style.display = tabName === 'latest' ? 'none' : 'block';
    document.getElementById('btn-' + tabName).classList.add('active');
}

if (document.getElementById('latest-container')) {
    loadLatest();
    loadTable('all');
    function showAlbum(){
        if (!location.hash.startsWith('#album-')) return;
        let id;
        try { id=decodeURIComponent(location.hash.slice(1)); } catch { return; }
        const target=document.getElementById(id);
        if (!target) return;
        switchTab('latest');
        requestAnimationFrame(()=>target.scrollIntoView({block:'start'}));
    }
    showAlbum();
    window.addEventListener('hashchange',showAlbum);
    window.addEventListener('load',showAlbum,{once:true});
}
