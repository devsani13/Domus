// Gráfico de gastos mensais ao longo do ano
async function atualizarGraficoAno() {
    const email = localStorage.getItem("usuarioEmail");
    const response = await fetch(`http://localhost:5000/despesas?email=${encodeURIComponent(email)}`);
    const despesas = await response.json();
    const meses = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];
    const valores = Array(12).fill(0);
    despesas.forEach(d => {
        const dataValidade = new Date(d.validade);
        const mesDespesa = dataValidade.getMonth();
        valores[mesDespesa] += parseFloat(d.valor) || 0;
    });
    const ctx = document.getElementById("graficoAno").getContext("2d");
    if (window.graficoAnoInstance) {
        window.graficoAnoInstance.destroy();
    }
    window.graficoAnoInstance = new Chart(ctx, {
        type: "bar",
        data: {
            labels: meses,
            datasets: [{
                label: "Gastos por mês",
                data: valores,
                backgroundColor: "#36b9cc"
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: { display: false },
                title: { display: true, text: "Gastos mensais (Janeiro a Dezembro)" }
            },
            scales: {
                y: { beginAtZero: true }
            }
        }
    });
}
// Controla qual aba está ativa
let sectionAtual = 'sectionMes';

document.getElementById('menuMes').addEventListener('click', function () {
    sectionAtual = 'sectionMes';
    document.getElementById('sectionMes').style.display = 'flex';
    document.getElementById('sectionAno').style.display = 'none';
    document.getElementById('sectionConfig').style.display = 'none';
});
document.getElementById('menuAno').addEventListener('click', function () {
    sectionAtual = 'sectionAno';
    document.getElementById('sectionMes').style.display = 'none';
    document.getElementById('sectionAno').style.display = 'flex';
    document.getElementById('sectionConfig').style.display = 'none';
});
document.getElementById('menuConfig').addEventListener('click', function () {
    sectionAtual = 'sectionConfig';
    document.getElementById('sectionMes').style.display = 'none';
    document.getElementById('sectionAno').style.display = 'none';
    document.getElementById('sectionConfig').style.display = 'flex';
});


function sortTable(n) {
    var table, rows, switching, i, x, y, shouldSwitch, dir, switchcount = 0;
    table = document.getElementById("tabelaDados");
    switching = true;
    dir = "asc";

    while (switching) {
        switching = false;
        rows = table.rows;

        for (i = 1; i < (rows.length - 1); i++) {
            shouldSwitch = false;
            x = rows[i].getElementsByTagName("TD")[n];
            y = rows[i + 1].getElementsByTagName("TD")[n];

            let xVal = getCellValue(x, n);
            let yVal = getCellValue(y, n);

            if (typeof xVal === "number" && typeof yVal === "number") {
                if ((dir == "asc" && xVal > yVal) || (dir == "desc" && xVal < yVal)) {
                    shouldSwitch = true;
                    break;
                }
            } else {
                const cmp = String(xVal).localeCompare(String(yVal), "pt-BR", { sensitivity: "base" });
                if ((dir == "asc" && cmp > 0) || (dir == "desc" && cmp < 0)) {
                    shouldSwitch = true;
                    break;
                }
            }
        }

        if (shouldSwitch) {
            rows[i].parentNode.insertBefore(rows[i + 1], rows[i]);
            switching = true;
            switchcount++;
        } else {
            if (switchcount == 0 && dir == "asc") {
                dir = "desc";
                switching = true;
            }
        }
    }
}

function getCellValue(cell, colIndex) {
    let val = cell.textContent.trim();

    if (colIndex === 0) {
        let parts = val.split("/");
        return new Date(parts[2], parts[1] - 1, parts[0]).getTime();
    }

    if (colIndex === 3) {
        return parseFloat(val.replace("R$", "").replace(/\./g, "").replace(",", ".")) || 0;
    }

    return val;
}

let linhaSelecionada = null;
const contextMenu = document.getElementById("contextMenu");

document.addEventListener("click", () => {
    contextMenu.style.display = "none";
});

async function excluirLinha() {
    if (linhaSelecionada) {
        const id = linhaSelecionada.getAttribute("data-id");
        await fetch(`http://localhost:5000/despesas/${id}`, { method: "DELETE" });
        const mesSelecionado = document.getElementById("selectMes").value;
        carregarTabela(mesSelecionado);
        atualizarTotal();
        atualizarGraficoTipos(mesSelecionado);
        atualizarGraficoAno();
    }
    contextMenu.style.display = "none";
}

