let cesto = {};
let pratoSelecionado = "";
let favoritos = JSON.parse(localStorage.getItem('favoritos')) || [];
let perfil = JSON.parse(localStorage.getItem('perfil')) || { nome: 'Visitante', pedidos: 0 };
let contadorPedidos = parseInt(localStorage.getItem('contadorPedidos')) || 0;

// ============================================
// 1. MENU DROPDOWN (Horários, Endereços, Contato)
// ============================================
function toggleDropdownMenu(event) {
    event.stopPropagation();
    const dropdown = document.getElementById('dropdown-menu');
    if (dropdown) {
        dropdown.style.display = dropdown.style.display === 'none' ? 'block' : 'none';
    }
}

function abrirInfoDropdown(tipo) {
    let titulo = '';
    let conteudo = '';
    
    if (tipo === 'horarios') {
        titulo = 'Horário de Funcionamento';
        conteudo = '⏰ Segunda a Domingo\n10h - 22h\n\nTempo de Entrega: 30-45 minutos';
    } else if (tipo === 'enderecos') {
        titulo = 'Endereço';
        conteudo = '📍 Rua da Zambézia, 123\nMaputo, Moçambique\n\nPróximo ao Mercado Central';
    } else if (tipo === 'contato') {
        titulo = 'Contacto';
        conteudo = '📞 +258 84 926 7219\n📧 info@sabordemocambique.co.mz\n\nDisponível via WhatsApp';
    }
    
    alert(`${titulo}\n\n${conteudo}`);
    fecharDropdownMenu();
}

function fecharDropdownMenu() {
    const dropdown = document.getElementById('dropdown-menu');
    if (dropdown) dropdown.style.display = 'none';
}

// Fechar dropdown ao clicar fora
document.addEventListener('click', function(event) {
    const dropdown = document.getElementById('dropdown-menu');
    if (dropdown && !event.target.closest('.menu-dropdown-wrapper')) {
        dropdown.style.display = 'none';
    }
});

// ============================================
// 2. FILTRO DE PESQUISA EM TEMPO REAL
// ============================================
function configurarFiltroSearch() {
    const searchInput = document.getElementById('search-input');
    if (!searchInput) return;
    
    searchInput.addEventListener('keyup', function(e) {
        const termo = e.target.value.toLowerCase().trim();
        const cards = document.querySelectorAll('.item-card');
        
        cards.forEach(card => {
            const titulo = card.querySelector('h3')?.innerText?.toLowerCase() || '';
            const descricao = card.querySelector('.item-details p')?.innerText?.toLowerCase() || '';
            
            // Verifica se o termo está no título OU na descrição
            if (termo === '' || titulo.includes(termo) || descricao.includes(termo)) {
                card.style.display = 'flex';
            } else {
                card.style.display = 'none';
            }
        });
    });
}

// ============================================
// 3. MODAL DE DETALHES DO PRODUTO
// ============================================
function abrirModalPrato(nome, imagem, descricao, preco) {
    const modal = document.getElementById('modal-prato');
    if (!modal) return;
    
    document.getElementById('modal-prato-titulo').innerText = nome || '';
    const imgEl = document.getElementById('modal-prato-img');
    if (imgEl) { 
        imgEl.src = imagem || ''; 
        imgEl.alt = nome || 'Prato'; 
    }
    document.getElementById('modal-prato-descricao').innerText = descricao || '';
    document.getElementById('modal-prato-preco').innerText = preco || '';
    
    modal.style.display = 'flex';
    setTimeout(() => modal.classList.add('show'), 20);
    document.addEventListener('keydown', escModalPrato);
}

function fecharModalPrato() {
    const modal = document.getElementById('modal-prato');
    if (!modal) return;
    modal.classList.remove('show');
    setTimeout(() => { modal.style.display = 'none'; }, 260);
    document.removeEventListener('keydown', escModalPrato);
}

function escModalPrato(e) { 
    if (e.key === 'Escape') fecharModalPrato(); 
}

// ============================================
// 4. CONTADOR DE PEDIDOS (BADGE)
// ============================================
function adicionarAoCesto(botao) {
    // event.stopPropagation() - previne que clique abra o modal
    event.stopPropagation();
    
    const card = botao.closest('.item-card');
    const titulo = card.querySelector('h3')?.innerText || 'Prato';
    const preco = card.querySelector('.price')?.innerText || '0 MT';
    
    if (!cesto[titulo]) cesto[titulo] = { quantidade: 0, preco: preco };
    cesto[titulo].quantidade++;
    
    // Incrementa o contador
    contadorPedidos++;
    localStorage.setItem('contadorPedidos', contadorPedidos);
    
    // Animação do botão
    botao.classList.add('animar-cesto');
    setTimeout(() => botao.classList.remove('animar-cesto'), 300);
    
    atualizarUI();
    perfil.pedidos++;
    salvarPerfil();
    
    console.log('Adicionado:', titulo);
}

function atualizarUI() {
    let total = Object.values(cesto).reduce((a, b) => a + (b.quantidade || 1), 0);
    const badge = document.getElementById('badge-contador');
    if (badge) badge.innerText = total;
    
    // Mostrar/esconder botão cancelar conforme houver itens no cesto
    const btnCancelar = document.getElementById('btn-cancelar');
    if (btnCancelar) {
        btnCancelar.style.display = total > 0 ? 'flex' : 'none';
    }
}

