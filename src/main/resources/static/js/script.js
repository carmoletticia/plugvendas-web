
// Cadastro de clientes
let clientes = [];
let indiceEdicao = -1;
// Carregar clientes da API
document.addEventListener("DOMContentLoaded", function () {

    const formulario = document.getElementById("formCliente");
    if (!formulario) {
        return;
    }

    carregarClientes();
    // Cadastrar ou atualizar cliente
    formulario.addEventListener("submit", async function (event) {
        event.preventDefault();
        const telefoneDigitado = document.getElementById("telefone").value;
        const telefoneLimpo = telefoneDigitado.replace(/\D/g, "");
        if (telefoneLimpo.length < 10 || telefoneLimpo.length > 11) {
            mostrarMensagem("Informe um telefone com DDD válido.", "erro");
            return;
        }

        const ddd = telefoneLimpo.substring(0, 2);
        const numero = telefoneLimpo.substring(2);
        const cliente = {
            nomeCliente: document.getElementById("nome").value,
            cpf: document.getElementById("cpf").value,
            email: document.getElementById("email").value,
            telefones: [{
                    ddd: ddd,
                    numero: numero
                }],
            enderecos: [{
                    rua: document.getElementById("rua").value,
                    cep: document.getElementById("cep").value,
                    cidade: document.getElementById("cidade").value
                }]
        };
        // Impedir CPF duplicado
        const cpfDuplicado = clientes.some((item, indice) =>
            item.cpf === cliente.cpf && indice !== indiceEdicao
        );
        if (cpfDuplicado) {
            mostrarMensagem("Já existe um cliente cadastrado com esse CPF.", "erro");
            return;
        }

        try {
            const editando = indiceEdicao !== -1;
            const url = editando
                    ? `/api/clientes/${clientes[indiceEdicao].idCliente}`
                    : "/api/clientes";
            const resposta = await fetch(url, {
                method: editando ? "PUT" : "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(cliente)
            });
            if (!resposta.ok) {
                throw new Error("Não foi possível salvar o cliente.");
            }

            mostrarMensagem(
                    editando
                    ? "Cliente atualizado com sucesso!"
                    : "Cliente cadastrado com sucesso!",
                    "sucesso"
                    );
            formulario.reset();
            indiceEdicao = -1;
            await carregarClientes();
        } catch (erro) {
            console.error("Erro ao salvar cliente:", erro);
            mostrarMensagem("Erro ao salvar cliente. Verifique o servidor.", "erro");
        }
    });
    // Listar clientes
    document.getElementById("btnListar").addEventListener("click", carregarClientes);
    // Carregar cliente para edição
    document.getElementById("btnEditar").addEventListener("click", function () {

        const cpf = document.getElementById("cpf").value.trim();
        const indice = clientes.findIndex(cliente =>
            cliente.cpf === cpf
        );
        if (indice === -1) {
            mostrarMensagem("Digite o CPF de um cliente cadastrado.", "erro");
            return;
        }

        const cliente = clientes[indice];
        document.getElementById("nome").value = cliente.nomeCliente || "";
        document.getElementById("cpf").value = cliente.cpf || "";
        document.getElementById("email").value = cliente.email || "";
        const telefone = cliente.telefones?.[0];
        const endereco = cliente.enderecos?.[0];
        document.getElementById("telefone").value = telefone
                ? `${telefone.ddd || ""} ${telefone.numero || ""}`.trim()
                : "";
        document.getElementById("rua").value = endereco?.rua || "";
        document.getElementById("cep").value = endereco?.cep || "";
        document.getElementById("cidade").value = endereco?.cidade || "";
        indiceEdicao = indice;
        mostrarMensagem(
                "Cliente carregado. Altere os dados e clique em salvar.",
                "sucesso"
                );
    });
});
// Consultar clientes
async function carregarClientes() {
    try {
        const resposta = await fetch("/api/clientes");
        if (!resposta.ok) {
            throw new Error("Erro ao consultar clientes.");
        }

        clientes = await resposta.json();
        listarClientes();
    } catch (erro) {
        console.error("Erro ao carregar clientes:", erro);
        mostrarMensagem("Não foi possível carregar os clientes.", "erro");
    }
}

