// CONFIGURAÇÕES
const STORAGE_KEY = "arborgen_v8";
const API_BASE_URL = "";
let currentViveiro = 1;
let currentTurno = "manha";
let currentData = new Date().toISOString().split('T')[0];
let currentFilter = "all";
let currentSort = "name";

const STATUS_ORDER = {
    presente: 1,
    atestado: 2,
    falta: 3,
    "sem-registro": 4
};

// LISTA DO VIVEIRO 1 (ORDEM ALFABÉTICA)
const VIVEIRO1_LISTA = [
    "ALISSON FELIPE BORGES DA SILVA",
    "ARMINDO HARNO HOHNSEE",
    "CARINE APARECIDA TESCAGAK",
    "CLARICE DIAS",
    "CLEONILCE SANTIN",
    "DANIEL DOS SANTOS PACHECO",
    "ELISANDRA DE VALLE",
    "FELIX OGLIARI",
    "FLAVIO ALVES",
    "HERON PEDRO DE MORAES",
    "IVANETE SOUZA DE LIMA DE OLIVEIRA",
    "IVONETE NOVAKOSKI PEREIRA",
    "JANETE NOVAKOSKI PEREIRA",
    "JAQUELINE LUCIA VOLINSKI",
    "JOAO PEDRO PALOMBARINI",
    "JORGE LUIS DE ANDRADE",
    "JULIANA FATIMA GROMANN",
    "LISIANE TRINDADE DOS SANTOS",
    "MATEUS CORREA",
    "MAURIZA RIBEIRO", 
    "NATANE SALETE MARTINS FERNANDES",
    "NEIVA MARIA MARCHIORO RIFICKI",
    "NILSON ANTONIO ELSNER",
    "OTILIA KLEBOWSKI",
    "PRICILA ORTIZ ALVES TRINDADE",
    "ROSANGELA DE VALLE",
    "ROSEMAR FATIMA ELSNER",
    "ROSILAINE DOS SANTOS",
    "SUELEN ARAUJO",
    "TIAGO DE OLIVEIRA",
    "VANESSA FERREIRA DE SOUZA",
    "VANILCE BASI",
    "VOLCIR DA CRUZ",
    "WELLINTON LUIZ BASSI",
    "ZELI DA CRUZ"
];

// LISTA DO VIVEIRO 2 (ORDEM ALFABÉTICA)
const VIVEIRO2_LISTA = [
    "ADELINO ADAGIR RICHWICKI", "ADRIANA DA ROSA", "ANA JULIA TESSARO SAUGO",
    "ANDRE JOSE SALINI", "ANGELICA REZENDES", "BRUNA DA LUZ RODRIGUES",
    "BRUNO WESLEY CAMARGO", "CAMILA APARECIDA LARANJEIRA", "CAMILA DE AQUINO FROIS",
    "CARINE RODRIGUES DOS SANTOS", "CLAIR LECES DA SILVA", "CLEONICE MACIEL DA CRUZ",
    "DEIVID CARLOS DOS SANTOS HLEBOSKI", "DOLIAR SOUZA WEISHAUPT", "DORLEI ROMANOVSKI",
    "ELIAS DOS SANTOS", "ELITON CAVALHEIRO DA SILVA", "GABRIEL DE OLIVEIRA DA SILVA",
    "GENECI FERREIRA", "GILMAR RONCHESE", "GISELE CRISTINA DE OLIVEIRA BERGE",
    "GRAZIELE LAIS TROMBETTA", "IDALIR TROMBETTA", "IDETE LOUREIRA BASTOS",
    "INES FATIMA DALCHIAVON SUTILLI", "INGRID ANALISSA ORLOWSKI ROMANOVSKI", "IRES ANTUNES",
    "ISAIAS BUENO", "IZOLINA ANTUNES DA SILVA", "JAIR PASSER", "JANETE DE FATIMA FERREIRA",
    "JENIFER DA SILVA DOS SANTOS", "JOCIMAR JOAO RONCHESE", "JORGINA TREZINHA DA SILVA",
    "JULIA GABRIELA DE OLIVEIRA DOS ANJOS", "KALIANE MARCHELLI HLEBOSKI OLIVEIRA",
    "KETELIN LUCIA DOS SANTOS", "LAURIANE CARVALHO DOS SANTOS", "LEOCIR JOSE ORLOWSKI",
    "LETICIA EMIDIO CANDIDO", "LORENI MARIA RODRIGUES", "LUCIVANIA FERNANDA BAZI",
    "LURDES FERREIRA DOS SANTOS", "MARCIO DE MOURA", "MARIA DA CONCEICAO DOS SANTOS SILVA",
    "MARILENE QUADROS ORSO", "MARISTELA DO NASCIMENTO DA CRUZ", "NEDIO CANDIDO",
    "NICOLI DE LIMA DE MEDEIRO", "NILSE TERESINHA DOS SANTOS", "NOELI KRZYZANIK",
    "ORLANDO DE SOUZA", "PAMELA DENISE DA SILVA GLORIA", "PAULO HENRIQUE RODRIGUES",
    "RAFAEL PAULO FERNANDES", "ROSALINA MENDES DE BRITO", "ROSANA BUENO",
    "ROSELI OLIVEIRA CARDOSO", "ROSELIR PEREIRA DA SILVA", "ROZELI MULLER RODRIGUES",
    "SABRINA DE OLIVEIRA LOUREIRA", "SELVINO KUOSINSKI", "SERIE SPEROTTO",
    "SILVANA CRISTINA CAPELETTI MOSSI", "SIRLEI DE OLIVEIRA DOS SANTOS", "TANIA MARIA DA ROSA BASSI",
    "VALDEMIR FABISIAK", "VALMOR OZORIO", "VERONICE DE FATIMA DOS SANTOS",
    "VILAMIR PASQUAL FERNANDES", "ZENAIDE DA SILVA IMILAU"
];

