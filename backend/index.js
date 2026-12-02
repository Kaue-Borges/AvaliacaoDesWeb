import express from "express";
import cors from "cors";
import db from './Repository/index.js'
import { fileURLToPath } from 'url';

const app = express();

app.use(express.json())
app.use(cors())
const frontendPath = fileURLToPath(new URL('../frontend', import.meta.url));
app.use(express.static(frontendPath));



function calcularSaldos(movimentacoes) {
    const saldos = []

    for(const item of movimentacoes){
        const nome = item.produto.trim().toLowerCase()
        let saldo = saldos.find(item => item.produto === nome)

        if(!saldo){
            saldo = {produto: nome, quantidade: 0}
            saldos.push(saldo)
        }

        if(item.tipo === "E"){
            saldo.quantidade += item.quantidade
        } else {
            saldo.quantidade -= item.quantidade
        }

        saldo.quantidade = Number(saldo.quantidade.toFixed(10))
    }

    return saldos
}

function verificarEstoque(movimentacoes) {
    const saldos = calcularSaldos(movimentacoes)
    return saldos.find(item => item.quantidade < 0)
}

app.post("/api/estoque", (req, res) => {

    let {id, produto, tipo, quantidade, responsavel} = req.body || {}

    if(!id || !produto || !tipo || !quantidade || !responsavel){
        res.status(400).send({message: "Envia tudo as inforamçaõ por favor"})
        return
    }

    if(!Number.isInteger(id) || id <= 0){
        res.status(400).send({message: "o id tem que ser um numero inteiro ne, não zero"})
        return
    }

    if(typeof produto !== "string" || typeof responsavel !== "string"){
        res.status(400).send({message: "Produto e responsavel precisam ser textos"})
        return
    }

    produto = produto.trim()
    responsavel = responsavel.trim()

    if(!produto || !responsavel){
        res.status(400).send({message: "Preencha produto e responsavel"})
        return
    }

    if(!["E", "S"].includes(tipo)){
        res.status(400).send({message: "coloca E pra dar entrada ou S pra dar saida"})
        return
    }

    if(!Number.isFinite(quantidade) || quantidade <= 0){
        res.status(400).send({message: "tem que informar uma quantidade maior que zero pra pode verificar"})
        return
    }

    const movimentacao = db.find(item => item.id === id)

    if(movimentacao){
        res.status(409).send({message: "ja tem uma movimentação com esse ID"})
        return
    }

    const nova = {id, produto, tipo, quantidade, responsavel}
    const tentativa = db.slice()
    tentativa.push(nova)

    if(verificarEstoque(tentativa)){
        res.status(400).send({message: "Nao tem estoque suficiente para essa saida"})
        return
    }

    db.push(nova)

    res.status(201).send({message: "Movimentacao cadastrada"})
})

app.get("/api/estoque", (req, res) => {

    res.status(200).send(db)
})

app.get("/api/estoque/saldos", (req, res) => {

    res.status(200).send(calcularSaldos(db))
})

app.get("/api/estoque/:id", (req, res) => {

    const id = Number(req.params.id)
    const movimentacao = db.find(item => item.id === id)

    if(!movimentacao){
        res.status(404).send({message: "Não encontrei essa movimentação"})
        return
    }

    res.status(200).send(movimentacao)
})

app.put("/api/estoque/:id", (req, res) => {

    const id = Number(req.params.id)
    const movimentacao = db.find(item => item.id === id)

    if(!movimentacao){
        res.status(404).send({message: "Não encontrei essa movimentação"})
        return
    }

    let {produto, tipo, quantidade, responsavel} = req.body || {}

    if(!produto || !tipo || !quantidade || !responsavel){
        res.status(400).send({message: "Esqueceu de enviar algumas informações, por favor envie todas corretamente."})
        return
    }

    if(typeof produto !== "string" || typeof responsavel !== "string"){
        res.status(400).send({message: "Produto e responsavel precisam ser textos"})
        return
    }

    produto = produto.trim()
    responsavel = responsavel.trim()

    if(!produto || !responsavel){
        res.status(400).send({message: "Preencha produto e responsavel"})
        return
    }

    if(!["E", "S"].includes(tipo)){
        res.status(400).send({message: "Informe E pra dar entrada ou S pra dar saida"})
        return
    }

    if(!Number.isFinite(quantidade) || quantidade <= 0){
        res.status(400).send({message: "Tem que informar uma quantidade maior que zero ne"})
        return
    }

    const tentativa = db.filter(item => item.id !== id)
    tentativa.push({id, produto, tipo, quantidade, responsavel})

    if(verificarEstoque(tentativa)){
        res.status(400).send({message: "fazer essa movimentação é impossivel pq vai dexar o estoque negativo "})
        return
    }

    movimentacao.produto = produto
    movimentacao.tipo = tipo
    movimentacao.quantidade = quantidade
    movimentacao.responsavel = responsavel

    res.status(200).send({message: "Movimentação atualizada"})
})

app.delete("/api/estoque/:id", (req, res) => {

    const id = Number(req.params.id)
    const index = db.findIndex(item => item.id === id)

    if(index === -1){
        res.status(404).send({message: "Movimentacao nao encontrada"})
        return
    }

    const tentativa = db.filter(item => item.id !== id)

    if(verificarEstoque(tentativa)){
        res.status(400).send({message: "não pode excluir essa entrada aqui pq ja foi dado saida em alguns materiais que petencem a essa entrada."})
        return
    }

    db.splice(index, 1)

    res.status(200).send({message: "Exclui a movimentação"})
})

app.listen(3004, () => {
    console.log("Servidor rodando em http://localhost:3004");
});