// Exibir clientes
function listarClientes() {
    const lista = document.getElementById("listaClientes");
    if (!lista)
        return;
    if (clientes.length === 0) {
        lista.innerHTML = "<p>Nenhum cliente cadastrado.</p>";
        return;
    }

    let tabela = `
        <h2>Clientes cadastrados</h2>
        <table>
            <tr>
                <th>Nome</th>
                <th>CPF</th>
                <th>Telefone</th>
                <th>Cidade</th>
            </tr>
    `;
    clientes.forEach(cliente => {
        const telefone = cliente.telefones?.[0];
        const endereco = cliente.enderecos?.[0];
        const numeroTelefone = telefone
                ? `${telefone.ddd || ""} ${telefone.numero || ""}`.trim()
                : "";
        tabela += `
            <tr>
                <td>${cliente.nomeCliente || ""}</td>
                <td>${cliente.cpf || ""}</td>
                <td>${numeroTelefone}</td>
                <td>${endereco?.cidade || ""}</td>
            </tr>
        `;
    });
    tabela += "</table>";
    lista.innerHTML = tabela;
}

// Mensagens
function mostrarMensagem(texto, tipo) {
    const mensagem = document.getElementById("mensagem");
    if (mensagem) {
        mensagem.textContent = texto;
        mensagem.className = "mensagem " + tipo;
    }
}



// Cadastro de produtos
let produtos = [];
let indiceEdicaoProduto = -1;
document.addEventListener("DOMContentLoaded", function () {

    const formularioProduto = document.getElementById("formProduto");
    if (!formularioProduto) {
        return;
    }

    carregarProdutos();
    // Cadastrar ou atualizar produto
    formularioProduto.addEventListener("submit", async function (event) {
        event.preventDefault();
        const produto = {
            nome: document.getElementById("nomeProduto").value.trim(),
            preco: parseFloat(document.getElementById("preco").value),
            quantidade: parseInt(document.getElementById("quantidade").value),
            fornecedor: document.getElementById("fornecedor").value
        };
        // Evitar produtos duplicados pelo nome
        const produtoDuplicado = produtos.some((item, indice) =>
            item.nome.toLowerCase() === produto.nome.toLowerCase()
                    && indice !== indiceEdicaoProduto
        );
        if (produtoDuplicado) {
            mostrarMensagemProduto("Já existe um produto com esse nome.", "erro");
            return;
        }

        try {
            const editando = indiceEdicaoProduto !== -1;
            const produtoOriginal = editando
                    ? produtos[indiceEdicaoProduto]
                    : null;
            const idProduto = produtoOriginal
                    ? produtoOriginal.idProduto || produtoOriginal.id
                    : null;
            if (editando && !idProduto) {
                throw new Error("Não foi possível identificar o produto para atualizar.");
            }

            const resposta = await fetch(
                    editando ? `/api/produtos/${idProduto}` : "/api/produtos",
                    {
                        method: editando ? "PUT" : "POST",
                        headers: {
                            "Content-Type": "application/json"
                        },
                        body: JSON.stringify(produto)
                    }
            );
            if (!resposta.ok) {
                throw new Error("Erro ao salvar produto.");
            }

            mostrarMensagemProduto(
                    editando
                    ? "Produto atualizado com sucesso!"
                    : "Produto cadastrado com sucesso!",
                    "sucesso"
                    );
            formularioProduto.reset();
            indiceEdicaoProduto = -1;
            await carregarProdutos();
        } catch (erro) {
            console.error("Erro ao salvar produto:", erro);
            mostrarMensagemProduto("Erro ao salvar produto. Verifique o servidor.", "erro");
        }
    });
    // Listar produtos
    document.getElementById("btnListarProdutos")
            .addEventListener("click", carregarProdutos);
    // Carregar produto para edição
    document.getElementById("btnAtualizar")
            .addEventListener("click", function () {

                const nome = document.getElementById("nomeProduto").value.trim();
                const indice = produtos.findIndex(produto =>
                    produto.nome.toLowerCase() === nome.toLowerCase()
                );
                if (indice === -1) {
                    mostrarMensagemProduto(
                            "Digite o nome de um produto cadastrado para atualizar.",
                            "erro"
                            );
                    return;
                }

                const produto = produtos[indice];
                document.getElementById("nomeProduto").value = produto.nome;
                document.getElementById("preco").value = produto.preco;
                document.getElementById("quantidade").value = produto.quantidade;
                document.getElementById("fornecedor").value = produto.fornecedor;
                indiceEdicaoProduto = indice;
                mostrarMensagemProduto(
                        "Altere os dados e clique em Salvar.",
                        "sucesso"
                        );
            });
});
// Consultar produtos
async function carregarProdutos() {
    try {
        const resposta = await fetch("/api/produtos");
        if (!resposta.ok) {
            throw new Error("Erro ao consultar produtos.");
        }

        produtos = await resposta.json();
        listarProdutos();
    } catch (erro) {
        console.error("Erro ao carregar produtos:", erro);
        mostrarMensagemProduto("Não foi possível carregar os produtos.", "erro");
    }
}

