from flask import Flask, send_from_directory, g, abort
from database import init_db
from routes.auth_routes import auth_bp
from routes.admin_routes import admin_bp
from utils import jwt_required
from module_access import MODULE_ACCESS
import os

app = Flask(__name__, static_folder="static", template_folder="templates")

# Register blueprints for REST API
app.register_blueprint(auth_bp, url_prefix="/api/auth")
app.register_blueprint(admin_bp, url_prefix="/api/admin")

# Serve frontend pages
@app.route("/")
def index():
    return send_from_directory("templates", "login.html")

@app.route("/<path:filename>")
def serve_page(filename):
    return send_from_directory("templates", filename)


# Role-protected modules (HTML)
@app.route("/modules/<path:filename>")
def serve_module(filename):
    basename = os.path.basename(filename)

    if basename.endswith(".js"):
        return send_from_directory("modules", filename)

    #  If it's an HTML file → require JWT + role check
    @jwt_required()
    def protected():
        required_role = MODULE_ACCESS.get(basename)
        if required_role and getattr(g, "role", None) != required_role:
            return abort(403)
        return send_from_directory("modules", filename)

    return protected()



if __name__ == "__main__":
    init_db()
    app.run(debug=True, port=5000)