// DADOS
let viveiros = {
    1: { name: "Viveiro 1", employees: [...VIVEIRO1_LISTA] },
    2: { name: "Viveiro 2", employees: [...VIVEIRO2_LISTA] }
};

let registros = {};
let justificativas = {};
let arquivosJustificativas = {};
let pendingSyncs = [];

// FUNÇÕES DE PERSISTÊNCIA
function salvarDados() {
    const dados = { viveiros, justificativas, arquivosJustificativas, registros, pendingSyncs };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(dados));
}

function carregarDados() {
    const dados = localStorage.getItem(STORAGE_KEY);
    if (!dados) return;
    try {
        const parsed = JSON.parse(dados);
        justificativas = parsed.justificativas || {};
        arquivosJustificativas = parsed.arquivosJustificativas || {};
        registros = parsed.registros || {};
        pendingSyncs = parsed.pendingSyncs || [];

        if (parsed.viveiros && parsed.viveiros[1] && parsed.viveiros[1].employees) {
            const novosFuncionarios = parsed.viveiros[1].employees.filter(
                emp => !VIVEIRO1_LISTA.includes(emp)
            );
            viveiros[1].employees = [...VIVEIRO1_LISTA, ...novosFuncionarios];
        }

        if (parsed.viveiros && parsed.viveiros[2] && parsed.viveiros[2].employees) {
            const novosFuncionarios = parsed.viveiros[2].employees.filter(
                emp => !VIVEIRO2_LISTA.includes(emp)
            );
            viveiros[2].employees = [...VIVEIRO2_LISTA, ...novosFuncionarios];
        }
    } catch (e) {
        console.error("Erro:", e);
    }
}

// UTILITÁRIOS
function ordenarFuncionarios() {
    viveiros[1].employees.sort((a, b) => a.localeCompare(b));
    viveiros[2].employees.sort((a, b) => a.localeCompare(b));
}

function atualizarConexaoStatus() {
    const statusEl = document.getElementById("connection-status");
    if (!statusEl) return;
    const online = navigator.onLine;
    const pendentes = pendingSyncs.length;
    statusEl.textContent = online
        ? `✅ Online${pendentes > 0 ? ` • ${pendentes} pendente(s)` : ""}`
        : `⚠️ Offline${pendentes > 0 ? ` • ${pendentes} pendente(s)` : ""}`;
    statusEl.className = online ? "connection-status online" : "connection-status offline";
}

function queueSync(registro) {
    pendingSyncs.push(registro);
    salvarDados();
    atualizarConexaoStatus();
}

async function syncPendingOperations() {
    if (pendingSyncs.length === 0) {
        atualizarConexaoStatus();
        return;
    }

    try {
        const response = await fetch(`${API_BASE_URL}/api/registros/batch`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ registros: pendingSyncs })
        });

        if (!response.ok) throw new Error("Falha ao sincronizar");

        pendingSyncs = [];
        salvarDados();
        atualizarConexaoStatus();
        await carregarTodosRegistrosBanco();
    } catch (erro) {
        console.warn("Não foi possível sincronizar pendências:", erro);
        atualizarConexaoStatus();
    }
}

window.toggleSidebar = function () {
    const sidebar = document.querySelector('.sidebar');
    const overlay = document.getElementById('sidebarOverlay');
    if (!sidebar || !overlay) return;
    sidebar.classList.toggle('open');
    overlay.classList.toggle('active');
};

window.closeSidebar = function () {
    const sidebar = document.querySelector('.sidebar');
    const overlay = document.getElementById('sidebarOverlay');
    if (!sidebar || !overlay) return;
    sidebar.classList.remove('open');
    overlay.classList.remove('active');
};

