const itemLibrary = {
    home: {
        bed: `<svg width="150" height="110" viewBox="0 0 100 60"><rect x="5" y="20" width="90" height="35" rx="4" fill="#78350f"/><rect x="10" y="10" width="35" height="25" rx="2" fill="#f1f5f9"/></svg>`,
        tv: `<svg width="130" height="110" viewBox="0 0 100 80"><rect x="5" y="5" width="90" height="65" rx="4" fill="#334155"/><rect x="10" y="10" width="80" height="50" fill="#000"/><rect x="40" y="70" width="20" height="10" fill="#334155"/></svg>`,
        desk: `<svg width="160" height="110" viewBox="0 0 100 60"><rect x="5" y="15" width="90" height="10" fill="#92400e"/><rect x="10" y="25" width="6" height="30" fill="#92400e"/><rect x="84" y="25" width="6" height="30" fill="#92400e"/></svg>`
    },
    outdoor: {
        car: `<svg width="200" height="110" viewBox="0 0 120 60"><rect x="5" y="15" width="110" height="35" rx="15" fill="#1e2937"/><circle cx="30" cy="50" r="12" fill="#000"/><circle cx="90" cy="50" r="12" fill="#000"/></svg>`,
        lamp: `<svg width="70" height="200" viewBox="0 0 40 100"><rect x="17" y="30" width="6" height="70" fill="#475569"/><circle cx="20" cy="20" r="15" fill="#fde047" filter="blur(1px)"/></svg>`,
        bench: `<svg width="180" height="110" viewBox="0 0 100 60"><rect x="5" y="25" width="90" height="10" fill="#57534e"/><rect x="15" y="35" width="6" height="20" fill="#57534e"/><rect x="79" y="35" width="6" height="20" fill="#57534e"/></svg>`
    },
    nature: {
        tree: `<svg width="160" height="240" viewBox="0 0 100 120"><rect x="40" y="70" width="20" height="50" fill="#451a03"/><circle cx="50" cy="45" r="45" fill="#15803d"/></svg>`,
        flower: `<svg width="110" height="110" viewBox="0 0 60 60"><path d="M30 40 Q30 55 30 60" stroke="green" stroke-width="5"/><circle cx="30" cy="30" r="16" fill="#f43f5e"/><circle cx="30" cy="30" r="7" fill="#fbbf24"/></svg>`,
        rock: `<svg width="150" height="110" viewBox="0 0 100 60"><path d="M5 55 Q50 5 95 55 Z" fill="#64748b"/></svg>`
    }
};

let state = {
    player: null,
    world: {
        home: { friends: [], items: [] },
        outdoor: { friends: [], items: [] },
        nature: { friends: [], items: [] }
    },
    currentPlace: 'home',
    selectedId: null,
    happiness: 50,
    tempAvatar: { skin: '#fdbcb4', clothes: '#3b82f6' }
};

// 드래그 관련 전역 변수
let isDragging = false;
let dragTarget = null;

function setCustom(type, val) { state.tempAvatar[type] = val; }

function openFriendCreator() {
    document.getElementById('creator-title').innerText = "Add Friend";
    document.getElementById('start-screen').classList.remove('hidden');
    document.getElementById('input-name').value = "";
}

function createCharacter() {
    const name = document.getElementById('input-name').value.trim() || "User";
    const newChar = {
        id: Date.now(),
        name: name,
        skin: state.tempAvatar.skin,
        clothes: state.tempAvatar.clothes,
        x: 30 + Math.random() * 40, 
        y: 40 + Math.random() * 40,
        isChar: true
    };

    if (!state.player) {
        state.player = newChar;
        state.selectedId = newChar.id;
    } else {
        state.world[state.currentPlace].friends.push(newChar);
        state.selectedId = newChar.id;
    }
    
    document.getElementById('start-screen').classList.add('hidden');
    document.getElementById('app').classList.remove('hidden');
    render();
}

function setPlace(pk) {
    state.currentPlace = pk;
    if (state.player) state.selectedId = state.player.id;
    render();
}

