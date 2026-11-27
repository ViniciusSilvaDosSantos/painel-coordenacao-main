const API_BASE_URL = "http://localhost:8080/api";
let reuniaoAtualId = null;

function getAuthHeaders() {
  const token = localStorage.getItem("authToken");
  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };
}

window.onload = async function () {
  const token = localStorage.getItem("authToken");

  if (!token) {
    alert("Sessão expirada ou usuário não autenticado. Faça login novamente.");
    window.location.href = "login.html";
    return;
  }

  const urlParams = new URLSearchParams(window.location.search);
  const idParam = urlParams.get("id");

  try {
    const endpoint = idParam
      ? `${API_BASE_URL}/reunioes/${idParam}`
      : `${API_BASE_URL}/reunioes`;

    const response = await fetch(endpoint, {
      method: "GET",
      headers: getAuthHeaders(),
    });

    if (response.status === 401) {
      logout();
      return;
    }
    if (!response.ok) throw new Error(`Erro HTTP: ${response.status}`);

    const dados = await response.json();

    const reuniao = Array.isArray(dados)
      ? [...dados]
          .reverse()
          .find(
            (r) =>
              r.status === "FINALIZADA" && (r.ataConteudo || r.ataTexto),
          )
      : dados;

    const textoAta = reuniao?.ataConteudo || reuniao?.ataTexto;

    if (reuniao && textoAta) {
      reuniaoAtualId = reuniao.id;
      document.getElementById("conteudo-ata").innerText = textoAta;
    } else {
      document.getElementById("conteudo-ata").innerText =
        "Nenhuma ata finalizada disponível no momento.";
      document.getElementById("btn-assinar").disabled = true;
    }
  } catch (error) {
    console.error("Erro ao carregar ata:", error);
    document.getElementById("conteudo-ata").innerText =
      "Erro ao conectar com o servidor para carregar a ata.";
    document.getElementById("btn-assinar").disabled = true;
  }
};

document.getElementById("btn-assinar").onclick = async function () {
  if (!reuniaoAtualId) {
    alert("Nenhuma ata selecionada para assinatura.");
    return;
  }

  const btnAssinar = document.getElementById("btn-assinar");
  const statusDiv = document.getElementById("status-assinatura");

  btnAssinar.disabled = true;
  btnAssinar.innerText = "Processando assinatura...";

  try {
    const response = await fetch(
      `${API_BASE_URL}/atas/${reuniaoAtualId}/assinar`,
      {
        method: "POST",
        headers: getAuthHeaders(),
      },
    );

    const payload = await response.json().catch(() => null);

    if (response.ok) {
      statusDiv.className = "alerta alerta-verde";
      statusDiv.innerHTML = `<strong>Ata Assinada com Sucesso</strong><br>Hash SHA-256: <code>${payload?.hash || ""}</code>`;
      btnAssinar.innerText = "Assinatura Registrada";
    } else {
      statusDiv.className = "alerta alerta-vermelho";
      statusDiv.innerText = `Não foi possível assinar a ata: ${payload?.message || response.status}`;
      btnAssinar.disabled = false;
      btnAssinar.innerText = "Assinar Ata";
    }
  } catch (error) {
    console.error("Erro na assinatura:", error);
    statusDiv.className = "alerta alerta-vermelho";
    statusDiv.innerText = "Falha de comunicação com o servidor ao assinar.";
    btnAssinar.disabled = false;
    btnAssinar.innerText = "Assinar Ata";
  }
};

document.getElementById("btn-baixar-declaracao").onclick = async function () {
  const boxDeclaracao = document.getElementById("box-declaracao");

  try {
    const response = await fetch(`${API_BASE_URL}/declaracoes/minha`, {
      method: "GET",
      headers: getAuthHeaders(),
    });

    const declaracao = await response.json().catch(() => null);
    if (!response.ok) {
      throw new Error(declaracao?.message || "Declaração não disponível.");
    }

    const codigo = declaracao.codigoAutenticacao || declaracao.codigoValidacao;
    const semestre = declaracao.semestre || declaracao.periodo || "Semestre Atual";
    const horas = declaracao.cargaHorariaTotal ?? declaracao.horas ?? "N/A";

    boxDeclaracao.className = "alerta alerta-verde";
    boxDeclaracao.innerHTML = `
      <strong>Declaração Emitida!</strong><br>
      Período: ${semestre} | Reuniões: ${declaracao.quantidadeReunioes ?? "-"} | Carga Horária: ${horas}h<br>
      Código de Validação (UUID): <code>${codigo}</code>
    `;

    const conteudoArquivo =
      `DECLARAÇÃO DE PARTICIPAÇÃO EM COLEGIADO\n\n` +
      `Membro: ${declaracao.nomeMembro || "Participante"}\n` +
      `Semestre: ${semestre}\n` +
      `Quantidade de Reuniões: ${declaracao.quantidadeReunioes ?? "-"}\n` +
      `Carga Horária Total: ${horas} horas\n` +
      `Código de Autenticidade (UUID): ${codigo}\n` +
      `Valide este documento em: validar.html`;

    const blob = new Blob([conteudoArquivo], {
      type: "text/plain;charset=utf-8",
    });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `declaracao-${codigo}.txt`;
    link.click();
  } catch (error) {
    boxDeclaracao.className = "alerta alerta-vermelho";
    boxDeclaracao.innerText =
      error.message || "Não foi possível carregar a declaração no momento.";
  }
};

function logout() {
  localStorage.removeItem("authToken");
  localStorage.removeItem("colegiado_front_profile_v1");
  window.location.href = "login.html";
}