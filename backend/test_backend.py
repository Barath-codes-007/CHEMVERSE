from fastapi.testclient import TestClient
from backend.main import app

client = TestClient(app)


def test_health():
    res = client.get("/api/health")
    assert res.status_code == 200
    body = res.json()
    assert body["status"] == "ok"
    assert body["sympy"] is True


def test_balance_sympy():
    res = client.post("/api/balance", json={"equation": "Fe + O2 -> Fe2O3"})
    assert res.status_code == 200
    body = res.json()
    assert body["coefficients"] == [4, 3, 2]
