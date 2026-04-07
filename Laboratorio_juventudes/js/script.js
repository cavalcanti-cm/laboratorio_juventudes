/* =========================
   BANCO DE DADOS
========================= */
let usuarios = JSON.parse(localStorage.getItem("usuarios")) || [];
let empresas = JSON.parse(localStorage.getItem("empresas")) || [];
let vagas = JSON.parse(localStorage.getItem("vagas")) || [];
let candidaturas = JSON.parse(localStorage.getItem("candidaturas")) || [];
let favoritos = JSON.parse(localStorage.getItem("favoritos")) || [];
let denuncias = JSON.parse(localStorage.getItem("denuncias")) || [];

/* =========================
   LOGIN
========================= */
function loginUsuario() {
  const telefone = document.getElementById("telefone")?.value;
  const senha = document.getElementById("senha")?.value;

  const usuario = usuarios.find(u =>
    u.telefone === telefone && u.senha === senha
  );

  if (usuario) {
    localStorage.setItem("telefoneUsuario", telefone);
    window.location.href = "../index.html";
  } else {
    alert("Usuário não encontrado!");
  }
}

function loginEmpresa() {
  const email = document.querySelector('input[type="email"]')?.value;
  const senha = document.querySelector('input[type="password"]')?.value;

  const empresa = empresas.find(e =>
    e.email === email && e.senha === senha
  );

  if (empresa) {
    localStorage.setItem("empresaLogada", email);
    window.location.href = "painel-empresa.html";
  } else {
    alert("Erro no login!");
  }
}

/* =========================
   CRIAR VAGA
========================= */
function criarVaga() {
  const titulo = document.getElementById("titulo").value;
  const local = document.getElementById("local").value;
  const salario = document.getElementById("salario").value;
  const empresa = localStorage.getItem("empresaLogada");

  vagas.push({
    id: Date.now(),
    titulo,
    local,
    salario,
    empresa
  });

  localStorage.setItem("vagas", JSON.stringify(vagas));
  alert("Vaga criada!");
  carregarVagas();
}

/* =========================
   EDITAR VAGA
========================= */
function editarVaga(id) {
  const vaga = vagas.find(v => v.id === id);

  const novoTitulo = prompt("Novo título:", vaga.titulo);
  const novoLocal = prompt("Novo local:", vaga.local);
  const novoSalario = prompt("Novo salário:", vaga.salario);

  vaga.titulo = novoTitulo;
  vaga.local = novoLocal;
  vaga.salario = novoSalario;

  localStorage.setItem("vagas", JSON.stringify(vagas));
  carregarVagas();
}

/* =========================
   EXCLUIR VAGA
========================= */
function excluirVaga(id) {
  vagas = vagas.filter(v => v.id !== id);
  localStorage.setItem("vagas", JSON.stringify(vagas));
  carregarVagas();
}

/* =========================
   CANDIDATAR
========================= */
function candidatar(idVaga) {
  const usuario = localStorage.getItem("telefoneUsuario");

  if (!usuario) return alert("Faça login!");

  const existe = candidaturas.find(c => c.idVaga === idVaga && c.usuario === usuario);

  if (existe) {
    alert("Você já se candidatou!");
    return;
  }

  candidaturas.push({ idVaga, usuario });

  localStorage.setItem("candidaturas", JSON.stringify(candidaturas));
  alert("Candidatura enviada!");
}

/* =========================
   FAVORITAR ❤️
========================= */
function favoritar(idVaga) {
  const usuario = localStorage.getItem("telefoneUsuario");
  if (!usuario) return alert("Faça login!");

  const existe = favoritos.find(f => f.idVaga === idVaga && f.usuario === usuario);

  if (existe) {
    favoritos = favoritos.filter(f => !(f.idVaga === idVaga && f.usuario === usuario));
    alert("Removido dos favoritos");
  } else {
    favoritos.push({ idVaga, usuario });
    alert("Adicionado aos favoritos ❤️");
  }

  localStorage.setItem("favoritos", JSON.stringify(favoritos));
  carregarVagas();
}

