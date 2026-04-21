import json
import os

import requests


def handler(request):
    if request.method != "POST":
        return {
            "statusCode": 405,
            "headers": {"content-type": "application/json"},
            "body": json.dumps({"error": "method_not_allowed"}),
        }

    try:
        payload = request.get_json() or {}
    except Exception:
        payload = {}

    code = payload.get("code")
    redirect_uri = payload.get("redirect_uri")

    if not code or not redirect_uri:
        return {
            "statusCode": 400,
            "headers": {"content-type": "application/json"},
            "body": json.dumps({"error": "missing_code_or_redirect_uri"}),
        }

    client_id = os.environ.get("DISCORD_CLIENT_ID")
    client_secret = os.environ.get("DISCORD_CLIENT_SECRET")

    if not client_id or not client_secret:
        return {
            "statusCode": 500,
            "headers": {"content-type": "application/json"},
            "body": json.dumps({"error": "missing_server_env"}),
        }

    token_response = requests.post(
        "https://discord.com/api/oauth2/token",
        data={
            "client_id": client_id,
            "client_secret": client_secret,
            "grant_type": "authorization_code",
            "code": code,
            "redirect_uri": redirect_uri,
        },
        headers={"content-type": "application/x-www-form-urlencoded"},
        timeout=10,
    )

    return {
        "statusCode": token_response.status_code,
        "headers": {"content-type": "application/json"},
        "body": token_response.text,
    }