function addItem(type) {
    state.world[state.currentPlace].items.push({
        id: Date.now(),
        type: type,
        x: 50,
        y: 50,
        isItem: true
    });
    render();
}

// 드래그 이벤트 핸들러
function initDrag(e, id, type) {
    isDragging = true;
    dragTarget = { id, type };
    if (type === 'char') state.selectedId = id;
    render();
}

window.addEventListener('mousemove', (e) => {
    if (!isDragging || !dragTarget) return;

    const container = document.getElementById('scene-container');
    const rect = container.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;

    let targetObj = null;
    if (dragTarget.type === 'char') {
        targetObj = (state.player.id === dragTarget.id) ? state.player : state.world[state.currentPlace].friends.find(f => f.id === dragTarget.id);
    } else {
        targetObj = state.world[state.currentPlace].items.find(i => i.id === dragTarget.id);
    }

    if (targetObj) {
        targetObj.x = Math.max(0, Math.min(100, x));
        targetObj.y = Math.max(0, Math.min(100, y));
        render();
    }
});

window.addEventListener('mouseup', () => {
    isDragging = false;
    dragTarget = null;
});

// 키보드 조종 유지
window.addEventListener('keydown', (e) => {
    if (!state.selectedId || isDragging) return;
    let target = (state.player && state.selectedId === state.player.id) 
        ? state.player : state.world[state.currentPlace].friends.find(f => f.id === state.selectedId);
    if (!target) return;
    const step = 2;
    const k = e.key.toLowerCase();
    if (k === 'w' || k === 'arrowup') target.y -= step;
    if (k === 's' || k === 'arrowdown') target.y += step;
    if (k === 'a' || k === 'arrowleft') target.x -= step;
    if (k === 'd' || k === 'arrowright') target.x += step;
    render();
});

