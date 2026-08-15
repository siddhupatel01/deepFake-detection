import pytest
from httpx import AsyncClient, ASGITransport
import io
from PIL import Image

from backend.main import app

@pytest.mark.asyncio
async def test_health_endpoint():
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        response = await ac.get("/api/health")
        assert response.status_code == 200
        data = response.json()
        assert data["status"] == "healthy"
        assert "subsystems" in data

@pytest.mark.asyncio
async def test_models_info_endpoint():
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        response = await ac.get("/api/models/info")
        assert response.status_code == 200
        data = response.json()
        assert "active_models" in data
        assert "benchmarks" in data
