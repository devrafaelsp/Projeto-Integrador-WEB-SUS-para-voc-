// 1 - Seleção dos elementos HTML

// Captura o formulário e o elemento responsável.

const formulario = document.getElementById("formulario");

// Apresentar mensagens ao usuário.

const mensagem = document.getElementById("mensagem");

const resultados = document.getElementById("resultados");

// Variáveis responsáveis pelo mapa.
let mapa = null;
let marcadores = null;
let marcadorUsuario = null;

function calcularDistancia(lat1, lon1, lat2, lon2) {

    const raioTerra = 6371;

    const diferencaLat = (lat2 - lat1) * Math.PI / 180;

    const diferencaLon = (lon2 - lon1) * Math.PI / 180;

    const a =

        Math.sin(diferencaLat / 2) ** 2 +
        Math.cos(lat1 * Math.PI / 180) *
        Math.cos(lat2 * Math.PI / 180) *
        Math.sin(diferencaLon / 2) ** 2;

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    const distancia = raioTerra * c;

    return distancia;

}

function classificarUnidade(nome, operator, ownership) {

    // Padroniza os textos e remove acentos.
    function normalizar(texto) {
        return (texto || "")
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .toLowerCase();
    }

    const nomeUnidade = normalizar(nome);
    const responsavel = normalizar(operator);
    const propriedade = normalizar(ownership);

    const tiposUnidades = [
        "ubs",
        "unidade basica de saude",
        "ama",
        "upa",
        "hospital municipal",
        "pronto-socorro municipal",
        "unidade de pronto atendimento"
    ];

    const indiciosPublicos = [
        "prefeitura",
        "secretaria da saude",
        "secretaria de saude",
        "governo do estado",
        "governo estadual"
    ];

    // Verifica se existe indicação de propriedade privada.
    if (["private", "privada", "privado"].includes(propriedade)) {
        return "Possivelmente privada";
    }

    // Verifica indícios de responsabilidade pública.
    if (
        ["public", "government"].includes(propriedade) ||
        indiciosPublicos.some(indicio => responsavel.includes(indicio))
    ) {
        return "Possivelmente pública";
    }

    // Verifica se o nome indica uma unidade de saúde conhecida.
    if (tiposUnidades.some(tipo => nomeUnidade.includes(tipo))) {
        return "Sem confirmação de vínculo público";
    }

    return "Sem informação suficiente";
}

// Insira sua chave Geoapify aqui para executar o projeto localmente.
const chaveGeoapify = ""

// Exibe as unidades de saúde em cartões na página.
function exibirUnidades(unidades) {

    // Limpa os resultados anteriores.
    resultados.innerHTML = "";

    // Verifica se existem unidades para apresentar.
    if (unidades.length === 0) {
        resultados.textContent = "Nenhuma unidade de saúde encontrada.";
        return;
    }

    // Percorre cada unidade encontrada.
    unidades.forEach((unidade, indice) => {

        // Cria um cartão.
        const card = document.createElement("div");
        card.classList.add("card-unidade");

        // Destaca a primeira unidade da lista.
        if (indice === 0) {
            card.classList.add("mais-proxima");
        }

        // Cria o título com o nome da unidade.
        const titulo = document.createElement("h2");
        titulo.textContent = unidade.nome;

        // Cria a identificação do tipo de estabelecimento.
        const tipo = document.createElement("p");
        tipo.textContent = `Tipo: ${unidade.amenity}`;

        // Cria a identificação da classificação da unidade.
        const classificacao = document.createElement("p");
        classificacao.textContent = unidade.classificacao;

        classificacao.classList.add("classificacao");

        if (unidade.classificacao === "Possivelmente pública") {
            classificacao.classList.add("classificacao-publica");
        } else {
            classificacao.classList.add("classificacao-nao-confirmada");
        }



        // Cria a informação da distância.
        const distancia = document.createElement("p");
        distancia.textContent = `Distância: ${unidade.distancia.toFixed(2)} km`;

        // Cria a informação do endereço.
        const endereco = document.createElement("p");
        endereco.textContent = `Endereço: ${unidade.endereco}`;

        // Adiciona os elementos ao cartão.
        if (indice === 0) {
            const destaque = document.createElement("span");
            destaque.classList.add("destaque");
            destaque.textContent = "UNIDADE MAIS PRÓXIMA";
            card.appendChild(destaque);
        }

        card.appendChild(titulo);
        card.appendChild(tipo);
        card.appendChild(classificacao);
        card.appendChild(distancia);
        card.appendChild(endereco);

        // Adiciona o cartão à página.
        resultados.appendChild(card);
    });
}