function abrirPopupAdicionar() {
    const popup = document.getElementById("divAdicionar");
    const blur = document.getElementById("blur");
    document.getElementById("blur").addEventListener("click", () => {
        abrirPopupAdicionar();
    });

    const isOpen = popup.style.display === "flex";

    if (isOpen) {
        popup.style.opacity = "0";
        popup.style.transform = "translate(-50%, -50%) scale(0.95)";
        blur.style.opacity = "0";
        blur.style.visibility = "hidden";

        setTimeout(() => {
            popup.style.display = "none";
        }, 300);
    } else {
        popup.style.display = "flex";
        setTimeout(() => {
            popup.style.opacity = "1";
            popup.style.transform = "translate(-50%, -50%) scale(1)";
        }, 10);
        blur.style.visibility = "visible";
        blur.style.opacity = "1";
    }
}

function fecharPopupAdicionar() {
    const popup = document.getElementById("divAdicionar");
    const blur = document.getElementById("blur");

    popup.style.opacity = "0";
    popup.style.transform = "translate(-50%, -50%) scale(0.95)";
    blur.style.opacity = "0";
    blur.style.visibility = "hidden";
    setTimeout(() => {
        popup.style.display = "none";
    }, 300);
}

async function abrirPopupEditar() {
    const popup = document.getElementById("divEditar");
    const blur = document.getElementById("blur");

    blur.onclick = fecharPopupEditar;

    const isOpen = popup.style.display === "flex";

    if (isOpen) {
        popup.style.opacity = "0";
        popup.style.transform = "translate(-50%, -50%) scale(0.95)";
        blur.style.opacity = "0";
        blur.style.visibility = "hidden";
        setTimeout(() => {
            popup.style.display = "none";
        }, 300);
    } else {
        if (linhaSelecionada) {
            document.getElementById("editar-validade").value = linhaSelecionada.getAttribute("data-validade");
            document.getElementById("editar-tipo").value = linhaSelecionada.getAttribute("data-tipo");
            document.getElementById("editar-descricao").value = linhaSelecionada.getAttribute("data-descricao");
            document.getElementById("editar-valor").value = linhaSelecionada.getAttribute("data-valor");
            document.getElementById("formEditar").setAttribute("data-id", linhaSelecionada.getAttribute("data-id"));
        }
        popup.style.display = "flex";
        setTimeout(() => {
            popup.style.opacity = "1";
            popup.style.transform = "translate(-50%, -50%) scale(1)";
        }, 10);
        blur.style.visibility = "visible";
        blur.style.opacity = "1";
    }
}

function fecharPopupEditar() {
    const popup = document.getElementById("divEditar");
    const blur = document.getElementById("blur");

    popup.style.opacity = "0";
    popup.style.transform = "translate(-50%, -50%) scale(0.95)";
    blur.style.opacity = "0";
    blur.style.visibility = "hidden";
    setTimeout(() => {
        popup.style.display = "none";
    }, 300);
}

document.getElementById("formAdicionar").addEventListener("submit", async (e) => {
    e.preventDefault();

    const email = localStorage.getItem("usuarioEmail");
    const data = {
        validade: document.getElementById("validade").value,
        tipo: document.getElementById("tipo").value,
        descricao: document.getElementById("descricao").value,
        valor: parseFloat(document.getElementById("valor").value),
        email: email
    };

    const min = parseFloat(document.getElementById("valor").value);
    if (min <= 0) {
        alert("O valor deve ser maior que zero!");
        return;
    }

    const response = await fetch("http://localhost:5000/despesas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
    });

    if (response.ok) {
        document.getElementById("validade").value = "";
        document.getElementById("tipo").value = "";
        document.getElementById("descricao").value = "";
        document.getElementById("valor").value = "";
        alert("Despesa adicionada com sucesso!");
        const mesSelecionado = document.getElementById("selectMes").value;
        carregarTabela(mesSelecionado);
        atualizarTotal();
        atualizarGraficoTipos(mesSelecionado);
        atualizarGraficoAno();
        fecharPopupAdicionar();
    } else {
        alert("Erro ao adicionar despesa!");
    }
});