function render() {
    const app = document.getElementById('app');
    const currentData = state.world[state.currentPlace];
    
    let worldStatusClass = "";
    if (state.happiness <= 0) worldStatusClass = "low-world";
    else if (state.happiness >= 100) worldStatusClass = "high-world";

    app.className = `w-full h-screen flex flex-col transition-all duration-700 theme-${state.currentPlace} ${worldStatusClass}`;

    document.querySelectorAll('.place-btn').forEach(btn => {
        btn.classList.toggle('active', btn.id === `place-${state.currentPlace}`);
    });

    // 캐릭터 렌더링
    const charLayer = document.getElementById('char-layer');
    const allChars = state.player ? [state.player, ...currentData.friends] : [];
    
    charLayer.innerHTML = allChars.map(char => {
        const isMe = char.id === state.player.id;
        const isSelected = state.selectedId === char.id;
        let face = "";
        let effectClass = "";

        if (isMe) {
            const h = state.happiness;
            if (h >= 100) { 
                effectClass = "max-energy";
                face = `<path d="M 50 30 L 52 35 L 57 35 L 53 38 L 55 43 L 50 40 L 45 43 L 47 38 L 43 35 L 48 35 Z" fill="#facc15"/><path d="M 70 30 L 72 35 L 77 35 L 73 38 L 75 43 L 70 40 L 65 43 L 67 38 L 63 35 L 68 35 Z" fill="#facc15"/><path d="M 45 55 Q 60 85 75 55" stroke="#000" fill="none" stroke-width="4" stroke-linecap="round"/>`;
            } else if (h >= 75) { 
                face = `<circle cx="50" cy="35" r="4" fill="#000" /><circle cx="70" cy="35" r="4" fill="#000" /><path d="M 45 55 Q 60 70 75 55" stroke="#000" fill="none" stroke-width="3" stroke-linecap="round"/>`;
            } else if (h >= 40) { 
                face = `<ellipse cx="50" cy="35" rx="3.5" ry="2" fill="#000" /><ellipse cx="70" cy="35" rx="3.5" ry="2" fill="#000" /><line x1="50" y1="60" x2="70" y2="60" stroke="#000" stroke-width="3" stroke-linecap="round"/>`;
            } else if (h > 0) { 
                face = `<path d="M 43 38 Q 50 35 57 38" stroke="#000" fill="none" stroke-width="2.5"/><path d="M 63 38 Q 70 35 77 38" stroke="#000" fill="none" stroke-width="2.5"/><path d="M 50 65 Q 60 58 70 65" stroke="#000" fill="none" stroke-width="3" stroke-linecap="round"/>`;
            } else { 
                face = `<path d="M 45 32 L 55 40 M 55 32 L 45 40" stroke="#000" stroke-width="3"/><path d="M 65 32 L 75 40 M 75 32 L 65 40" stroke="#000" stroke-width="3"/><path d="M 45 65 Q 60 55 75 65" stroke="#000" fill="none" stroke-width="3" stroke-linecap="round"/>`;
            }
        } else {
            face = `<circle cx="50" cy="35" r="3.5" fill="#000" /><circle cx="70" cy="35" r="3.5" fill="#000" /><path d="M 50 55 Q 60 62 70 55" stroke="#000" fill="none" stroke-width="3" stroke-linecap="round"/>`;
        }

        return `
            <div class="draggable char-node ${isSelected ? 'selected' : ''}" 
                 style="left: ${char.x}%; top: ${char.y}%; z-index: ${isSelected ? 51 : 50};"
                 onmousedown="initDrag(event, ${char.id}, 'char')">
                <div class="name-tag" style="${isMe ? 'background: #facc15; color: #000;' : ''}">${char.name}${isMe ? ' (ME)' : ''}</div>
                <div class="${isMe ? effectClass : ''}">
                    <svg width="80" height="110" viewBox="0 0 120 160">
                        <circle cx="60" cy="40" r="30" fill="${char.skin}" />
                        <path d="M 30 75 L 90 75 L 105 155 L 15 155 Z" fill="${char.clothes}" />
                        ${face}
                    </svg>
                </div>
            </div>
        `;
    }).join('');

    // 사물 렌더링
    const itemLayer = document.getElementById('item-layer');
    itemLayer.innerHTML = currentData.items.map(item => `
        <div class="draggable item-node" 
             style="left: ${item.x}%; top: ${item.y}%;"
             onmousedown="initDrag(event, ${item.id}, 'item')">
            ${itemLibrary[state.currentPlace][item.type]}
        </div>
    `).join('');

    updateInventory();
}

function updateInventory() {
    const container = document.getElementById('controls-container');
    const items = {
        home: [ {t:'bed', n:'Bed'}, {t:'tv', n:'TV'}, {t:'desk', n:'Desk'} ],
        outdoor: [ {t:'car', n:'Car'}, {t:'lamp', n:'Lamp'}, {t:'bench', n:'Bench'} ],
        nature: [ {t:'tree', n:'Tree'}, {t:'flower', n:'Flower'}, {t:'rock', n:'Rock'} ]
    };
    container.innerHTML = items[state.currentPlace].map(item => `
        <button onclick="addItem('${item.t}')" class="flex flex-col items-center gap-2 group">
            <div class="w-24 h-24 flex items-center justify-center bg-gray-50 rounded-2xl group-hover:bg-white border-2 border-transparent group-hover:border-blue-100 transition-all">
                <div style="transform: scale(0.4)">${itemLibrary[state.currentPlace][item.t]}</div>
            </div>
            <span class="text-[12px] font-black text-gray-500 uppercase">${item.n}</span>
        </button>
    `).join('');
}

setInterval(() => {
    const rates = { home: 1.0, outdoor: -2.0, nature: 3.0 };
    let drain = (state.currentPlace === 'outdoor') ? state.world.outdoor.friends.length * 0.7 : 0;
    state.happiness = Math.max(0, Math.min(100, state.happiness + rates[state.currentPlace] - drain));
    
    document.getElementById('happiness-bar').style.width = state.happiness + '%';
    document.getElementById('happiness-val').innerText = Math.floor(state.happiness);
    render();
}, 1000);