// Exibe o mapa com a localização do usuário e as unidades encontradas.
function exibirMapa(latitude, longitude, unidades) {

    // Cria o mapa somente na primeira pesquisa.
    if (mapa === null) {

        mapa = L.map("mapa").setView([latitude, longitude], 14);

        // Adiciona as imagens do mapa.
        L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
            attribution: '&copy; OpenStreetMap contributors'
        }).addTo(mapa);

        // Cria um grupo para organizar os marcadores.
        marcadores = L.markerClusterGroup();
        mapa.addLayer(marcadores);

    } else {

        // Centraliza o mapa no novo endereço pesquisado.
        mapa.setView([latitude, longitude], 14);

        // Remove os marcadores da pesquisa anterior.
        marcadores.clearLayers();

        if (marcadorUsuario !== null) {
            mapa.removeLayer(marcadorUsuario);
        }
    }

    // Marca a localização informada pelo usuário.
    marcadorUsuario = L.circleMarker([latitude, longitude], {
        radius: 9,
        color: "green",
        fillColor: "#28a745",
        fillOpacity: 1
    }).addTo(mapa);

    marcadorUsuario.bindPopup("Seu endereço");

    // Adiciona um marcador para cada unidade encontrada.
    unidades.forEach(unidade => {

        const marcador = L.marker([
            unidade.latitude,
            unidade.longitude
        ]).addTo(marcadores);

        // Cria o conteúdo do balão de informação.
        const conteudo = document.createElement("div");

        // Nome da unidade.
        const nome = document.createElement("strong");
        nome.textContent = unidade.nome;

        // Tipo de estabelecimento.
        const tipo = document.createElement("p");
        tipo.textContent = `Tipo: ${unidade.amenity}`;

        // Classificação da unidade.
        const classificacao = document.createElement("p");
        classificacao.textContent = unidade.classificacao;

        // Distância da unidade.
        const distancia = document.createElement("p");
        distancia.textContent =
            `Distância: ${unidade.distancia.toFixed(2)} km`;

        // Endereço da unidade.
        const endereco = document.createElement("p");
        endereco.textContent = `Endereço: ${unidade.endereco}`;

        // Adiciona as informações ao balão.
        conteudo.appendChild(nome);
        conteudo.appendChild(tipo);
        conteudo.appendChild(classificacao);
        conteudo.appendChild(distancia);
        conteudo.appendChild(endereco);

        marcador.bindPopup(conteudo);
    });

    // Obtém os limites dos marcadores das unidades.
    const limites = marcadores.getBounds();

    // Inclui o endereço do usuário no enquadramento.
    limites.extend([latitude, longitude]);

    if (limites.isValid()) {
        mapa.fitBounds(limites, {
            padding: [30, 30],
            maxZoom: 15
        });
    }
}