// ============================================
// CANCELAR PEDIDO
// ============================================
function cancelarPedido() {
    if (Object.keys(cesto).length === 0) {
        alert('Nenhum pedido para cancelar!');
        return;
    }
    
    const confirma = confirm('Tem certeza que deseja cancelar o pedido? Todos os itens serão removidos.');
    
    if (confirma) {
        // Limpar cesto
        cesto = {};
        contadorPedidos = 0;
        
        // Atualizar localStorage
        localStorage.setItem('contadorPedidos', '0');
        
        // Atualizar UI
        atualizarUI();
        
        // Mostrar mensagem de sucesso
        alert('✓ Pedido cancelado com sucesso! Seu carrinho foi esvaziado.');
        
        console.log('Pedido cancelado');
    }
}

function finalizarPedido() {
    const nome = document.getElementById('cliente-nome')?.value || 'Cliente';
    const mesa = document.getElementById('mesa-origem')?.value || 'Sem informação';
    const obs = document.getElementById('obs-pedido')?.value || 'Nenhuma';

    if (Object.keys(cesto).length === 0) { 
        alert("Adicione itens ao cesto primeiro!"); 
        return; 
    }

    let itensTexto = "";
    for (let item in cesto) {
        const itemData = cesto[item];
        const quantidade = itemData.quantidade || 1;
        itensTexto += `• ${quantidade}x ${item}\n`;
    }

    let mensagem = `*NOVO PEDIDO GOURMET*%0A%0A` +
                   `*Cliente:* ${nome}%0A` +
                   `*Local:* ${mesa}%0A%0A` +
                   `*PEDIDO:*%0A${encodeURIComponent(itensTexto)}%0A` +
                   `*OBS:* ${obs}%0A%0A` +
                   `_Total de Itens: ${Object.values(cesto).reduce((a, b) => a + (b.quantidade || 1), 0)}_`;

    window.open(`https://wa.me/258834186160?text=${mensagem}`);
}

function toggleLike(botao) {
    const card = botao.closest('.item-card');
    const titulo = card.querySelector('h3').innerText;
    const index = favoritos.indexOf(titulo);
    
    if (index > -1) {
        favoritos.splice(index, 1);
        botao.classList.remove('liked');
        botao.innerHTML = '♡';
    } else {
        favoritos.push(titulo);
        botao.classList.add('liked');
        botao.innerHTML = '♥';
    }
    
    localStorage.setItem('favoritos', JSON.stringify(favoritos));
    atualizarFavoritos();
}

function abrirTab(tabName) {
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));
    
    document.querySelector(`button[onclick="abrirTab('${tabName}')"]`).classList.add('active');
    document.getElementById(tabName).classList.add('active');
}

function atualizarFavoritos() {
    const lista = document.getElementById('favoritos-lista');
    const vazio = document.getElementById('favoritos-vazio');
    
    if (favoritos.length === 0) {
        vazio.style.display = 'block';
        lista.innerHTML = '';
    } else {
        vazio.style.display = 'none';
        lista.innerHTML = favoritos.map(fav => `<p>${fav}</p>`).join('');
    }
}

function editarPerfil() {
    const novoNome = prompt('Digite seu nome:', perfil.nome);
    if (novoNome) {
        perfil.nome = novoNome;
        salvarPerfil();
        atualizarPerfil();
    }
}

function salvarPerfil() {
    localStorage.setItem('perfil', JSON.stringify(perfil));
}

function atualizarPerfil() {
    document.getElementById('perfil-nome').innerText = perfil.nome;
    document.getElementById('perfil-pedidos').innerText = perfil.pedidos;
}

// Inicializa tudo quando a página carrega
document.addEventListener('DOMContentLoaded', function() {
    // Configurar filtro de pesquisa em tempo real
    configurarFiltroSearch();
    
    // Inicializa botões de adicionar com event.stopPropagation()
    document.querySelectorAll('.add-btn').forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.stopPropagation();
            adicionarAoCesto(this);
        });
    });
    
    // Adicionar botões de like
    document.querySelectorAll('.item-card').forEach(card => {
        const likeBtn = document.createElement('button');
        likeBtn.className = 'like-btn';
        likeBtn.innerHTML = favoritos.includes(card.querySelector('h3').innerText) ? '♥' : '♡';
        if (favoritos.includes(card.querySelector('h3').innerText)) likeBtn.classList.add('liked');
        likeBtn.onclick = () => toggleLike(likeBtn);
        card.querySelector('.image-box').appendChild(likeBtn);
    });

    // Abrir modal profissional ao clicar no card (exceto ao clicar em botões internos)
    document.querySelectorAll('.item-card').forEach(card => {
        card.addEventListener('click', function(e) {
            // Impede abrir modal ao clicar em botões ou links internos
            if (e.target.closest('.add-btn') || e.target.closest('.like-btn')) return;
            
            const img = card.querySelector('.image-box img')?.src || '';
            const titulo = card.querySelector('h3')?.innerText || '';
            const descricao = card.querySelector('.item-details p')?.innerText || '';
            const preco = card.querySelector('.price')?.innerText || '';
            abrirModalPrato(titulo, img, descricao, preco);
        });
    });

    // Fechar modal ao clicar no overlay
    const modalPratoEl = document.getElementById('modal-prato');
    if (modalPratoEl) {
        modalPratoEl.addEventListener('click', function(e) {
            if (e.target && e.target.id === 'modal-prato') fecharModalPrato();
        });
    }
    
    // Restaurar contador do localStorage
    const badge = document.getElementById('badge-contador');
    if (badge) badge.innerText = contadorPedidos;
    
    atualizarFavoritos();
    atualizarPerfil();
});