document.getElementById("formEditar").addEventListener("submit", async (e) => {
    e.preventDefault();

    const id = e.target.getAttribute("data-id");
    const data = {
        validade: document.getElementById("editar-validade").value,
        tipo: document.getElementById("editar-tipo").value,
        descricao: document.getElementById("editar-descricao").value,
        valor: parseFloat(document.getElementById("editar-valor").value)
    };

    if (data.valor <= 0) {
        alert("O valor deve ser maior que zero!");
        return;
    }

    const response = await fetch(`http://127.0.0.1:5000/despesas/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
    });

    if (response.ok) {
        alert("Despesa editada com sucesso!");
        const mesSelecionado = document.getElementById("selectMes").value;
        atualizarTotal();
        carregarTabela(mesSelecionado);
        atualizarGraficoTipos(mesSelecionado);
        atualizarGraficoAno();
        fecharPopupEditar();
    } else {
        alert("Erro ao editar despesa!");
    }
});

async function carregarTabela(mesFiltro = "") {
    const email = localStorage.getItem("usuarioEmail");
    const response = await fetch(`http://localhost:5000/despesas?email=${encodeURIComponent(email)}`);
    const despesas = await response.json();

    const tbody = document.querySelector("#tabelaDados tbody");
    tbody.innerHTML = "";

    despesas.forEach(d => {
        const dataValidade = new Date(d.validade);
        const mesDespesa = (dataValidade.getMonth() + 1).toString();
        if (mesFiltro === "" || mesDespesa === mesFiltro) {
            const tr = document.createElement("tr");
            tr.setAttribute("data-id", d._id);
            tr.setAttribute("data-validade", d.validade);
            tr.setAttribute("data-tipo", d.tipo);
            tr.setAttribute("data-descricao", d.descricao);
            tr.setAttribute("data-valor", d.valor);
            tr.innerHTML = `
                <td>${dataValidade.toLocaleDateString("pt-BR")}</td>
                <td>${d.tipo}</td>
                <td>${d.descricao}</td>
                <td>R$${d.valor.toFixed(2).replace(".", ",")}</td>
            `;
            tbody.appendChild(tr);
        }
    });

    document.querySelectorAll("#tabelaDados tbody tr").forEach(row => {
        row.addEventListener("click", (event) => {
            linhaSelecionada = row;
            contextMenu.style.display = "block";
            contextMenu.style.left = event.pageX + "px";
            contextMenu.style.top = event.pageY + "px";
            event.stopPropagation();
            event.preventDefault();
        });
    });
}

// Atualiza gráfico de tipos de gastos
async function atualizarGraficoTipos(mesFiltro = "") {
    const email = localStorage.getItem("usuarioEmail");
    const response = await fetch(`http://localhost:5000/despesas?email=${encodeURIComponent(email)}`);
    const despesas = await response.json();
    const tipos = ["Conta", "Assinatura", "Refeição", "Lazer", "Mercado", "Fatura", "Emprestado", "Outro"];
    const valores = {};
    tipos.forEach(tipo => valores[tipo] = 0);
    despesas.forEach(d => {
        const dataValidade = new Date(d.validade);
        const mesDespesa = (dataValidade.getMonth() + 1).toString();
        if (mesFiltro === "" || mesDespesa === mesFiltro) {
            if (tipos.includes(d.tipo)) {
                valores[d.tipo] += parseFloat(d.valor) || 0;
            }
        }
    });
    const ctx = document.getElementById("graficoTipos").getContext("2d");
    if (window.graficoTiposInstance) {
        window.graficoTiposInstance.destroy();
    }
    window.graficoTiposInstance = new Chart(ctx, {
        type: "bar",
        data: {
            labels: tipos,
            datasets: [{
                label: "Gastos por tipo",
                data: tipos.map(tipo => valores[tipo]),
                backgroundColor: "#4e73df"
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: { display: false },
                title: { display: true, text: "Gastos por tipo - Mês " + (mesFiltro || "Todos") }
            },
            scales: {
                y: { beginAtZero: true }
            }
        }
    });
}

document.getElementById("selectMes").addEventListener("change", function() {
    const mesSelecionado = this.value;
    carregarTabela(mesSelecionado);
    atualizarTotal();
    atualizarGraficoTipos(mesSelecionado);
});

window.addEventListener("DOMContentLoaded", async function() {
    const selectMes = document.getElementById("selectMes");
    const mesAtual = (new Date().getMonth() + 1).toString();
    selectMes.value = mesAtual;
    carregarTabela(mesAtual);
    atualizarTotal();
    await atualizarFotoPerfil();
    await preencherNomeUsuario();
    await preencherSalarioUsuario();
    atualizarGraficoTipos(mesAtual);
    atualizarGraficoAno();
});

// Busca salário e atualiza sobrandoMes ao carregar a página
async function atualizarSobrandoMes() {
    const email = localStorage.getItem("usuarioEmail");
    // Busca salário do usuário
    const salarioResp = await fetch(`http://localhost:5000/usuarios/salario?email=${encodeURIComponent(email)}`);
    let salario = 0;
    if (salarioResp.ok) {
        salario = await salarioResp.json();
    }
    // Busca total do mês
    let totalText = document.getElementById("totalMes").textContent.replace("R$", "").replace(".", "").replace(",", ".");
    let total = parseFloat(totalText) || 0;
    let sobrando = salario - total;
    document.getElementById("sobrandoMes").textContent = `R$${sobrando.toFixed(2).replace(".", ",")}`;
}

async function atualizarTotal() {
    const email = localStorage.getItem("usuarioEmail");
    const mesSelecionado = document.getElementById("selectMes").value;
    const response = await fetch(`http://localhost:5000/despesas?email=${encodeURIComponent(email)}`);
    const despesas = await response.json();
    let total = 0;
    despesas.forEach(d => {
        const dataValidade = new Date(d.validade);
        const mesDespesa = (dataValidade.getMonth() + 1).toString();
        if (mesSelecionado === "" || mesDespesa === mesSelecionado) {
            total += parseFloat(d.valor) || 0;
        }
    });
    document.getElementById("totalMes").textContent = `R$${Number(total).toFixed(2).replace(".", ",")}`;
    await atualizarSobrandoMes();
}

document.getElementById("formConfig").addEventListener("submit", async (e) => {
    e.preventDefault();

    const salario = parseFloat(document.getElementById("salarioUsuario").value);
    if (isNaN(salario) || salario < 0) {
        alert("O salário deve ser um número maior ou igual a zero!");
        return;
    }

    // Atualiza salário no banco
    const email = localStorage.getItem("usuarioEmail");
    await fetch("http://localhost:5000/usuarios/salario", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email, salario: salario })
    });

    // Atualiza sobrandoMes
    let totalText = document.getElementById("totalMes").textContent.replace("R$", "").replace(".", "").replace(",", ".");
    let total = parseFloat(totalText) || 0;
    let sobrando = salario - total;
    document.getElementById("sobrandoMes").textContent = `R$${sobrando.toFixed(2).replace(".", ",")}`;
});

