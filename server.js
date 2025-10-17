    const express = require('express');
    const mysql = require('mysql2');
    const bodyParser = require('body-parser');
    const path = require('path');
    const app = express();
    const port = 3000;

    //Linha necessária para trabalhar com os arquivos estáticos
    app.use(express.static(path.join(__dirname,'public')));

    //configuração de conexão com o Banco de Dados
    const connection = mysql.createConnection({
        host: '127.0.0.1',
        user: 'psgermano',
        password: 'çç##12',
        database: 'aula',
        port: 3306
    });

// Criar conexção com o Banco de Dados
connection.connect((erro) =>{
    if(erro){
        console.error('Erro ao conectar ao banco.',erro);
        return;
    }
    console.log('conectado ao banco.');
});

//Configuração do body-parser que converte os dados em formato Json
app.use(bodyParser.urlencoded({extended: true}));

//Se você tiver outras páginas HTML, além da index.htm, deve-se incluir abaixo:
//'/' indica a página inicial
app.get('/',(req, res)=>{
    res.sendFile(path.join(__dirname, 'index.html'));
});

//Inserir novos clientes
app.post('/inserirCliente',(req, res)=>{
    //abaixo vamos desestruturar os dados
    const {nome, email, telefone, endereco} = req.body;
    const sql = 'CALL inserirCliente(?,?,?,?)';

    connection.query(sql, [nome,email,telefone,endereco],(erro,results)=>{
        if(erro){
            console.error('Erro ao inserir cliente',erro);
            res.send('Erro ao inserir cliente.');
            return;
        }
        res.redirect('/?mensagem=sucesso');
    });
});

// Consultar Cliente
app.post('/consultarCliente',(req, res)=>{
    const {nome} = req.body;
    const sql ='CALL consultarClientes(?)';//chamada da procedure
    connection.query(sql,[nome],(erro, results )=>{
        if (erro){
            console.error('Erro ao consultar cliente: ',erro);
            res.send('Erro ao consultar cliente.');
            return;
        }
        const clientes = results[0];
        res.send(`
                <script>
                    localStorage.setItem('clientes', '${JSON.stringify(clientes)}');
                    localStorage.setItem('consultaRealizada', 'true');
                    window.location.href = '/consultarCliente.html';
                </script>
                `);
    });
});

//Rota para Editar Cliente
app.post('/editarCliente',(req, res)=>{
    const {id, nome, email, telefone, endereco} = req.body;
    const sql = 'CALL atualizarCliente(?,?,?,?,?)';

    connection.query(sql, [id, nome, email, telefone, endereco], (erro, results)=>{
        if(erro){
            console.error('Erro ao editar cliente:', erro);
            req.send('Erro ao editar cliente');
            return;
        }
        res.redirect('/consultarCliente.html?mensagem=editado');
    });
});

//Rota para Deletar Cliente
app.post('/deletarCliente',(req, res)=>{
    const {id} = req.body;
    const sql = 'CALL deletarCliente(?)';

    connection.query(sql,[id], (erro, results)=>{
        if(erro){
            console.error('Erro ao deletar cliente: ',erro);
            res.send('Erro ao deletar cliente.');
            return;
        }
        res.redirect('/consultarCliente.html?mensagem=deletado');
    });
});

//Inicializar o Servidor conforme framework
app.listen(port, () => {
    console.log(`O aap esta rodando na porta http://localhost:  ${port}`);
  });