// Exibir produtos
function listarProdutos() {

    const lista = document.getElementById("listaProdutos");
    if (!lista) {
        return;
    }

    if (produtos.length === 0) {
        lista.innerHTML = "<p>Nenhum produto cadastrado.</p>";
        return;
    }

    let tabela = `
        <h2>Produtos cadastrados</h2>
        <table>
            <tr>
                <th>Produto</th>
                <th>Preço</th>
                <th>Quantidade</th>
                <th>Fornecedor</th>
            </tr>
    `;
    produtos.forEach(produto => {
        tabela += `
            <tr>
                <td>${produto.nome}</td>
                <td>R$ ${Number(produto.preco).toFixed(2)}</td>
                <td>${produto.quantidade}</td>
                <td>${produto.fornecedor}</td>
            </tr>
        `;
    });
    tabela += "</table>";
    lista.innerHTML = tabela;
}

// Mensagens
function mostrarMensagemProduto(texto, tipo) {

    const mensagem = document.getElementById("mensagemProduto");
    if (mensagem) {
        mensagem.textContent = texto;
        mensagem.className = "mensagem " + tipo;
    }
}


// Cadastro de fornecedores
let fornecedores = [];
document.addEventListener("DOMContentLoaded", function () {

    const formularioFornecedor = document.getElementById("formFornecedor");
    if (!formularioFornecedor) {
        return;
    }

    // Carregar fornecedores do banco de dados
    fetch("/api/fornecedores")
            .then(response => response.json())
            .then(dados => {
                fornecedores = dados.map(fornecedor => ({
                        nomeEmpresa: fornecedor.nome_empresa,
                        cnpj: fornecedor.cnpj,
                        contato: fornecedor.contato
                    }));
                listarFornecedores();
            })
            .catch(erro => console.error("Erro ao carregar fornecedores:", erro));
    // Salvar fornecedor
    formularioFornecedor.addEventListener("submit", function (event) {
        event.preventDefault();
        const fornecedor = {
            nome_empresa: document.getElementById("nomeEmpresa").value,
            cnpj: document.getElementById("cnpj").value,
            contato: document.getElementById("contato").value
        };
        fetch("/api/fornecedores", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(fornecedor)
        })
                .then(response => {
                    if (!response.ok) {
                        throw new Error("Erro ao cadastrar fornecedor");
                    }

                    return response.json();
                })
                .then(() => {
                    mostrarMensagemFornecedor(
                            "Fornecedor cadastrado com sucesso!",
                            "sucesso"
                            );
                    formularioFornecedor.reset();
                    return fetch("/api/fornecedores");
                })
                .then(response => response.json())
                .then(dados => {
                    fornecedores = dados.map(fornecedor => ({
                            nomeEmpresa: fornecedor.nome_empresa,
                            cnpj: fornecedor.cnpj,
                            contato: fornecedor.contato
                        }));
                    listarFornecedores();
                })
                .catch(erro => {
                    console.error(erro);
                    mostrarMensagemFornecedor(
                            "Erro ao cadastrar fornecedor!",
                            "erro"
                            );
                });
    });
    // Listar fornecedores
    const botaoListar = document.getElementById("btnListarFornecedores");
    if (botaoListar) {
        botaoListar.addEventListener("click", listarFornecedores);
    }

});
// Exibir fornecedores na tabela
function listarFornecedores() {

    const lista = document.getElementById("listaFornecedores");
    if (!lista) {
        return;
    }

    if (fornecedores.length === 0) {
        lista.innerHTML = "<p>Nenhum fornecedor cadastrado.</p>";
        return;
    }

    let tabela = `
        <h2>Fornecedores cadastrados</h2>
        <table>
            <tr>
                <th>Empresa</th>
                <th>CNPJ</th>
                <th>Contato</th>
            </tr>
    `;
    fornecedores.forEach(fornecedor => {
        tabela += `
            <tr>
                <td>${fornecedor.nomeEmpresa}</td>
                <td>${fornecedor.cnpj}</td>
                <td>${fornecedor.contato}</td>
            </tr>
        `;
    });
    tabela += "</table>";
    lista.innerHTML = tabela;
}

