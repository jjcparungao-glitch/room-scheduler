from flask import Blueprint, request, jsonify
from database import get_db
from utils import jwt_required