/* =========================
   LISTAR VAGAS
========================= */
function carregarVagas(lista = vagas) {
  const container = document.getElementById("lista-vagas");
  if (!container) return;

  const usuario = localStorage.getItem("telefoneUsuario");

  container.innerHTML = "";

  lista.forEach((v, index) => {

    const ehFavorito = favoritos.find(f => f.idVaga === v.id && f.usuario === usuario);

    const div = document.createElement("div");
    div.classList.add("card");

    div.innerHTML = `
      <div onclick="abrirDetalhes(${v.id})" style="cursor:pointer;">

        <div class="card-top">
          <img src="https://cdn-icons-png.flaticon.com/512/3135/3135715.png">
          <h3>${v.titulo} ${index < 3 ? '<span class="badge">Nova</span>' : ''}</h3>
        </div>

        <p>📍 ${v.local}</p>
        <p><strong>💰 R$ ${v.salario}</strong></p>
      </div>

      <button class="btn-candidatar" onclick="candidatar(${v.id})">
        Candidatar
      </button>

      <button class="btn-fav" onclick="favoritar(${v.id})">
        ${ehFavorito ? "❤️" : "🤍"}
      </button>
    `;

    container.appendChild(div);
  });
}

/* =========================
   DETALHES (MODAL)
========================= */
function abrirDetalhes(id) {
  const vaga = vagas.find(v => v.id === id);
  if (!vaga) return;

  const modal = document.getElementById("modal-vaga");
  const conteudo = document.getElementById("modal-conteudo");

  conteudo.innerHTML = `
    <div class="modal-header">
      <h2>${vaga.titulo}</h2>
      <span class="fechar-x" onclick="fecharModal()">×</span>
    </div>

    <div class="modal-body">
      <img class="modal-img" src="https://cdn-icons-png.flaticon.com/512/3135/3135715.png">

      <p><strong>🏢 Empresa:</strong> ${vaga.empresa || "Não informada"}</p>
      <p><strong>📍 Local:</strong> ${vaga.local}</p>
      <p><strong>💰 Salário:</strong> R$ ${vaga.salario}</p>

      <div class="descricao">
        <strong>📄 Descrição:</strong>
        <p>
        Essa é uma excelente oportunidade para mulheres que buscam independência financeira.
        Ambiente acolhedor, seguro e com chances de crescimento profissional.
        </p>
      </div>
    </div>

    <div class="modal-footer">
      <button class="btn-candidatar" onclick="candidatar(${vaga.id})">
        🚀 Candidatar-se
      </button>
    </div>
  `;

  modal.style.display = "flex";
}

function fecharModal() {
  document.getElementById("modal-vaga").style.display = "none";
}

/* =========================
   FILTRO
========================= */
function filtrarVagas() {
  const texto = document.getElementById("busca")?.value.toLowerCase() || "";
  const cidade = document.getElementById("filtro-cidade")?.value || "";

  const filtradas = vagas.filter(v =>
    v.titulo.toLowerCase().includes(texto) &&
    (cidade === "" || v.local === cidade)
  );

  carregarVagas(filtradas);
}

/* =========================
   FAVORITOS PAGE
========================= */
function carregarFavoritos() {
  const container = document.getElementById("minhas-vagas");
  if (!container) return;

  const usuario = localStorage.getItem("telefoneUsuario");

  const minhas = favoritos.filter(f => f.usuario === usuario);

  container.innerHTML = "";

  minhas.forEach(f => {
    const vaga = vagas.find(v => v.id === f.idVaga);
    if (!vaga) return;

    container.innerHTML += `
      <div class="card">
        <h3>${vaga.titulo}</h3>
        <p>${vaga.local}</p>
        <p><strong>R$ ${vaga.salario}</strong></p>
      </div>
    `;
  });
}