formulario.addEventListener("submit", function (event) {

    event.preventDefault();

    resultados.innerHTML = "";

    // 2 - Validação dos dados do formulário

    // Cria uma variavel chamada cep
    const cep = document.getElementById("cep").value.trim().replace("-", "").replace(".", "");
    const numero = document.getElementById("numero").value.trim();

    if (cep === "") {

        mensagem.textContent = "Digite seu CEP";

        // Verifica se o CEP possui oito dígitos.

    } else if (cep.length !== 8) {

        mensagem.textContent = "CEP deve possuir 8 dígitos";

        // Se o número da residência foi informado.

    } else if (numero === "") {

        mensagem.textContent = "Digite o número da residência";

    } else {

        mensagem.textContent = "Consultando CEP...";
        // 3 - Consulta a API ViaCEP

        // Consulta o serviço do ViaCEP para obter os dados informados.

        const url = `https://viacep.com.br/ws/${cep}/json/`;

        fetch(url)

            // 4 - Tratamento da resposta do API

            //Transforma os dados solicitados em objetos para o JavaScript e receb esses dados

            .then(resposta => resposta.json())
            .then(dados => {

                // Verifica se o CEP foi encontrado.

                if (dados.erro) {

                    mensagem.textContent = "CEP não encontrado";

                    // Exibi os dados do endereço na tela.

                } else {

                    mensagem.textContent = `CEP encontrado!

                    CEP: ${dados.cep}
                    Logradouro: ${dados.logradouro}
                    Número: ${numero}
                    Bairro: ${dados.bairro}
                    Cidade: ${dados.localidade}
                    Estado: ${dados.uf}`;

                    const urlGeoapify = `https://api.geoapify.com/v1/geocode/search?housenumber=${encodeURIComponent(numero)}&street=${encodeURIComponent(dados.logradouro)}&postcode=${encodeURIComponent(dados.cep)}&city=${encodeURIComponent(dados.localidade)}&country=Brazil&format=json&limit=1&apiKey=${chaveGeoapify}`;


                    // Faz a consulta à API.
                    fetch(urlGeoapify)
                        .then(resposta => {
                            if (!resposta.ok) {
                                throw new Error("Erro na consulta ao Geoapify");
                            }

                            return resposta.json();
                        })
                        .then(geoDados => {

                            // Verifica se a API encontrou algum endereço.
                            if (geoDados.results.length === 0) {

                                mensagem.textContent = "Endereço não encontrado pelo Geoapify";

                            } else {

                                // Obtém o primeiro resultado encontrado.
                                const localizacao = geoDados.results[0];

                                // Confere o CEP, a rua e o número retornados.
                                const cepRetornado = (localizacao.postcode || "").replace("-", "");
                                const cepInformado = dados.cep.replace("-", "");

                                if (
                                    cepRetornado !== cepInformado ||
                                    localizacao.housenumber !== numero ||
                                    (localizacao.street || "").toLowerCase() !== dados.logradouro.toLowerCase()
                                ) {

                                    mensagem.textContent = "Não foi possível confirmar o endereço com precisão.";

                                } else {

                                    // Converte latitude e longitude em números.
                                    const latitude = Number(localizacao.lat);
                                    const longitude = Number(localizacao.lon);

                                    console.log("Latitude:", latitude);
                                    console.log("Longitude:", longitude);

                                    mensagem.textContent = `Endereço localizado!

                    Latitude: ${latitude}
                    Longitude: ${longitude}`;

                                    const urlOverpass = "https://maps.mail.ru/osm/tools/overpass/api/interpreter";

                                    const consulta = `
                                    [out:json][timeout:25];

                                    (
                                        nwr(around:5000,${latitude},${longitude})
                                            ["amenity"~"^(hospital|clinic|doctors)$"];
                                    );

                                    out center tags;
                                `;

                                    console.log("Iniciando consulta ao Overpass...");
                                    console.log("URL:", urlOverpass);
                                    console.log("Coordenadas:", latitude, longitude);

                                    fetch(urlOverpass, {
                                        method: "POST",
                                        headers: {
                                            "Content-Type": "application/x-www-form-urlencoded",
                                            "Accept": "application/json"
                                        },
                                        body: new URLSearchParams({
                                            data: consulta
                                        })
                                    })
                                        .then(resposta => {

                                            console.log("O servidor Overpass respondeu:", resposta.status);

                                            if (!resposta.ok) {
                                                throw new Error("Erro na consulta ao Overpass");
                                            }

                                            return resposta.json();

                                        })
                                        .then(dadosOverpass => {

                                            console.log("Dados recebidos pelo Overpass:", dadosOverpass);

                                            console.log("Quantidade de estabelecimentos:", dadosOverpass.elements.length);

                                            console.log("Primeiro estabelecimento:", dadosOverpass.elements[0] || "Nenhuma unidade encontrada");

                                            console.log("IDs recebidos:", dadosOverpass.elements.map(unidade => unidade.id));

                                            // Cria uma lista vazia para armazenar as unidades.
                                            const unidades = [];

                                            let quantidadeFiltrada = 0;

                                            // Percorre todos os estabelecimentos encontrados.
                                            dadosOverpass.elements.forEach(unidade => {

                                                console.log("Estabelecimento:", unidade);
                                                console.log("Nome:", unidade.tags?.name);

                                                const nome = unidade.tags?.name || "Nome não informado";

                                                // Ignora estabelecimentos sem nome cadastrado.
                                                if (!unidade.tags?.name?.trim()) {
                                                    console.log("Estabelecimento ignorado por não possuir nome:", unidade.id);
                                                    return;
                                                }

                                                // Classifica a unidade utilizando nome, responsável e propriedade.
                                                const classificacao = classificarUnidade(
                                                    nome,
                                                    unidade.tags?.operator,
                                                    unidade.tags?.ownership
                                                );

                                                // Ignora unidades possivelmente privadas ou sem informação suficiente.
                                                if (
                                                    classificacao === "Possivelmente privada" ||
                                                    classificacao === "Sem informação suficiente"
                                                ) {
                                                    return;
                                                }

                                                console.log("Unidade:", nome);
                                                console.log("Classificação:", classificacao);

                                                if (unidade.tags?.name?.toUpperCase().includes("UBS")) {
                                                    console.log("Nome da UBS:", unidade.tags.name);
                                                    console.log("Responsável:", unidade.tags.operator);
                                                    console.log("Propriedade:", unidade.tags.ownership);
                                                    console.log("Tipo de estabelecimento:", unidade.tags.amenity);
                                                    console.log("Tipo de atendimento:", unidade.tags.healthcare);
                                                }


                                                let latitudeUnidade;
                                                let longitudeUnidade;

                                                if (unidade.type === "node") {

                                                    latitudeUnidade = unidade.lat;
                                                    longitudeUnidade = unidade.lon;

                                                } else if (unidade.center) {

                                                    latitudeUnidade = unidade.center.lat;
                                                    longitudeUnidade = unidade.center.lon;

                                                } else {

                                                    console.log("Coordenadas não encontradas:", unidade);


                                                }

                                                // Verifica se as coordenadas foram encontradas.
                                                if (!Number.isFinite(latitudeUnidade) || !Number.isFinite(longitudeUnidade)) {

                                                    console.log("Unidade sem coordenadas:", unidade);
                                                    return;
                                                }

                                                // Conta as unidades que passaram pela classificação e validação.
                                                quantidadeFiltrada++;

                                                console.log("Latitude da unidade:", latitudeUnidade);
                                                console.log("Longitude da unidade:", longitudeUnidade);

                                                // Calcula a distância entre o usuário e a unidade.
                                                const distancia = calcularDistancia(
                                                    latitude,
                                                    longitude,
                                                    latitudeUnidade,
                                                    longitudeUnidade

                                                );

                                                // Armazena os dados da unidade e sua distância.
                                                unidades.push({
                                                    nome: unidade.tags?.name || "Nome não informado",
                                                    classificacao: classificacao,
                                                    latitude: latitudeUnidade,
                                                    longitude: longitudeUnidade,
                                                    distancia: distancia,
                                                    amenity: unidade.tags?.amenity || "Não informado",
                                                    operator: unidade.tags?.operator || "Não informado",
                                                    ownership: unidade.tags?.ownership || "Não informado",

                                                    endereco: [
                                                        unidade.tags?.["addr:street"],
                                                        unidade.tags?.["addr:housenumber"],
                                                        unidade.tags?.["addr:suburb"],
                                                        unidade.tags?.["addr:city"]
                                                    ].filter(Boolean).join(", ") || "Endereço não informado"
                                                });

                                            });

                                            // Mostra o total de unidades que passaram pela classificação.
                                            console.log("Unidades classificadas:", quantidadeFiltrada);

                                            const operadores = [...new Set(
                                                unidades.map(unidade => unidade.operator)
                                            )];

                                            console.log("TESTE: cheguei na lista de operadores");

                                            console.log("Quantidade de operadores:", operadores.length);

                                            console.table(operadores);

                                            // Exibe todas as unidades armazenadas.
                                            console.log("Todas as unidades:", unidades);

                                            // Filtra as unidades que estão a até 5 km.
                                            const unidadesProximas = unidades.filter(
                                                unidade => unidade.distancia <= 5
                                            );

                                            console.log("Quantidade dentro de 5 km:", unidadesProximas.length);

                                            // Define quais unidades serão exibidas.
                                            let unidadesParaExibir;

                                            if (unidadesProximas.length === 0) {

                                                // Ordena todas as unidades pela distância.
                                                unidades.sort((a, b) => a.distancia - b.distancia);

                                                // Seleciona as três mais próximas.
                                                unidadesParaExibir = unidades.slice(0, 3);

                                            } else {

                                                // Ordena as unidades encontradas dentro de 5 km.
                                                unidadesProximas.sort((a, b) => a.distancia - b.distancia);

                                                unidadesParaExibir = unidadesProximas;
                                            }

                                            // Exibe as unidades na página.
                                            exibirUnidades(unidadesParaExibir);

                                            // Exibe as unidades no mapa.
                                            exibirMapa(latitude, longitude, unidadesParaExibir);

                                            // Informa a quantidade encontrada.
                                            if (unidadesParaExibir.length > 0) {
                                                mensagem.textContent =
                                                    `Encontramos ${unidadesParaExibir.length} unidade(s) de saúde.`;
                                            }
                                        })
                                        .catch(erro => {

                                            mensagem.textContent =
                                                "Não foi possível consultar as unidades de saúde. Tente novamente em alguns instantes.";

                                            console.log("Erro na consulta:", erro);

                                        });
                                }
                            }
                        })


                        .catch(erro => {

                            mensagem.textContent = "Erro ao consultar a localização.";
                            console.log("Erro no Geoapify:", erro);

                        });
                }
            })

            // 5 - Erros

            //Exibe possiveis erros durante consultas do API

            .catch(erro => {

                mensagem.textContent = "Erro ao consultar o CEP";
                console.log(erro);

            });
    }
}); 
