import logging
import os
import sys

import psycopg
from fastapi import FastAPI, Response

logging.basicConfig(stream=sys.stdout, level=os.getenv("LOG_LEVEL", "INFO"),
                    format='{"time":"%(asctime)s","level":"%(levelname)s","logger":"%(name)s","msg":"%(message)s"}')

app = FastAPI(title="Shogun AI API")


@app.get("/health")
def health():
    return {"status": "ok"}


@app.get("/ready")
def ready(response: Response):
    try:
        with psycopg.connect(os.environ["DATABASE_URL"], connect_timeout=3) as conn:
            conn.execute("SELECT 1")
        return {"status": "ready"}
    except Exception:
        logging.exception("readiness check failed")
        response.status_code = 503
        return {"status": "unavailable"}