/* =========================
   DADOS INICIAIS (20 vagas)
========================= */
if (vagas.length === 0) {
  vagas = [
    { id: 1, titulo: "Auxiliar Administrativo", local: "Maceió", salario: 1500, empresa: "Empresa A" },
    { id: 2, titulo: "Recepcionista", local: "Arapiraca", salario: 1400, empresa: "Clínica Vida" },
    { id: 3, titulo: "Atendente", local: "Maceió", salario: 1300, empresa: "Loja Center" },
    { id: 4, titulo: "Operadora de Caixa", local: "Rio Largo", salario: 1320, empresa: "Supermercado Bom" },
    { id: 5, titulo: "Secretária", local: "Maceió", salario: 1600, empresa: "Escritório Alfa" },
    { id: 6, titulo: "Auxiliar de Limpeza", local: "Arapiraca", salario: 1200, empresa: "Empresa Clean" },
    { id: 7, titulo: "Vendedora", local: "Maceió", salario: 1450, empresa: "Moda Store" },
    { id: 8, titulo: "Suporte de TI", local: "Maceió", salario: 2000, empresa: "Tech Info" },
    { id: 9, titulo: "Cuidadora", local: "Rio Largo", salario: 1500, empresa: "Lar Feliz" },
    { id: 10, titulo: "Babá", local: "Maceió", salario: 1300, empresa: "Família Silva" },
    { id: 11, titulo: "Auxiliar de Cozinha", local: "Arapiraca", salario: 1250, empresa: "Restaurante Sabor" },
    { id: 12, titulo: "Costureira", local: "Maceió", salario: 1400, empresa: "Confecção Bella" },
    { id: 13, titulo: "Estoquista", local: "Maceió", salario: 1350, empresa: "Loja Mix" },
    { id: 14, titulo: "Telemarketing", local: "Arapiraca", salario: 1320, empresa: "Call Center" },
    { id: 15, titulo: "Manicure", local: "Maceió", salario: 1200, empresa: "Salão Glamour" },
    { id: 16, titulo: "Depiladora", local: "Maceió", salario: 1250, empresa: "Beleza Pura" },
    { id: 17, titulo: "Cuidadora de Idosos", local: "Rio Largo", salario: 1500, empresa: "Vida Plena" },
    { id: 18, titulo: "Auxiliar Escolar", local: "Maceió", salario: 1400, empresa: "Escola Futuro" },
    { id: 19, titulo: "Vendedora Online", local: "Remoto", salario: 1600, empresa: "Shop Digital" },
    { id: 20, titulo: "Assistente Financeiro", local: "Maceió", salario: 1800, empresa: "Empresa Beta" }
  ];

  localStorage.setItem("vagas", JSON.stringify(vagas));
}



/* =========================
   PERFIL
========================= */
function carregarPerfil() {
  const nome = document.getElementById("nome");
  const tel = document.getElementById("tel");

  const usuario = localStorage.getItem("telefoneUsuario");

  if (usuario && nome) {
    nome.innerText = "Usuário";
    tel.innerText = usuario;
  }
}


function cadastrarUsuario() {
  const telefone = document.getElementById("telefone")?.value;
  const senha = document.getElementById("senha")?.value;

  if (!telefone || !senha) {
    alert("Preencha tudo!");
    return;
  }

  const existe = usuarios.find(u => u.telefone === telefone);

  if (existe) {
    alert("Usuário já existe!");
    return;
  }

  usuarios.push({ telefone, senha });

  localStorage.setItem("usuarios", JSON.stringify(usuarios));

  alert("Cadastro realizado!");
  window.location.href = "login-usuario.html";
}

function cadastrarEmpresa() {
  const email = document.getElementById("email")?.value;
  const senha = document.getElementById("senha")?.value;

  if (!email || !senha) {
    alert("Preencha tudo!");
    return;
  }

  empresas.push({ email, senha });

  localStorage.setItem("empresas", JSON.stringify(empresas));

  alert("Empresa cadastrada!");
}

function enviarDenuncia() {
  const descricao = document.getElementById("descricao")?.value;
  const resultado = document.getElementById("resultado-denuncia");

  if (!descricao) {
    mostrarMensagem("Descreva a denúncia!", "erro");
    return;
  }

  if (!localSelecionado) {
    mostrarMensagem("Selecione o local no mapa!", "erro");
    return;
  }

  const protocolo = "DEN" + Date.now();

  denuncias.push({
    protocolo,
    descricao,
    status: "Recebida",
    data: new Date().toLocaleString()
  });

  localStorage.setItem("denuncias", JSON.stringify(denuncias));

  // MOSTRA BONITO NA TELA
  resultado.innerHTML = `
    <div class="protocolo-box">
      <h3>✅ Denúncia enviada!</h3>
      
      <p><strong>Protocolo:</strong></p>
      <div class="protocolo-codigo">${protocolo}</div>

      <p>Status: Recebida</p>
      <p>Data: ${new Date().toLocaleString()}</p>

      <small>Guarde esse código para acompanhar sua denúncia</small>
    </div>
  `;

  // limpa campo
  document.getElementById("descricao").value = "";
}

function mostrarMensagem(texto, tipo) {
  const resultado = document.getElementById("resultado-denuncia");

  resultado.innerHTML = `
    <div class="msg ${tipo}">
      ${texto}
    </div>
  `;
}

