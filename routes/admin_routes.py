from flask import Blueprint, request, jsonify
from werkzeug.security import generate_password_hash
from database import get_db
from utils import jwt_required

admin_bp = Blueprint("admin", __name__)

@admin_bp.route("/users/list", methods=["POST"])
@jwt_required(role="admin")
def list_users():
    db = get_db()
    rows = db.execute("SELECT id, username, role, full_name FROM users").fetchall()
    return jsonify([dict(r) for r in rows])

@admin_bp.route("/users/create", methods=["POST"])
@jwt_required(role="admin")
def create_user():
    data = request.json
    db = get_db()
    db.execute("INSERT INTO users (username,password_hash,role,full_name) VALUES (?,?,?,?)",
               (data["username"], generate_password_hash(data["password"]), data["role"], data.get("full_name")))
    db.commit()
    return jsonify({"status": "user created"})

@admin_bp.route("/users/update", methods=["POST"])
@jwt_required(role="admin")
def update_user():
    data = request.json
    db = get_db()
    fields, values = [], []
    if "username" in data: fields.append("username=?"); values.append(data["username"])
    if "password" in data and data["password"]:
        fields.append("password_hash=?"); values.append(generate_password_hash(data["password"]))
    if "role" in data: fields.append("role=?"); values.append(data["role"])
    if "full_name" in data: fields.append("full_name=?"); values.append(data["full_name"])
    if not fields: return jsonify({"error":"No fields"}), 400
    values.append(data["id"])
    db.execute(f"UPDATE users SET {', '.join(fields)} WHERE id=?", values)
    db.commit()
    return jsonify({"status": "user updated"})

@admin_bp.route("/users/delete", methods=["POST"])
@jwt_required(role="admin")
def delete_user():
    data = request.json
    db = get_db()
    db.execute("DELETE FROM users WHERE id=?", (data["id"],))
    db.commit()
    return jsonify({"status": "user deleted"})
    
#Rooms Routes
@admin_bp.route("/rooms/list", methods=["POST"])
@jwt_required(role="admin")
def list_rooms():
    db = get_db()
    rows = db.execute("SELECT id, room_name, branch_name FROM rooms").fetchall()
    return jsonify([dict(r) for r in rows])

@admin_bp.route("/rooms/create", methods=["POST"])
@jwt_required(role="admin")
def create_room():
    data = request.json
    db = get_db()
    db.execute("INSERT INTO rooms (room_name,branch_name) VALUES (?,?)",
               (data["room_name"], data["branch_name"]))
    db.commit()
    return jsonify({"status": "room created"})