// Exibir mensagens
function mostrarMensagemFornecedor(texto, tipo) {

    const mensagem = document.getElementById("mensagemFornecedor");
    if (mensagem) {
        mensagem.textContent = texto;
        mensagem.className = "mensagem " + tipo;
    }
}


// Carregar produtos e clientes na tela de vendas
document.addEventListener("DOMContentLoaded", async function () {

    const campoProduto = document.getElementById("produtoVenda");
    const campoCliente = document.getElementById("clienteVenda");
    if (!campoProduto || !campoCliente) {
        return;
    }

    try {
        const [respostaProdutos, respostaClientes] = await Promise.all([
            fetch("/api/produtos"),
            fetch("/api/clientes")
        ]);
        if (!respostaProdutos.ok || !respostaClientes.ok) {
            throw new Error("Erro ao carregar produtos ou clientes.");
        }

        const produtos = await respostaProdutos.json();
        const clientes = await respostaClientes.json();
        produtos.forEach(function (produto) {
            const opcao = document.createElement("option");
            opcao.value = produto.id;
            opcao.textContent = produto.nome;
            campoProduto.appendChild(opcao);
        });
        clientes.forEach(function (cliente) {
            const opcao = document.createElement("option");
            opcao.value = cliente.idCliente;
            opcao.textContent = cliente.nomeCliente;
            campoCliente.appendChild(opcao);
        });
    } catch (erro) {
        console.error("Erro ao carregar dados da venda:", erro);
        mostrarMensagemNovaVenda(
                "Não foi possível carregar produtos e clientes.",
                "erro"
                );
    }
});
// Controle dos itens da venda
let itensDaVenda = [];
document.addEventListener("DOMContentLoaded", function () {

    const botaoAdicionar = document.getElementById("btnAdicionarProduto");
    if (!botaoAdicionar) {
        return;
    }

    botaoAdicionar.addEventListener("click", async function () {

        const idProduto = document.getElementById("produtoVenda").value;
        const quantidade = Number(
                document.getElementById("quantidadeVenda").value
                );
        if (idProduto === "" || quantidade <= 0 ||
                !Number.isInteger(quantidade)) {
            mostrarMensagemNovaVenda(
                    "Selecione um produto e informe uma quantidade válida.",
                    "erro"
                    );
            return;
        }

        try {
            const resposta = await fetch("/api/produtos");
            if (!resposta.ok) {
                throw new Error("Erro ao consultar produtos.");
            }

            const produtos = await resposta.json();
            const produto = produtos.find(
                    p => String(p.id) === String(idProduto)
            );
            if (!produto) {
                mostrarMensagemNovaVenda(
                        "Produto não encontrado.",
                        "erro"
                        );
                return;
            }

            if (quantidade > Number(produto.quantidade)) {
                mostrarMensagemNovaVenda(
                        "Quantidade maior que o estoque disponível.",
                        "erro"
                        );
                return;
            }

            const item = {
                produtoId: produto.id,
                nome: produto.nome,
                quantidade: quantidade,
                preco: Number(produto.preco),
                subtotal: Number(produto.preco) * quantidade
            };
            itensDaVenda.push(item);
            mostrarItensVenda();
            mostrarMensagemNovaVenda(
                    "Produto adicionado à venda!",
                    "sucesso"
                    );
            document.getElementById("quantidadeVenda").value = "";
        } catch (erro) {
            console.error("Erro ao adicionar produto:", erro);
            mostrarMensagemNovaVenda(
                    "Não foi possível adicionar o produto.",
                    "erro"
                    );
        }
    });
});
function mostrarItensVenda() {

    const lista = document.getElementById("itensVenda");
    const valorTotal = document.getElementById("valorTotal");
    let total = 0;
    let tabela = `
        <h2>Produtos da venda</h2>
        <table>
            <tr>
                <th>Produto</th>
                <th>Quantidade</th>
                <th>Preço</th>
                <th>Subtotal</th>
            </tr>
    `;
    itensDaVenda.forEach(function (item) {

        total += item.subtotal;
        tabela += `
            <tr>
                <td>${item.nome}</td>
                <td>${item.quantidade}</td>
                <td>R$ ${item.preco.toFixed(2)}</td>
                <td>R$ ${item.subtotal.toFixed(2)}</td>
            </tr>
        `;
    });
    tabela += "</table>";
    lista.innerHTML = tabela;
    valorTotal.value = "R$ " + total.toFixed(2);
}