function getStatus(nome) {
    return registros[currentData]?.[currentTurno]?.[nome] || "sem-registro";
}

function getStatusText(status) {
    const mapa = {
        presente: "Presente",
        falta: "Falta",
        atestado: "Atestado",
        "sem-registro": "Sem registro"
    };
    return mapa[status];
}

function getStatusClasses(status) {
    return `status-badge status-${status}`;
}

function getViveiroFuncionarios(id = currentViveiro) {
    return viveiros[id] ? viveiros[id].employees : [];
}

function isFuncionarioDoViveiro(nome, id = currentViveiro) {
    return getViveiroFuncionarios(id).includes(nome);
}

function getVisibleEmployees(id = currentViveiro) {
    return getViveiroFuncionarios(id)
        .map((nome, index) => ({ nome, index }))
        .filter(({ nome }) => currentFilter === "all" || getStatus(nome) === currentFilter)
        .sort((a, b) => {
            if (currentSort === "status") {
                const orderDiff = STATUS_ORDER[getStatus(a.nome)] - STATUS_ORDER[getStatus(b.nome)];
                return orderDiff || a.nome.localeCompare(b.nome);
            }
            return a.nome.localeCompare(b.nome);
        });
}

window.setStatusFilter = function (filter) {
    currentFilter = filter;
    document.querySelectorAll(".status-filter").forEach(btn => {
        btn.classList.toggle("active", btn.dataset.filter === filter);
    });
    carregarViveiro(currentViveiro);
};

window.setSortMethod = function (method) {
    currentSort = method;
    const sortSelect = document.getElementById("sort-select");
    if (sortSelect) sortSelect.value = method;
    carregarViveiro(currentViveiro);
};

window.limparTurno = function () {
    if (!confirm("Remover todos os registros deste turno e voltar para o status normal?")) return;
    if (!registros[currentData]) registros[currentData] = {};
    registros[currentData][currentTurno] = {};
    salvarDados();
    carregarViveiro(currentViveiro);
    atualizarContadores();
};

// REGISTRAR STATUS
// A função async de status é definida mais abaixo, depois do carregamento remoto.

// CONTADORES
function atualizarContadores() {
    const total = viveiros[1].employees.length + viveiros[2].employees.length;
    let presentes = 0;
    const registrosHoje = registros[currentData]?.[currentTurno] || {};
    Object.values(registrosHoje).forEach(status => {
        if (status === "presente") presentes++;
    });
    let faltasHoje = 0;
    Object.values(registrosHoje).forEach(status => {
        if (status === "falta") faltasHoje++;
    });

    const totalElem = document.getElementById("total-funcionarios");
    const presentesElem = document.getElementById("presentes-hoje");
    const faltasElem = document.getElementById("faltas-mes");
    const frequenciaElem = document.getElementById("frequencia");

    if (totalElem) totalElem.textContent = total;
    if (presentesElem) presentesElem.textContent = presentes;
    if (faltasElem) faltasElem.textContent = faltasHoje;

    const totalViveiro = viveiros[currentViveiro].employees.length;
    const freq = totalViveiro > 0 ? Math.round((presentes / totalViveiro) * 100) : 0;
    if (frequenciaElem) frequenciaElem.textContent = freq + "%";

    const tab1 = document.querySelector('[data-viveiro="1"]');
    const tab2 = document.querySelector('[data-viveiro="2"]');
    if (tab1) tab1.textContent = `🌱 Viveiro 1 (${viveiros[1].employees.length})`;
    if (tab2) tab2.textContent = `🌿 Viveiro 2 (${viveiros[2].employees.length})`;
}

// GESTÃO
window.adicionarFuncionario = function () {
    const nome = prompt("Nome do funcionário:");
    if (!nome) return;
    const formatado = nome.trim().toUpperCase();
    if (viveiros[currentViveiro].employees.includes(formatado)) {
        alert("Funcionário já existe.");
        return;
    }
    viveiros[currentViveiro].employees.push(formatado);
    ordenarFuncionarios();
    salvarDados();
    carregarViveiro(currentViveiro);
};

window.removerFuncionario = function (index) {
    const nome = viveiros[currentViveiro].employees[index];

    if (!confirm(`Remover ${nome}?`)) return;
    viveiros[currentViveiro].employees.splice(index, 1);
    salvarDados();
    carregarViveiro(currentViveiro);
};

