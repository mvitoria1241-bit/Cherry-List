[script.js](https://github.com/user-attachments/files/36520057/script.js)

// ========================================
// 1. ELEMENTOS DO HTML
// ========================================

const formulario = document.getElementById("form-tarefa");
const campoTarefa = document.getElementById("campo-tarefa");
const listaTarefas = document.getElementById("lista-tarefas");
const mensagemVazia = document.getElementById("mensagem-vazia");

const contadorTarefas = document.getElementById("contador-tarefas");
const contadorConcluidas = document.getElementById("contador-concluidas");
const barraProgresso = document.getElementById("progresso");

const botoesFiltro = document.querySelectorAll(".filtro");


// ========================================
// 2. DADOS E FILTROS
// ========================================

let tarefas = JSON.parse(localStorage.getItem("cherryTarefas")) || [];

let filtroAtual = "todas";


// ========================================
// 3. SALVAR TAREFAS
// ========================================

function salvarTarefas() {
    localStorage.setItem("cherryTarefas", JSON.stringify(tarefas));
}


// ========================================
// 4. ATUALIZAR RESUMO
// ========================================

function atualizarResumo() {

    const total = tarefas.length;

    const concluidas = tarefas.filter(function(tarefa) {
        return tarefa.concluida;
    }).length;

    contadorTarefas.textContent =
        total === 1 ? "1 tarefa" : `${total} tarefas`;

    contadorConcluidas.textContent =
        `${concluidas} concluídas`;

    const porcentagem = total === 0
        ? 0
        : (concluidas / total) * 100;

    barraProgresso.style.width = `${porcentagem}%`;
}


// ========================================
// 5. CRIAR CAMPO DE EDIÇÃO
// ========================================

function editarTarefa(tarefa, item, texto) {

    const campoEdicao = document.createElement("input");

    campoEdicao.type = "text";
    campoEdicao.value = tarefa.texto;
    campoEdicao.maxLength = 120;
    campoEdicao.classList.add("campo-edicao");

    // Substituir o texto pelo campo de edição

    item.replaceChild(campoEdicao, texto);

    campoEdicao.focus();
    campoEdicao.select();

    // Salvar a edição

    function salvarEdicao() {

        const novoTexto = campoEdicao.value.trim();

        if (novoTexto === "") {
            campoEdicao.focus();
            return;
        }

        tarefa.texto = novoTexto;

        salvarTarefas();
        renderizarTarefas();
    }

    // Salvar ao pressionar Enter

    campoEdicao.addEventListener("keydown", function(event) {

        if (event.key === "Enter") {
            event.preventDefault();
            salvarEdicao();
        }

        // Cancelar ao pressionar Escape

        if (event.key === "Escape") {
            renderizarTarefas();
        }
    });

    // Salvar também ao clicar fora do campo

    campoEdicao.addEventListener("blur", function() {
        salvarEdicao();
    });
}


// ========================================
// 6. MOSTRAR TAREFAS NA TELA
// ========================================

function renderizarTarefas() {

    listaTarefas.innerHTML = "";

    let tarefasFiltradas = tarefas;

    if (filtroAtual === "pendentes") {
        tarefasFiltradas = tarefas.filter(function(tarefa) {
            return !tarefa.concluida;
        });
    }

    if (filtroAtual === "concluidas") {
        tarefasFiltradas = tarefas.filter(function(tarefa) {
            return tarefa.concluida;
        });
    }

    tarefasFiltradas.forEach(function(tarefa) {

        // Criar item da lista

        const item = document.createElement("li");
        item.classList.add("tarefa-item");

        if (tarefa.concluida) {
            item.classList.add("concluida");
        }

        // Criar texto

        const texto = document.createElement("span");
        texto.textContent = tarefa.texto;

        // Botão editar

        const botaoEditar = document.createElement("button");
        botaoEditar.textContent = "Editar";
        botaoEditar.type = "button";
        botaoEditar.classList.add("botao-editar");

        botaoEditar.addEventListener("click", function() {
            editarTarefa(tarefa, item, texto);
        });

        // Botão concluir

        const botaoConcluir = document.createElement("button");

        botaoConcluir.textContent = tarefa.concluida
            ? "Desfazer"
            : "Concluir";

        botaoConcluir.type = "button";
        botaoConcluir.classList.add("botao-concluir");

        botaoConcluir.addEventListener("click", function() {

            tarefa.concluida = !tarefa.concluida;

            salvarTarefas();
            renderizarTarefas();
        });

        // Botão excluir

        const botaoExcluir = document.createElement("button");

        botaoExcluir.textContent = "Excluir";
        botaoExcluir.type = "button";
        botaoExcluir.classList.add("botao-excluir");

        botaoExcluir.addEventListener("click", function() {

            tarefas = tarefas.filter(function(itemTarefa) {
                return itemTarefa.id !== tarefa.id;
            });

            salvarTarefas();
            renderizarTarefas();
        });

        // Organizar elementos

        item.appendChild(texto);
        item.appendChild(botaoEditar);
        item.appendChild(botaoConcluir);
        item.appendChild(botaoExcluir);

        listaTarefas.appendChild(item);
    });

    // Mensagem de lista vazia

    if (tarefasFiltradas.length === 0) {

        mensagemVazia.style.display = "block";

        if (filtroAtual === "pendentes" && tarefas.length > 0) {
            mensagemVazia.textContent =
                "Não há tarefas pendentes. Tudo em dia! 🍒";
        } else if (filtroAtual === "concluidas" && tarefas.length > 0) {
            mensagemVazia.textContent =
                "Você ainda não concluiu nenhuma tarefa.";
        } else {
            mensagemVazia.textContent =
                "Sua lista está vazia. Que tal adicionar uma tarefa? 🍒";
        }

    } else {
        mensagemVazia.style.display = "none";
    }

    atualizarResumo();
}


// ========================================
// 7. ADICIONAR TAREFA
// ========================================

formulario.addEventListener("submit", function(event) {

    event.preventDefault();

    const textoTarefa = campoTarefa.value.trim();

    if (textoTarefa === "") {
        campoTarefa.focus();
        return;
    }

    const novaTarefa = {
        id: Date.now().toString() + Math.random().toString(16).slice(2),
        texto: textoTarefa,
        concluida: false
    };

    tarefas.push(novaTarefa);

    salvarTarefas();

    filtroAtual = "todas";
    atualizarBotoesFiltro();

    renderizarTarefas();

    campoTarefa.value = "";
    campoTarefa.focus();
});


// ========================================
// 8. FILTROS
// ========================================

function atualizarBotoesFiltro() {

    botoesFiltro.forEach(function(botao) {

        botao.classList.remove("ativo");

        if (botao.dataset.filtro === filtroAtual) {
            botao.classList.add("ativo");
        }
    });
}


botoesFiltro.forEach(function(botao) {

    botao.addEventListener("click", function() {

        filtroAtual = botao.dataset.filtro;

        atualizarBotoesFiltro();
        renderizarTarefas();
    });
});


// ========================================
// 9. INICIAR A APLICAÇÃO
// ========================================

renderizarTarefas();