function mostrarMensagemNovaVenda(texto, tipo) {

    const mensagem = document.getElementById("mensagemNovaVenda");
    if (mensagem) {
        mensagem.textContent = texto;
        mensagem.className = "mensagem " + tipo;
    }
}


document.addEventListener("DOMContentLoaded", function () {

    const botaoFinalizar = document.getElementById("btnFinalizarVenda");
    if (!botaoFinalizar) {
        return;
    }

    botaoFinalizar.addEventListener("click", async function () {

        const campoCliente = document.getElementById("clienteVenda");
        const idCliente = campoCliente.value;
        if (itensDaVenda.length === 0) {
            mostrarMensagemNovaVenda(
                    "Adicione pelo menos um produto à venda.",
                    "erro"
                    );
            return;
        }

        if (idCliente === "") {
            mostrarMensagemNovaVenda("Selecione um cliente.", "erro");
            return;
        }

        const nomeCliente =
                campoCliente.options[campoCliente.selectedIndex].textContent;
        const venda = {
            nomeCliente: nomeCliente,
            itens: itensDaVenda.map(item => ({
                    produto: {
                        id: item.produtoId
                    },
                    quantidade: item.quantidade
                }))
        };
        try {
            const resposta = await fetch("/api/vendas", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(venda)
            });
            if (!resposta.ok) {
                const erro = await resposta.text();
                throw new Error(erro);
            }

            await resposta.json();
            itensDaVenda = [];
            document.getElementById("formVenda").reset();
            document.getElementById("itensVenda").innerHTML = "";
            document.getElementById("valorTotal").value = "";
            mostrarMensagemNovaVenda(
                    "Venda finalizada com sucesso!",
                    "sucesso"
                    );
        } catch (erro) {
            console.error("Erro ao finalizar venda:", erro);
            mostrarMensagemNovaVenda(
                    "Não foi possível finalizar a venda. " + erro.message,
                    "erro"
                    );
        }
    });
});