window.todosPresentes = async function () {
    const batch = viveiros[currentViveiro].employees.map(nome => ({
        funcionario: nome,
        data: currentData,
        turno: currentTurno,
        status: "presente"
    }));

    if (!registros[currentData]) registros[currentData] = {};
    registros[currentData][currentTurno] = registros[currentData][currentTurno] || {};
    batch.forEach(item => {
        registros[currentData][currentTurno][item.funcionario] = item.status;
    });

    salvarDados();
    carregarViveiro(currentViveiro);
    atualizarContadores();

    try {
        const response = await fetch(`${API_BASE_URL}/api/registros/batch`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ registros: batch })
        });
        if (!response.ok) throw new Error("Falha ao enviar batch");
        await syncPendingOperations();
    } catch (erro) {
        batch.forEach(item => queueSync(item));
        console.warn("Sem conexão para todos presentes, gravando local e pendente.", erro);
    }
};

window.todosFaltaram = async function () {
    const batch = viveiros[currentViveiro].employees.map(nome => ({
        funcionario: nome,
        data: currentData,
        turno: currentTurno,
        status: "falta"
    }));

    if (!registros[currentData]) registros[currentData] = {};
    registros[currentData][currentTurno] = registros[currentData][currentTurno] || {};
    batch.forEach(item => {
        registros[currentData][currentTurno][item.funcionario] = item.status;
    });

    salvarDados();
    carregarViveiro(currentViveiro);
    atualizarContadores();

    try {
        const response = await fetch(`${API_BASE_URL}/api/registros/batch`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ registros: batch })
        });
        if (!response.ok) throw new Error("Falha ao enviar batch");
        await syncPendingOperations();
    } catch (erro) {
        batch.forEach(item => queueSync(item));
        console.warn("Sem conexão para todos faltaram, gravando local e pendente.", erro);
    }
};

window.pesquisarFuncionario = function () {
    const valor = document.getElementById("pesquisa")?.value.toLowerCase() || "";
    document.querySelectorAll(".employee-card").forEach(card => {
        const nome = card.dataset.nome.toLowerCase();
        card.style.display = nome.includes(valor) ? "" : "none";
    });
};

// JUSTIFICATIVAS
window.previewArquivo = function () {
    const input = document.getElementById("just-arquivo");
    const preview = document.getElementById("file-preview");
    if (!input.files[0]) {
        if (preview) preview.style.display = "none";
        return;
    }
    const file = input.files[0];
    if (preview) {
        preview.style.display = "block";
        preview.innerHTML = `<strong>📎 ${file.name}</strong><br>${(file.size / 1024).toFixed(1)} KB`;
    }
};

window.salvarJustificativa = function (nome) {
    const descricao = document.getElementById("just-descricao")?.value;
    if (!descricao || !descricao.trim()) {
        alert("Digite a justificativa.");
        return;
    }
    const id = Date.now().toString();
    const justificativa = {
        id,
        data: new Date().toLocaleDateString("pt-BR"),
        descricao,
        turno: currentTurno
    };
    if (!justificativas[nome]) justificativas[nome] = [];
    justificativas[nome].unshift(justificativa);
    const arquivoInput = document.getElementById("just-arquivo");
    if (arquivoInput && arquivoInput.files && arquivoInput.files[0]) {
        const file = arquivoInput.files[0];
        const reader = new FileReader();
        reader.onload = function (e) {
            if (!arquivosJustificativas[nome]) arquivosJustificativas[nome] = {};
            arquivosJustificativas[nome][id] = { nome: file.name, dados: e.target.result };
            salvarDados();
            fecharJustificativaModal();
            carregarViveiro(currentViveiro);
        };
        reader.readAsDataURL(file);
    } else {
        salvarDados();
        fecharJustificativaModal();
        carregarViveiro(currentViveiro);
    }
};

window.downloadArquivo = function (nome, id, e) {
    e.preventDefault();
    const arq = arquivosJustificativas[nome]?.[id];
    if (!arq) return;
    const a = document.createElement("a");
    a.href = arq.dados;
    a.download = arq.nome;
    a.click();
};

window.openJustificativa = function (nome) {
    const lista = justificativas[nome] || [];
    const body = document.getElementById("justificativaBody");
    if (body) {
        body.innerHTML = `
            <div class="form-group"><label>Descrição:</label><textarea id="just-descricao" rows="3" placeholder="Descreva o motivo..."></textarea></div>
            <div class="form-group"><label>Anexar arquivo:</label><input type="file" id="just-arquivo" onchange="previewArquivo()"><div id="file-preview" class="file-preview"></div></div>
            <button class="btn btn-primary" onclick="salvarJustificativa('${nome}')">Salvar Justificativa</button>
            <hr style="margin: 20px 0;">
            <h3>Histórico</h3>
            ${lista.length === 0 ? "<p>Nenhuma justificativa.</p>" : lista.map(j => `
                <div class="justificativa-item">
                    <strong>${j.data}</strong> - ${j.turno === "manha" ? "Manhã" : "Tarde"}
                    <p>${j.descricao}</p>
                    ${arquivosJustificativas[nome]?.[j.id] ? `<a href="#" onclick="downloadArquivo('${nome}','${j.id}',event)">📥 ${arquivosJustificativas[nome][j.id].nome}</a>` : ""}
                </div>
            `).join("")}
        `;
    }
    const modal = document.getElementById("justificativaModal");
    if (modal) modal.style.display = "flex";
};

