from flask import Flask, request, jsonify
from flask_cors import CORS
from pymongo import MongoClient
from bson import ObjectId
from werkzeug.security import generate_password_hash, check_password_hash

app = Flask(__name__)
CORS(app)  # habilita CORS para o frontend poder chamar a API

# Conexão com o MongoDB
client = MongoClient("mongodb://localhost:27017/")
db = client["domus_db"]
despesas_collection = db["despesas"]
usuarios_collection = db["usuarios"]

@app.route("/usuarios", methods=["POST"])
def adicionar_usuario():
    data = request.get_json()
    if usuarios_collection.find_one({"email": data.get("email")}):
        return jsonify({"error": "E-mail já cadastrado."}), 400
    senha_hash = generate_password_hash(data["senha"])
    usuarios_collection.insert_one({
        "nome": data["nome"],
        "email": data["email"],
        "senha": senha_hash
    })
    return jsonify({"message": "Usuário adicionado com sucesso!"}), 201

@app.route("/despesas", methods=["GET"])
def listar_despesas():
    email = request.args.get("email")
    if not email:
        return jsonify([])
    despesas = []
    for despesa in despesas_collection.find({"email": email}):
        despesa["_id"] = str(despesa["_id"])
        despesas.append(despesa)
    return jsonify(despesas)

@app.route("/despesas", methods=["POST"])
def adicionar_despesa():
    data = request.get_json()
    despesas_collection.insert_one(data)
    return jsonify({"message": "Despesa adicionada com sucesso!"}), 201

@app.route("/despesas/<id>", methods=["DELETE"])
def excluir_despesa(id):
    result = despesas_collection.delete_one({"_id": ObjectId(id)})
    if result.deleted_count:
        return jsonify({"message": "Despesa excluída!"}), 200
    else:
        return jsonify({"error": "Despesa não encontrada."}), 404

@app.route("/despesas/<id>", methods=["PUT"])
def editar_despesa(id):
    from bson import ObjectId
    data = request.get_json()
    result = despesas_collection.update_one(
        {"_id": ObjectId(id)},
        {"$set": data}
    )
    if result.matched_count:
        return jsonify({"message": "Despesa atualizada!"}), 200
    else:
        return jsonify({"error": "Despesa não encontrada."}), 404

@app.route("/despesas/total", methods=["GET"])
def somar_despesas():
    total = 0
    for despesa in despesas_collection.find():
        try:
            total += float(despesa.get("valor", 0))
        except Exception:
            pass
    return jsonify(total)

@app.route("/login", methods=["POST"])
def login_usuario():
    data = request.get_json()
    email = data.get("email")
    senha = data.get("senha")
    usuario = usuarios_collection.find_one({"email": email})
    if not usuario:
        return jsonify({"error": "Usuário não encontrado."}), 404
    if not check_password_hash(usuario["senha"], senha):
        return jsonify({"error": "Senha incorreta."}), 401
    return jsonify({"message": "Login realizado com sucesso!", "nome": usuario["nome"], "email": usuario["email"]}), 200

if __name__ == "__main__":
    app.run(debug=True)
