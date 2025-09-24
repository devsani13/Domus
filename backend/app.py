from flask import Flask, request, send_file, jsonify
from flask_cors import CORS
from pymongo import MongoClient
import gridfs
from bson.objectid import ObjectId
from werkzeug.security import generate_password_hash, check_password_hash
import io
import os

app = Flask(__name__)
CORS(app)  # habilita CORS para o frontend poder chamar a API

# Conexão com o MongoDB
client = MongoClient("mongodb://localhost:27017/")
db = client["domus_db"]
fs = gridfs.GridFS(db)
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
        "senha": senha_hash,
        "salario": data["salario"]
    })
    return jsonify({"message": "Usuário adicionado com sucesso!"}), 201

# Rota para buscar dados do usuário por email
@app.route("/usuarios", methods=["GET"])
def buscar_usuario():
    email = request.args.get("email")
    usuario = usuarios_collection.find_one({"email": email})
    if usuario:
        usuario["_id"] = str(usuario["_id"])
        return jsonify(usuario), 200
    else:
        return jsonify({}), 404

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



# Rota para atualizar o salário do usuário
@app.route("/usuarios/salario", methods=["PUT"])
def atualizar_salario():
    data = request.get_json()
    email = data.get("email")
    novo_salario = data.get("salario")
    result = usuarios_collection.update_one(
        {"email": email},
        {"$set": {"salario": novo_salario}}
    )
    if result.matched_count:
        return jsonify({"message": "Salário atualizado!"}), 200
    else:
        return jsonify({"error": "Usuário não encontrado."}), 404

# Rota para buscar o salário do usuário
@app.route("/usuarios/salario", methods=["GET"])
def buscar_salario():
    email = request.args.get("email")
    usuario = usuarios_collection.find_one({"email": email})
    if usuario:
        return jsonify(usuario.get("salario", 0)), 200
    else:
        return jsonify(0), 404
    

@app.route("/usuarios/foto", methods=["POST"])
def upload_foto():
    email = request.form.get("email")
    if "foto" not in request.files or not email:
        return jsonify({"error": "Arquivo ou email ausente"}), 400
    foto = request.files["foto"]
    #Remove foto anterior, se existir
    antigo = usuarios_collection.find_one({"email": email, "foto_id": {"$exists": True}})
    if antigo and antigo.get("foto_id"):
        fs.delete(ObjectId(antigo["foto_id"]))
    #Salva nova foto
    foto_id = fs.put(foto, filename=foto.filename, content_type=foto.content_type)
    usuarios_collection.update_one({"email": email}, {"$set": {"foto_id": str(foto_id)}})
    return jsonify({"message": "Foto salva!"}), 200

@app.route("/usuarios/foto", methods=["GET"])
def get_foto():
    email = request.args.get("email")
    usuario = usuarios_collection.find_one({"email": email})
    foto_id = usuario.get("foto_id") if usuario else None
    if not foto_id:
        caminho_padrao = os.path.join(os.path.dirname(__file__), "..", "imagens", "user.png")
        return send_file(caminho_padrao, mimetype="image/png")
    grid_out = fs.get(ObjectId(foto_id))
    return send_file(io.BytesIO(grid_out.read()), mimetype=grid_out.content_type)


if __name__ == "__main__":
    app.run(debug=True)