function initMapaDenuncia() {
  mapa = L.map("mapa").setView([-9.66, -35.73], 13);

  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png").addTo(mapa);

  mapa.on("click", function (e) {
    localSelecionado = e.latlng;

    L.marker([e.latlng.lat, e.latlng.lng]).addTo(mapa)
      .bindPopup("Local da denúncia")
      .openPopup();
  });
}

function protegerPaginaUsuario() {
  const usuario = localStorage.getItem("telefoneUsuario");

  if (!usuario) {
    alert("Você precisa estar logado!");
    window.location.href = "login-usuario.html";
  }
}

function protegerPaginaEmpresa() {
  const empresa = localStorage.getItem("empresaLogada");

  if (!empresa) {
    alert("Login necessário!");
    window.location.href = "login-empresa.html";
  }
}


/* =========================
   CURSOS
========================= */

let cursos = [
  { id:1, nome:"Informática Básica", area:"Tecnologia", carga:"40h", empresa:"Senai" },
  { id:2, nome:"Excel Avançado", area:"Administração", carga:"30h", empresa:"Senac" },
  { id:3, nome:"Enfermagem Básica", area:"Saúde", carga:"60h", empresa:"Instituto Vida" },
  { id:4, nome:"Atendimento ao Cliente", area:"Serviços", carga:"20h", empresa:"Sebrae" },
  { id:5, nome:"Empreendedorismo Feminino", area:"Negócios", carga:"25h", empresa:"Sebrae" },
  { id:6, nome:"Marketing Digital", area:"Tecnologia", carga:"35h", empresa:"Google" },
  { id:7, nome:"Design Gráfico", area:"Tecnologia", carga:"45h", empresa:"Adobe" },
  { id:8, nome:"Auxiliar Administrativo", area:"Administração", carga:"50h", empresa:"Senac" }
];

/* LISTAR CURSOS */
function carregarCursos(lista = cursos) {
  const container = document.getElementById("listaCursos");
  if (!container) return;

  container.innerHTML = "";

  lista.forEach((c, index) => {
    const div = document.createElement("div");
    div.classList.add("card");

    div.innerHTML = `
      <div onclick="abrirCurso(${c.id})" style="cursor:pointer;">

        <div class="card-top">
          <img src="https://cdn-icons-png.flaticon.com/512/3135/3135755.png">
          <h3>${c.nome} ${index < 2 ? '<span class="badge">Novo</span>' : ''}</h3>
        </div>

        <p>📚 ${c.area}</p>
        <p>⏱ ${c.carga}</p>
      </div>

      <button class="btn-candidatar" onclick="inscreverCurso(${c.id})">
        Inscrever-se
      </button>
    `;

    container.appendChild(div);
  });
}

/* DETALHES (MODAL) */
function abrirCurso(id) {
  const curso = cursos.find(c => c.id === id);
  if (!curso) return;

  const modal = document.getElementById("modal-curso");
  const conteudo = document.getElementById("modal-conteudo-curso");

  conteudo.innerHTML = `
    <h2>${curso.nome}</h2>

    <p><strong>🏢 Instituição:</strong> ${curso.empresa}</p>
    <p><strong>📚 Área:</strong> ${curso.area}</p>
    <p><strong>⏱ Carga horária:</strong> ${curso.carga}</p>

    <p><strong>📄 Descrição:</strong><br>
    Curso voltado para capacitação profissional de mulheres que desejam
    melhorar suas oportunidades no mercado de trabalho.
    </p>

    <button class="btn-candidatar" onclick="inscreverCurso(${curso.id})">
      Inscrever-se
    </button>

    <button class="btn-fechar" onclick="fecharModalCurso()">
      Fechar
    </button>
  `;

  modal.style.display = "flex";
}

function fecharModalCurso() {
  document.getElementById("modal-curso").style.display = "none";
}

/* INSCRIÇÃO */
function inscreverCurso(id) {
  alert("Inscrição realizada com sucesso! 🎓");
}

/* BUSCA */
function filtrarCursos() {
  const texto = document.getElementById("busca-curso").value.toLowerCase();

  const filtrados = cursos.filter(c =>
    c.nome.toLowerCase().includes(texto)
  );

  carregarCursos(filtrados);
}

/* EVENTO DE BUSCA */
const inputCurso = document.getElementById("busca-curso");
if (inputCurso) {
  inputCurso.addEventListener("input", filtrarCursos);
}

/* INICIAR */
carregarCursos();

/* =========================
   CRECHES
========================= */