// Exibir vendas cadastradas e selecionar detalhes
document.addEventListener("DOMContentLoaded", async function () {

    const lista = document.getElementById("listaVendas");
    const areaDetalhes = document.getElementById("detalhesVenda");

    if (!lista) {
        return;
    }

    try {
        const resposta = await fetch("/api/vendas");

        if (!resposta.ok) {
            throw new Error("Erro ao consultar vendas.");
        }

        const vendas = await resposta.json();

        if (vendas.length === 0) {
            lista.innerHTML = "<p>Nenhuma venda cadastrada.</p>";
            return;
        }

        let tabela = `
            <table>
                <tr>
                    <th>Cliente</th>
                    <th>Valor total</th>
                    <th>Comissão</th>
                    <th>Data</th>
                    <th>Ação</th>
                </tr>
        `;

        vendas.forEach(function (venda) {

            tabela += `
                <tr>
                    <td>${venda.nomeCliente}</td>
                    <td>R$ ${Number(venda.valorTotal).toFixed(2)}</td>
                    <td>R$ ${Number(venda.comissao).toFixed(2)}</td>
                    <td>${venda.dataVenda || ""}</td>
                    <td>
                        <button type="button"
                            class="btn btn-detalhes-venda"
                            data-id="${venda.id}">
                            Ver detalhes
                        </button>
                    </td>
                </tr>
            `;
        });

        tabela += "</table>";
        lista.innerHTML = tabela;

        lista.addEventListener("click", async function (evento) {

            const botao = evento.target.closest(".btn-detalhes-venda");

            if (!botao) {
                return;
            }

            const idVenda = botao.dataset.id;

            try {
                const respostaDetalhes = await fetch("/api/vendas");

                if (!respostaDetalhes.ok) {
                    throw new Error("Erro ao consultar os detalhes.");
                }

                const todasVendas = await respostaDetalhes.json();

                const venda = todasVendas.find(function (item) {
                    return String(item.id) === String(idVenda);
                });

                if (!venda) {
                    throw new Error("Venda não encontrada.");
                }

                let detalhes = `
                    <h2>Detalhes da venda</h2>
                    <p><strong>Cliente:</strong> ${venda.nomeCliente}</p>
                    <p><strong>Data:</strong> ${venda.dataVenda}</p>

                    <table>
                        <tr>
                            <th>Produto</th>
                            <th>Quantidade</th>
                            <th>Preço unitário</th>
                            <th>Subtotal</th>
                        </tr>
                `;

                venda.itens.forEach(function (item) {
                    detalhes += `
                        <tr>
                            <td>${item.produto.nome}</td>
                            <td>${item.quantidade}</td>
                            <td>R$ ${Number(item.precoUnitario).toFixed(2)}</td>
                            <td>R$ ${Number(item.subtotal).toFixed(2)}</td>
                        </tr>
                    `;
                });

                detalhes += `
                    </table>
                    <p><strong>Valor total:</strong> R$ ${Number(venda.valorTotal).toFixed(2)}</p>
                    <p><strong>Comissão:</strong> R$ ${Number(venda.comissao).toFixed(2)}</p>
                `;

                areaDetalhes.innerHTML = detalhes;

            } catch (erro) {
                console.error("Erro ao consultar detalhes:", erro);
                areaDetalhes.innerHTML = "<p>Não foi possível carregar os detalhes da venda.</p>";
            }
        });

    } catch (erro) {
        console.error("Erro ao carregar vendas:", erro);
        lista.innerHTML = "<p>Não foi possível carregar as vendas.</p>";
    }
});


