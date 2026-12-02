const url = "http://localhost:3004/api/estoque"

function mostrarMensagem(texto) {
    document.getElementById("mensagem").textContent = texto
}

function pegarDados() {
    const id = Number(document.getElementById("id").value)
    const produto = document.getElementById("produto").value.trim()
    const tipo = document.getElementById("tipo").value
    const quantidade = Number(document.getElementById("quantidade").value)
    const responsavel = document.getElementById("responsavel").value.trim()

    return {id, produto, tipo, quantidade, responsavel}
}

async function cadastrar() {
    const dados = pegarDados()

    try {
        const resposta = await fetch(url, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(dados)
        })

        const resultado = await resposta.json()
        mostrarMensagem(resultado.message)

        if(resposta.ok){
            await listar()
        }
    } catch(erro) {
        mostrarMensagem("ta dando erro pra conectar com o back")
    }
}

async function listar() {
    try {
        const resposta = await fetch(url)
        const dados = await resposta.json()

        if(!resposta.ok){
            mostrarMensagem(dados.message)
            return
        }

        await listarSaldos()

        const lista = document.getElementById("lista")
        lista.innerHTML = ""

        for(const item of dados){
            const linha = document.createElement("tr")

            const colunaId = document.createElement("td")
            colunaId.textContent = item.id

            const colunaProduto = document.createElement("td")
            colunaProduto.textContent = item.produto

            const colunaTipo = document.createElement("td")

            if(item.tipo === "E"){
                colunaTipo.textContent = "Entrada"
            } else {
                colunaTipo.textContent = "Saida"
            }

            const colunaQuantidade = document.createElement("td")
            colunaQuantidade.textContent = item.tipo === "S"
                ? -item.quantidade
                : item.quantidade

            const colunaResponsavel = document.createElement("td")
            colunaResponsavel.textContent = item.responsavel

            linha.appendChild(colunaId)
            linha.appendChild(colunaProduto)
            linha.appendChild(colunaTipo)
            linha.appendChild(colunaQuantidade)
            linha.appendChild(colunaResponsavel)

            lista.appendChild(linha)
        }

        if(dados.length === 0){
            document.getElementById("vazio").textContent = "não tem nenhuma movimentação cadastrada no sistema."
        } else {
            document.getElementById("vazio").textContent = ""
        }
    } catch(erro) {
        mostrarMensagem("Nao consegui ver a lista, testa se  backend ta funcionando.")
    }
}

async function buscar() {
    const id = Number(document.getElementById("id").value)

    if(!id){
        mostrarMensagem("precisa informar o id para buscar a movimentação")
        return
    }

    try {
        const resposta = await fetch(url + "/" + id)
        const dados = await resposta.json()

        if(!resposta.ok){
            mostrarMensagem(dados.message)
            return
        }

        document.getElementById("produto").value = dados.produto
        document.getElementById("tipo").value = dados.tipo
        document.getElementById("quantidade").value = dados.quantidade
        document.getElementById("responsavel").value = dados.responsavel

        mostrarMensagem("")
    } catch(erro) {
        mostrarMensagem("Nao consegui conectar com o backend")
    }
}

async function alterar() {
    const dados = pegarDados()

    if(!dados.id){
        mostrarMensagem("preciso que informe o id para buscar")
        return
    }

    try {
        const resposta = await fetch(url + "/" + dados.id, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(dados)
        })

        const resultado = await resposta.json()
        mostrarMensagem(resultado.message)

        if(resposta.ok){
            await listar()
        }
    } catch(erro) {
        mostrarMensagem("Nao consegui conectar com o backend")
    }
}

async function excluir() {
    const id = Number(document.getElementById("id").value)

    if(!id){
        mostrarMensagem("Informe o id pra excluir")
        return
    }

    if(!confirm("Quer excluir a movimentacao " + id + "?")){
        return
    }

    try {
        const resposta = await fetch(url + "/" + id, {
            method: "DELETE"
        })

        const resultado = await resposta.json()

        if(resposta.ok){
            limpar()
            await listar()
        }

        mostrarMensagem(resultado.message)
    } catch(erro) {
        mostrarMensagem("Nao consegui conectar com o backend")
    }
}

function limpar() {
    document.getElementById("id").value = ""
    document.getElementById("produto").value = ""
    document.getElementById("tipo").value = "E"
    document.getElementById("quantidade").value = ""
    document.getElementById("responsavel").value = ""

    mostrarMensagem("")
}

async function listarSaldos() {
    const resposta = await fetch(url + "/saldos")

    if(!resposta.ok){
        throw new Error("Nao consegui carregar os saldos")
    }

    const dados = await resposta.json()
    const lista = document.getElementById("saldos")
    lista.innerHTML = ""

    for(const item of dados){
        const linha = document.createElement("tr")
        const produto = document.createElement("td")
        const quantidade = document.createElement("td")

        produto.textContent = item.produto
        quantidade.textContent = item.quantidade

        linha.appendChild(produto)
        linha.appendChild(quantidade)
        lista.appendChild(linha)
    }

    document.getElementById("saldo-vazio").textContent =
        dados.length === 0 ? "Nenhum produto cadastrado." : ""
}

listar()