window.fecharJustificativaModal = function () {
    const modal = document.getElementById("justificativaModal");
    if (modal) modal.style.display = "none";
};

// HISTÓRICO

async function carregarHistoricoParaRelatorios() {
    await carregarTodosRegistrosBanco();
}

window.exportarHistorico = function () {
    let conteudo = "=== HISTÓRICO ARBORGEN ===\n";
    conteudo += `Exportado em: ${new Date().toLocaleString()}\n\n`;
    const datas = Object.keys(registros).sort();
    const nomesViveiro = new Set(getViveiroFuncionarios(currentViveiro));
    datas.forEach(data => {
        const turnos = registros[data];
        const manhaEntries = turnos.manha ? Object.entries(turnos.manha).filter(([nome]) => nomesViveiro.has(nome)) : [];
        const tardeEntries = turnos.tarde ? Object.entries(turnos.tarde).filter(([nome]) => nomesViveiro.has(nome)) : [];
        if (manhaEntries.length === 0 && tardeEntries.length === 0) return;

        conteudo += `📅 DATA: ${data}\n`;
        if (manhaEntries.length > 0) {
            conteudo += `  🌅 MANHÃ:\n`;
            manhaEntries.forEach(([nome, status]) => {
                conteudo += `    - ${nome}: ${getStatusText(status)}\n`;
            });
        }
        if (tardeEntries.length > 0) {
            conteudo += `  🌇 TARDE:\n`;
            tardeEntries.forEach(([nome, status]) => {
                conteudo += `    - ${nome}: ${getStatusText(status)}\n`;
            });
        }
        conteudo += `\n`;
    });
    const blob = new Blob([conteudo], { type: "text/plain;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `historico_${new Date().toISOString().split('T')[0]}.txt`;
    a.click();
    URL.revokeObjectURL(a.href);
    alert("✅ Histórico exportado!");
};

window.exportarResumo = function () {
    const modalBody = document.getElementById("modalBody");
    if (!modalBody) return;
    const conteudo = modalBody.innerText;
    const blob = new Blob([conteudo], { type: "text/plain;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `resumo_${new Date().toISOString().split('T')[0]}.txt`;
    a.click();
    URL.revokeObjectURL(a.href);
    alert("✅ Resumo exportado!");
};

window.fecharModal = function () {
    const modal = document.getElementById("reportModal");
    if (modal) modal.style.display = "none";
};

// CARD DO FUNCIONÁRIO
function createEmployeeCard(name, index) {
    const status = getStatus(name);
    return `
        <div class="employee-card" data-nome="${name}">
            <div class="employee-info">
                <div class="employee-name">${name}</div>
                <span class="${getStatusClasses(status)}">${getStatusText(status)} <span class="shift-badge ${currentTurno === 'manha' ? 'shift-manha' : 'shift-tarde'}">${currentTurno === 'manha' ? 'Manhã' : 'Tarde'}</span></span>
            </div>
            <div class="employee-actions">
                <button class="btn btn-success btn-action" onclick="registrarStatus('${name}','presente')">Presente</button>
                <button class="btn btn-danger btn-action" onclick="registrarStatus('${name}','falta')">Falta</button>
                <button class="btn btn-warning btn-action" onclick="registrarStatus('${name}','atestado')">Atestado</button>
                <button class="btn btn-neutral btn-action" onclick="resetStatus('${name}')">Normal</button>
                <button class="btn btn-primary btn-action" onclick="openJustificativa('${name}')">Justificar</button>
                <button class="btn btn-danger btn-action" onclick="removerFuncionario(${index})">Excluir</button>
            </div>
        </div>
    `;
}

// CARREGAR VIVEIRO
window.carregarViveiro = function (id) {
    currentViveiro = parseInt(id);
    const viveiro = viveiros[currentViveiro];
    const mainContent = document.getElementById("main-content");
    const visibleEmployees = getVisibleEmployees(currentViveiro);
    const filterLabel = currentFilter === "all" ? "Todos os status" : getStatusText(currentFilter);
    const sortLabel = currentSort === "status" ? "Status" : "Nome";

    if (mainContent) {
        mainContent.innerHTML = `
            <div class="section-header">
                <div>
                    <div class="section-title">${viveiro.name}</div>
                    <div class="section-subtitle">Filtro ativo: <strong>${filterLabel}</strong> · Ordenado por <strong>${sortLabel}</strong></div>
                </div>
                <div class="section-badge">${viveiro.employees.length} funcionários</div>
            </div>
            ${visibleEmployees.length === 0 ? `<div class="empty-state">Nenhum funcionário encontrado para o filtro atual. Ajuste a pesquisa, o filtro de status ou selecione outro turno.</div>` : ``}
            <div class="employee-grid">
                ${visibleEmployees.map(item => createEmployeeCard(item.nome, item.index)).join("")}
            </div>
            <div class="reports-grid">
                <div class="report-card" onclick="verHistorico()">
                    <div class="report-title">Histórico Completo</div>
                    <div class="report-desc">Ver todos os registros por data</div>
                </div>
                <div class="report-card" onclick="verResumo()">
                    <div class="report-title">Resumo do Mês</div>
                    <div class="report-desc">Estatísticas de frequência</div>
                </div>
            </div>
        `;
    }
    atualizarContadores();
    pesquisarFuncionario();
};

// TURNOS E DATA
function selecionarTurno(turno) {
    currentTurno = turno;
    const manhaBtn = document.getElementById("turno-manha");
    const tardeBtn = document.getElementById("turno-tarde");
    if (manhaBtn) manhaBtn.classList.toggle("active", turno === "manha");
    if (tardeBtn) tardeBtn.classList.toggle("active", turno === "tarde");
    carregarViveiro(currentViveiro);
}

function mudarData() {
    const dataSelect = document.getElementById("data-select");
    if (dataSelect) currentData = dataSelect.value;
    carregarViveiro(currentViveiro);
}

// INICIALIZAÇÃO
window.addEventListener("load", async () => {

    const dataSelect = document.getElementById("data-select");
    if (dataSelect) dataSelect.value = currentData;

    carregarDados();

    try {
        await carregarRegistrosBanco();
    } catch (erro) {
        console.error("Erro ao carregar registros do banco:", erro);
    }

    ordenarFuncionarios();

    document.querySelectorAll(".nav-tab").forEach(tab => {
        tab.addEventListener("click", function () {
            document.querySelector(".nav-tab.active")?.classList.remove("active");
            this.classList.add("active");
            carregarViveiro(this.dataset.viveiro);
            if (window.innerWidth <= 768) closeSidebar();
        });
    });

    const manhaBtn = document.getElementById("turno-manha");
    const tardeBtn = document.getElementById("turno-tarde");

    if (manhaBtn) {
        manhaBtn.onclick = () => selecionarTurno("manha");
    }

    if (tardeBtn) {
        tardeBtn.onclick = () => selecionarTurno("tarde");
    }

    const dataSelectEl = document.getElementById("data-select");

    if (dataSelectEl) {
        dataSelectEl.onchange = async () => {
            currentData = dataSelectEl.value;

            try {
                await carregarRegistrosBanco();
            } catch (erro) {
                console.error("Erro ao carregar registros:", erro);
            }

            carregarViveiro(currentViveiro);
        };
    }

    const refreshButton = document.createElement("button");
    refreshButton.className = "btn btn-secondary";
    refreshButton.textContent = "🔄 Atualizar";
    refreshButton.onclick = async () => {
        try {
            await carregarRegistrosBanco();
            carregarViveiro(currentViveiro);
            alert("Dados atualizados.");
        } catch (erro) {
            console.error("Erro ao atualizar registros:", erro);
            alert("Erro ao atualizar registros. Veja o console.");
        }
    };

    const filters = document.querySelector(".filters-container");
    if (filters) {
        filters.appendChild(refreshButton);
        const statusBadge = document.createElement("div");
        statusBadge.id = "connection-status";
        statusBadge.className = "connection-status";
        statusBadge.style.marginLeft = "auto";
        filters.appendChild(statusBadge);
    }

    const sortSelect = document.getElementById("sort-select");
    if (sortSelect) {
        sortSelect.value = currentSort;
    }

    setStatusFilter(currentFilter);

    atualizarConexaoStatus();
    window.addEventListener("online", async () => {
        atualizarConexaoStatus();
        await syncPendingOperations();
    });
    window.addEventListener("offline", atualizarConexaoStatus);

    await syncPendingOperations();
    carregarViveiro(1);

    const reportModal = document.getElementById("reportModal");
    const justModal = document.getElementById("justificativaModal");

    if (reportModal) {
        reportModal.onclick = (e) => {
            if (e.target === reportModal) {
                fecharModal();
            }
        };
    }

    if (justModal) {
        justModal.onclick = (e) => {
            if (e.target === justModal) {
                fecharJustificativaModal();
            }
        };
    }

});

window.verHistorico = async function () {
    await carregarHistoricoParaRelatorios();
    const datas = Object.keys(registros).sort().reverse();
    const modalTitle = document.getElementById("modalTitle");
    const modalBody = document.getElementById("modalBody");

    if (datas.length === 0) {
        if (modalBody) {
            modalBody.innerHTML = `
                <div style="text-align:center; padding:40px;">
                    <p style="font-size: 1.2em;">❌ Nenhum registro encontrado!</p>
                    <p style="margin-top:20px;">Marque algumas presenças/faltas para começar a registrar o histórico.</p>
                </div>
            `;
        }
        if (modalTitle) modalTitle.textContent = "📊 Histórico de Registros";
        const modal = document.getElementById("reportModal");
        if (modal) modal.style.display = "flex";
        return;
    }

    const nomesViveiro = new Set(getViveiroFuncionarios(currentViveiro));
    let totalDias = 0;
    let html = `<h3>📋 Histórico Completo</h3>
                <p>Total de <strong>${totalDias}</strong> dias com registros</p><br>`;

    const itens = [];
    datas.forEach(data => {
        const turnos = registros[data];
        let temRegistro = false;
        let htmlData = `<div class="historico-item"><div class="historico-data">📅 ${data}</div>`;

        if (turnos.manha) {
            const manhaEntries = Object.entries(turnos.manha).filter(([nome]) => nomesViveiro.has(nome));
            if (manhaEntries.length > 0) {
                temRegistro = true;
                htmlData += `<div class="historico-turno"><strong>🌅 Manhã:</strong><ul class="historico-lista">`;
                manhaEntries.forEach(([nome, status]) => {
                    htmlData += `<li>${nome}: ${getStatusText(status)}</li>`;
                });
                htmlData += `</ul></div>`;
            }
        }

        if (turnos.tarde) {
            const tardeEntries = Object.entries(turnos.tarde).filter(([nome]) => nomesViveiro.has(nome));
            if (tardeEntries.length > 0) {
                temRegistro = true;
                htmlData += `<div class="historico-turno"><strong>🌇 Tarde:</strong><ul class="historico-lista">`;
                tardeEntries.forEach(([nome, status]) => {
                    htmlData += `<li>${nome}: ${getStatusText(status)}</li>`;
                });
                htmlData += `</ul></div>`;
            }
        }

        htmlData += `</div>`;
        if (temRegistro) {
            totalDias++;
            itens.push(htmlData);
        }
    });

    if (totalDias === 0) {
        html = `
            <div style="text-align:center; padding:40px;">
                <p style="font-size: 1.2em;">❌ Nenhum registro encontrado para ${viveiros[currentViveiro].name}!</p>
                <p style="margin-top:20px;">Mude a data ou o turno, ou registre algum ponto neste viveiro para ver o histórico.</p>
            </div>`;
    } else {
        html = `<h3>📋 Histórico Completo</h3>
                <p>Total de <strong>${totalDias}</strong> dias com registros</p><br>`;
        html += itens.join("");
        html += `<br><button class="btn btn-success" onclick="exportarHistorico()" style="width:100%;">📥 Exportar Histórico (TXT)</button>`;
    }

    if (modalTitle) modalTitle.textContent = "📊 Histórico de Registros";
    if (modalBody) modalBody.innerHTML = html;
    const modal = document.getElementById("reportModal");
    if (modal) modal.style.display = "flex";
};

window.verResumo = async function () {
    await carregarHistoricoParaRelatorios();
    const hoje = new Date();
    const mesAtual = (hoje.getMonth() + 1).toString().padStart(2, '0');
    const anoAtual = hoje.getFullYear();
    const nomeMes = hoje.toLocaleString('pt-BR', { month: 'long' });

    const registrosMes = Object.entries(registros)
        .filter(([data]) => data.startsWith(`${anoAtual}-${mesAtual}`));

    const modalTitle = document.getElementById("modalTitle");
    const modalBody = document.getElementById("modalBody");

    if (registrosMes.length === 0) {
        if (modalBody) {
            modalBody.innerHTML = `
                <div style="text-align:center; padding:40px;">
                    <p style="font-size: 1.2em;">❌ Nenhum registro encontrado para ${nomeMes}/${anoAtual}!</p>
                </div>
            `;
        }
        if (modalTitle) modalTitle.textContent = `📊 Resumo - ${nomeMes}/${anoAtual}`;
        const modal = document.getElementById("reportModal");
        if (modal) modal.style.display = "flex";
        return;
    }

    const nomesViveiro = new Set(getViveiroFuncionarios(currentViveiro));
    const estatisticas = {};
    let totalDias = 0;

    registrosMes.forEach(([data, turnos]) => {
        let temRegistro = false;
        ["manha", "tarde"].forEach(turno => {
            if (turnos[turno]) {
                Object.entries(turnos[turno]).forEach(([nome, status]) => {
                    if (!nomesViveiro.has(nome)) return;
                    temRegistro = true;
                    if (!estatisticas[nome]) {
                        estatisticas[nome] = { presente: 0, falta: 0, atestado: 0, total: 0 };
                    }
                    estatisticas[nome][status]++;
                    estatisticas[nome].total++;
                });
            }
        });
        if (temRegistro) totalDias++;
    });

    let html;
    if (Object.keys(estatisticas).length === 0) {
        html = `
            <div style="text-align:center; padding:40px;">
                <p style="font-size: 1.2em;">❌ Nenhum registro encontrado para ${nomeMes}/${anoAtual} neste viveiro.</p>
                <p style="margin-top:20px;">Registre algumas presenças ou faltas no viveiro atual para ver o resumo.</p>
            </div>`;
    } else {
        html = `<h3>📊 Resumo de ${nomeMes}/${anoAtual}</h3>
                <p>Total de <strong>${totalDias}</strong> dias com registros</p><br>
                <table class="resumo-table">
                    <thead><tr><th>Funcionário</th><th style="text-align:center">✅</th><th style="text-align:center">❌</th><th style="text-align:center">📋</th><th style="text-align:center">%</th></tr></thead>
                    <tbody>`;

        Object.entries(estatisticas).sort((a, b) => a[0].localeCompare(b[0])).forEach(([nome, stats]) => {
            const percentual = stats.total > 0 ? Math.round((stats.presente / stats.total) * 100) : 0;
            let cor = percentual >= 70 ? '#10b981' : (percentual >= 50 ? '#f59e0b' : '#ef4444');
            html += `<tr>
                    <td>${nome}</td>
                    <td style="text-align:center; color:#10b981;">${stats.presente}</td>
                    <td style="text-align:center; color:#ef4444;">${stats.falta}</td>
                    <td style="text-align:center; color:#f59e0b;">${stats.atestado}</td>
                    <td style="text-align:center; font-weight:bold; color:${cor};">${percentual}%</td>
                  </tr>`;
        });

        html += `</tbody></table><br><button class="btn btn-success" onclick="exportarResumo()" style="width:100%;">📥 Exportar Resumo</button>`;
    }

    if (modalTitle) modalTitle.textContent = `📊 Resumo - ${nomeMes}/${anoAtual}`;
    if (modalBody) modalBody.innerHTML = html;
    const modal = document.getElementById("reportModal");
    if (modal) modal.style.display = "flex";
};

async function carregarRegistrosBanco() {
    try {
        const response = await fetch(
            `${API_BASE_URL}/api/registros/${currentData}/${currentTurno}`
        );

        if (!response.ok) throw new Error("Falha na resposta do servidor");
        const dados = await response.json();

        if (!registros[currentData]) {
            registros[currentData] = {};
        }

        registros[currentData][currentTurno] = {};

        dados.forEach(registro => {
            registros[currentData][currentTurno][registro.funcionario] =
                registro.status;
        });
        salvarDados();
    } catch (erro) {
        console.warn("Não foi possível carregar registros do servidor, usando dados locais:", erro);
        if (!registros[currentData]) registros[currentData] = {};
        if (!registros[currentData][currentTurno]) registros[currentData][currentTurno] = {};
    }
}

async function carregarTodosRegistrosBanco() {
    try {
        const response = await fetch(`${API_BASE_URL}/api/registros`);
        if (!response.ok) throw new Error("Falha na resposta do servidor");
        const dados = await response.json();

        registros = {};

        dados.forEach(registro => {
            if (!registros[registro.data]) registros[registro.data] = {};
            if (!registros[registro.data][registro.turno]) registros[registro.data][registro.turno] = {};
            registros[registro.data][registro.turno][registro.funcionario] = registro.status;
        });
        salvarDados();
    } catch (erro) {
        console.warn("Não foi possível carregar todos os registros do servidor, usando dados locais:", erro);
    }
}

window.registrarStatus = async function (nome, status) {
    if (!registros[currentData]) registros[currentData] = {};
    if (!registros[currentData][currentTurno])
        registros[currentData][currentTurno] = {};

    registros[currentData][currentTurno][nome] = status;
    salvarDados();
    carregarViveiro(currentViveiro);
    atualizarContadores();

    const registro = {
        funcionario: nome,
        data: currentData,
        turno: currentTurno,
        status: status
    };

    try {
        const response = await fetch(`${API_BASE_URL}/api/registros`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(registro)
        });

        if (!response.ok) throw new Error("Falha ao enviar registro");
        await syncPendingOperations();
    } catch (erro) {
        queueSync(registro);
        console.warn("Sem conexão, registro salvo local e pendente.", erro);
    }
};

window.resetStatus = async function (nome) {
    await registrarStatus(nome, "sem-registro");
};