let creches = [
  { id:1, nome:"Creche Esperança", bairro:"Centro", vagas:50 },
  { id:2, nome:"Pequenos Sonhos", bairro:"Jardim", vagas:30 },
  { id:3, nome:"Caminho Feliz", bairro:"Nova Vida", vagas:40 },
  { id:4, nome:"Mundo Encantado", bairro:"Centro", vagas:35 },
  { id:5, nome:"Sementes do Amanhã", bairro:"Arapiraca", vagas:25 }
];

/* LISTAR */
function carregarCreches(lista = creches) {
  const container = document.getElementById("listaCreches");
  if (!container) return;

  container.innerHTML = "";

  lista.forEach((c, index) => {
    container.innerHTML += `
      <div class="card">

        <div onclick="abrirCreche(${c.id})" style="cursor:pointer;">
          <div class="card-top">
            <img src="https://cdn-icons-png.flaticon.com/512/4320/4320337.png">
            <h3>${c.nome} ${index < 2 ? '<span class="badge">Nova</span>' : ''}</h3>
          </div>

          <p>📍 ${c.bairro}</p>
          <p>👶 ${c.vagas} vagas disponíveis</p>
        </div>

        <button class="btn-candidatar" onclick="solicitarVaga(${c.id})">
          Solicitar vaga
        </button>

      </div>
    `;
  });
}

/* MODAL */
function abrirCreche(id) {
  const c = creches.find(x => x.id === id);
  if (!c) return;

  const modal = document.getElementById("modal-creche");
  const conteudo = document.getElementById("modal-conteudo-creche");

  conteudo.innerHTML = `
    <h2>${c.nome}</h2>

    <p><strong>📍 Bairro:</strong> ${c.bairro}</p>
    <p><strong>👶 Vagas:</strong> ${c.vagas}</p>

    <p><strong>📄 Descrição:</strong><br>
    Ambiente seguro, acolhedor e com profissionais qualificados para cuidar das crianças.
    </p>

    <button class="btn-candidatar" onclick="solicitarVaga(${c.id})">
      Solicitar vaga
    </button>

    <button class="btn-fechar" onclick="fecharModalCreche()">
      Fechar
    </button>
  `;

  modal.style.display = "flex";
}

function fecharModalCreche() {
  document.getElementById("modal-creche").style.display = "none";
}

/* SOLICITAR */
function solicitarVaga(id) {
  alert("Solicitação enviada! 👶");
}

/* BUSCA */
function filtrarCreches() {
  const texto = document.getElementById("busca-creche").value.toLowerCase();

  const filtradas = creches.filter(c =>
    c.nome.toLowerCase().includes(texto)
  );

  carregarCreches(filtradas);
}

/* EVENTO */
const inputCreche = document.getElementById("busca-creche");
if (inputCreche) {
  inputCreche.addEventListener("input", filtrarCreches);
}

window.onload = function () {

  // =========================
  // VAGAS
  // =========================
  if (document.getElementById("lista-vagas")) {
    carregarVagas();
  }

  // =========================
  // FAVORITOS
  // =========================
  if (document.getElementById("minhas-vagas")) {
    carregarFavoritos();
  }

  // =========================
  // CANDIDATURAS
  // =========================
  if (document.getElementById("minhas")) {
    minhasCandidaturas();
  }

  // =========================
  // PERFIL
  // =========================
  if (document.getElementById("nome")) {
    carregarPerfil();
  }

  // =========================
  // CURSOS
  // =========================
  if (document.getElementById("listaCursos")) {
    carregarCursos();
  }

  const inputCurso = document.getElementById("busca-curso");
  if (inputCurso) {
    inputCurso.addEventListener("input", filtrarCursos);
  }

  // =========================
  // CRECHES
  // =========================
  if (document.getElementById("listaCreches")) {
    carregarCreches();
  }

  const inputCreche = document.getElementById("busca-creche");
  if (inputCreche) {
    inputCreche.addEventListener("input", filtrarCreches);
  }

};

let minhaLocalizacao = null;

function usarMinhaLocalizacao() {
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(pos => {
      const lat = pos.coords.latitude;
      const lng = pos.coords.longitude;

      minhaLocalizacao = [lat, lng];

      map.setView(minhaLocalizacao, 14);

      L.marker(minhaLocalizacao)
        .addTo(map)
        .bindPopup("📍 Você está aqui")
        .openPopup();

      calcularDistancias();
    });
  } else {
    alert("Geolocalização não suportada");
  }
}