// Imprimir venda
document.addEventListener("DOMContentLoaded", function () {

    const botaoImprimir = document.getElementById("btnImprimir");

    if (!botaoImprimir) {
        return;
    }

    botaoImprimir.addEventListener("click", async function () {

        try {
            const resposta = await fetch("/api/vendas");

            if (!resposta.ok) {
                throw new Error("Erro ao consultar vendas.");
            }

            const vendas = await resposta.json();

            if (vendas.length === 0) {
                mostrarMensagemVenda("Não existe venda para imprimir.", "erro");
                return;
            }

            window.print();

        } catch (erro) {
            console.error("Erro ao imprimir venda:", erro);
            mostrarMensagemVenda("Não foi possível consultar as vendas.", "erro");
        }
    });
});

function mostrarMensagemVenda(texto, tipo) {

    const mensagem = document.getElementById("mensagemVenda");

    if (mensagem) {
        mensagem.textContent = texto;
        mensagem.className = "mensagem " + tipo;
    }
}

// Gerar relatórios de vendas
document.addEventListener("DOMContentLoaded", async function () {

    const resumo = document.getElementById("resumoVendas");
    const listaProdutos = document.getElementById("produtosMaisVendidos");

    if (!resumo || !listaProdutos) {
        return;
    }

    try {
        const resposta = await fetch("/api/vendas");

        if (!resposta.ok) {
            throw new Error("Não foi possível consultar as vendas.");
        }

        const vendas = await resposta.json();

        let totalVendido = 0;
        let totalComissao = 0;
        let produtosVendidos = {};

        vendas.forEach(function (venda) {

            totalVendido += Number(venda.valorTotal || 0);
            totalComissao += Number(venda.comissao || 0);

            venda.itens.forEach(function (item) {

                const nomeProduto = item.produto.nome;

                if (!produtosVendidos[nomeProduto]) {
                    produtosVendidos[nomeProduto] = 0;
                }

                produtosVendidos[nomeProduto] += Number(item.quantidade);
            });
        });

        resumo.innerHTML = `
            <p><strong>Quantidade de vendas:</strong> ${vendas.length}</p>
            <p><strong>Valor total vendido:</strong> R$ ${totalVendido.toFixed(2)}</p>
            <p><strong>Total de comissões:</strong> R$ ${totalComissao.toFixed(2)}</p>
        `;

        const produtosOrdenados = Object.entries(produtosVendidos)
                .sort((a, b) => b[1] - a[1]);

        if (produtosOrdenados.length === 0) {
            listaProdutos.innerHTML = "<p>Nenhum produto vendido.</p>";
            return;
        }

        let tabela = `
            <table>
                <tr>
                    <th>Produto</th>
                    <th>Quantidade vendida</th>
                </tr>
        `;

        produtosOrdenados.forEach(function (produto) {

            tabela += `
                <tr>
                    <td>${produto[0]}</td>
                    <td>${produto[1]}</td>
                </tr>
            `;
        });

        tabela += "</table>";

        listaProdutos.innerHTML = tabela;

    } catch (erro) {
        console.error("Erro ao gerar relatórios:", erro);
        resumo.innerHTML = "<p>Não foi possível carregar os relatórios.</p>";
        listaProdutos.innerHTML = "";
    }
});


// Login do PlugVendas
document.addEventListener("DOMContentLoaded", function () {

    const formularioLogin = document.getElementById("formLogin");
    if (!formularioLogin)
        return;
    formularioLogin.addEventListener("submit", function (event) {
        event.preventDefault();
        const email = document.getElementById("email").value.trim();
        const senha = document.getElementById("senha").value.trim();
        if (email === "" || senha === "") {
            document.getElementById("mensagemLogin").textContent =
                    "Preencha todos os campos.";
            return;
        }

        window.location.href = "index.html";
    });
});

// Limpar todos os itens ao cancelar a venda
document.addEventListener("DOMContentLoaded", function () {

    const formulario = document.getElementById("formVenda");

    if (!formulario) {
        return;
    }

    formulario.addEventListener("reset", function () {

        itensDaVenda = [];

        mostrarItensVenda();

        document.getElementById("valorTotal").value = "";

        mostrarMensagemNovaVenda("Venda cancelada!", "sucesso");

    });

});