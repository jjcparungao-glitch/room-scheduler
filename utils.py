import os, jwt, datetime
from functools import wraps
from flask import request, jsonify, g
from dotenv import load_dotenv

load_dotenv()
SECRET = os.getenv("JWT_SECRET", "devsecret")
EXP_MINUTES = int(os.getenv("JWT_EXP_MINUTES", 15))
REFRESH_DAYS = int(os.getenv("REFRESH_EXP_DAYS", 1))

def generate_tokens(user_id, role):
    access = jwt.encode(
        {"user_id": user_id, "role": role, "exp": datetime.datetime.now(datetime.timezone.utc) + datetime.timedelta(minutes=EXP_MINUTES)},
        SECRET, algorithm="HS256"
    )
    refresh = jwt.encode(
        {"user_id": user_id, "role": role, "exp": datetime.datetime.now(datetime.timezone.utc) + datetime.timedelta(days=REFRESH_DAYS)},
        SECRET, algorithm="HS256"
    )
    return access, refresh

def decode_token(token):
    return jwt.decode(token, SECRET, algorithms=["HS256"])

def jwt_required(role=None):
    def decorator(f):
        @wraps(f)
        def wrapper(*args, **kwargs):
            token = None
            if "Authorization" in request.headers:
                parts = request.headers["Authorization"].split()
                if len(parts) == 2 and parts[0] == "Bearer":
                    token = parts[1]
            if not token:
                return jsonify({"error": "Missing token"}), 401
            try:
                data = decode_token(token)
                g.user_id = data["user_id"]
                g.role = data["role"]
                if role and g.role != role:
                    return jsonify({"error": "Forbidden"}), 403
            except jwt.ExpiredSignatureError:
                return jsonify({"error": "Token expired"}), 401
            except Exception:
                return jsonify({"error": "Invalid token"}), 401
            return f(*args, **kwargs)
        return wrapper
    return decorator