// Fecha o menu ao clicar fora dele
document.addEventListener("click", () => {
    contextMenu.style.display = "none";
});

document.getElementById("inputFotoPerfil").addEventListener("change", async function() {
    const file = this.files[0];
    if (!file) return;
    const email = localStorage.getItem("usuarioEmail");
    const formData = new FormData();
    formData.append("foto", file);
    formData.append("email", email);
    await fetch("http://localhost:5000/usuarios/foto", {
        method: "POST",
        body: formData
    });
    atualizarFotoPerfil();
});

async function atualizarFotoPerfil() {
    const email = localStorage.getItem("usuarioEmail");
    const img = document.getElementById("imgPerfil");
    img.src = `http://localhost:5000/usuarios/foto?email=${encodeURIComponent(email)}&${Date.now()}`;
}

window.addEventListener("DOMContentLoaded", async function() {
    const selectMes = document.getElementById("selectMes");
    const mesAtual = (new Date().getMonth() + 1).toString();
    selectMes.value = mesAtual;
    carregarTabela(mesAtual);
    atualizarTotal();
    await atualizarFotoPerfil();
    await preencherNomeUsuario();
    await preencherSalarioUsuario();
});

async function preencherSalarioUsuario() {
    const email = localStorage.getItem("usuarioEmail");
    const response = await fetch(`http://localhost:5000/usuarios/salario?email=${encodeURIComponent(email)}`);
    if (response.ok) {
        const salario = await response.json();
        document.getElementById("salarioUsuario").value = salario;
    }
}

async function preencherNomeUsuario() {
    const email = localStorage.getItem("usuarioEmail");
    const response = await fetch(`http://localhost:5000/usuarios?email=${encodeURIComponent(email)}`);
    if (response.ok) {
        const usuario = await response.json();
        if (usuario && usuario.nome) {
            document.getElementById("nomeUsuario").value = usuario.nome;
        }
    }
}