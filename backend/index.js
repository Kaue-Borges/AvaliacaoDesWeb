import express from "express";
import cors from "cors";
import db from './Repository/index.js'

const app = express();

app.use(express.json())
app.use(cors())

app.post("/api/estoque", (req, res) => {

    const {id, produto, tipo, quantidade, responsavel} = req.body || {}

    if(!id || !produto || !tipo || !quantidade || !responsavel){
        res.status(400).send({message: "Envia tudo as inforamçaõ por favor"})
        return
    }

    if(!Number.isInteger(id) || id <= 0){
        res.status(400).send({message: "o id tem que ser um numero inteiro ne, não zero"})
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

    db.push({id, produto, tipo, quantidade, responsavel})

    res.status(201).send({message: "Movimentacao cadastrada"})
})

app.get("/api/estoque", (req, res) => {

    res.status(200).send(db)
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

    const {produto, tipo, quantidade, responsavel} = req.body || {}

    if(!produto || !tipo || !quantidade || !responsavel){
        res.status(400).send({message: "Esqueceu de enviar algumas informações, por favor envie todas corretamente."})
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

    movimentacao.produto = produto
    movimentacao.tipo = tipo
    movimentacao.quantidade = quantidade
    movimentacao.responsavel = responsavel

    res.status(200).send({message: "Movimentacao atualizada!"})
})

app.delete("/api/estoque/:id", (req, res) => {

    const id = Number(req.params.id)
    const index = db.findIndex(item => item.id === id)

    if(index === -1){
        res.status(404).send({message: "Movimentacao nao encontrada"})
        return
    }

    db.splice(index, 1)

    res.status(200).send({message: "Exclui a movimentação"})
})

app.listen(3004, () => {
    console.log("Servidor rodando em http://localhost:3004");
});