# Domus

Domus é um sistema de controle de despesas do lar, com frontend em HTML/CSS/JS, backend em Python (Flask) e persistência de dados em MongoDB. O projeto utiliza autenticação de usuários e interface moderna no estilo Neumorphism.

---

## Funcionalidades

- Cadastro e login de usuários
- Cadastro, listagem, edição e exclusão de despesas
- Cada usuário visualiza apenas suas próprias despesas
- Interface responsiva e moderna (Neumorphism)
- Backend em Flask/Python
- Banco de dados MongoDB

---

## Estrutura do Projeto

```
frontend/
  logincadastro/
    loginpage.html
    loginpageconfig.js
    loginpagestyle.css
  principal/
    index.html
    config.js
    style.css
backend/
  app.py
```

---

## Pré-requisitos

- [Python 3.13+](https://www.python.org/downloads/release/python-3135/)
- [MongoDB Community Server](https://www.mongodb.com/try/download/community)
- [MongoDB Shell](https://www.mongodb.com/try/download/shell)

---

## Instalação

### 1. Clone o repositório

```bash
git clone https://github.com/devsani13/domus.git
cd domus
```

### 2. Instale as dependências do backend

```bash
cd backend
python -m venv venv
venv\Scripts\activate  # Windows
pip install flask
pip install flask-cors
pip install pymongo
```

> **Principais dependências:**  
> - Flask  
> - Flask-CORS  
> - PyMongo

### 3. Inicie o MongoDB

Certifique-se de que o serviço do MongoDB está rodando localmente (porta padrão 27017).

No Windows:
```bash
net start MongoDB
```
Ou via Docker:
```bash
docker run -d -p 27017:27017 --name mongodb mongo
```

### 4. Execute o backend

```bash
python app.py
```
O backend estará disponível em [http://localhost:5000](http://localhost:5000).

### 5. Execute o frontend

Abra o arquivo `frontend/principal/index.html` no navegador.

---

## Configuração do Banco de Dados

O backend cria automaticamente as coleções `despesas` no banco `domus_db` ao rodar pela primeira vez.

---

## Endpoints principais da API

- `GET /despesas?email=usuario@email.com` — Lista despesas do usuário
- `POST /despesas` — Adiciona despesa
- `PUT /despesas/<id>` — Edita despesa
- `DELETE /despesas/<id>` — Exclui despesa

---

## Personalização de Estilo

O projeto utiliza o estilo Neumorphism monocromático.  

---

## Licença

Este projeto é open-source e tem finalidade acadêmica.

---

## Autores

- Ana Laura
- Davi Honório
- Dennis de Oliveira
- João Mateus
- João Pedro
- Samuel Martins
