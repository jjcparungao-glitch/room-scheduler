from flask import Blueprint, request, jsonify,g
from werkzeug.security import check_password_hash
from database import get_db
from utils import generate_tokens, decode_token,jwt_required

auth_bp = Blueprint("auth", __name__)

@auth_bp.route("/login", methods=["POST"])
def login():
    data = request.json
    db = get_db()
    user = db.execute("SELECT * FROM users WHERE username=?", (data["username"],)).fetchone()
    if not user or not check_password_hash(user["password_hash"], data["password"]):
        return jsonify({"error": "Invalid credentials"}), 401
    access, refresh = generate_tokens(user["id"], user["role"])
    return jsonify({"access_token": access, "refresh_token": refresh, "role": user["role"]})

@auth_bp.route("/refresh", methods=["POST"])
def refresh():
    data = request.json
    try:
        payload = decode_token(data["refresh_token"])
        access, refresh = generate_tokens(payload["user_id"], payload["role"])
        return jsonify({"access_token": access, "refresh_token": refresh})
    except Exception:
        return jsonify({"error": "Invalid refresh token"}), 401


@auth_bp.route("/me", methods=["POST"])
@jwt_required()
def me():
    return jsonify({"user_id": g.user_id, "role": g.role})
