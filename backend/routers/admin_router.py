from fastapi import APIRouter, Depends
from fastapi.responses import JSONResponse
from sqlalchemy import insert, select, update
from sqlalchemy.ext.asyncio import AsyncSession

from database import get_async_session
from models.models import kpi, pages
from schemas.schemas import Page, TrackVisit
import utils

admin_router = APIRouter(
    prefix="/admin", 
    tags=["admin"]
)

@admin_router.post("/create_page/")
async def create_page(page: Page, session: AsyncSession = Depends(get_async_session)):
    query = insert(pages).values(title=page.title, content=page.content).returning(pages.c.id)
    result = await session.execute(query)

    page_id = result.scalar()

    kpi_query = insert(kpi).values(page_id=page_id, counter=0)
    await session.execute(kpi_query)

    await session.commit()

    return {"message": "Page created successfully", "page_id": page_id}


@admin_router.post("/track_visit/{content}")
async def track_visit(
    content: str, 
    visit: TrackVisit, 
    session: AsyncSession = Depends(get_async_session),
    ):
    """
    Отслеживание посещения: увеличиваем счетчик и добавляем время на странице.
    
    Args:
        content: ссылка на страницу
        visit: объект с временем, проведенным на странице (в секундах)
    """
    page_query = select(pages.c.id).where(pages.c.content == content)
    result = await session.execute(page_query)
    page_id = result.scalar_one_or_none()

    query = (
        update(kpi)
        .where(kpi.c.page_id == page_id)
        .values(
            counter=kpi.c.counter + 1,
            time_spent=kpi.c.time_spent + visit.time_spent
        )
    )
    await session.execute(query)
    await session.commit()
    
    return {
        "message": "Visit tracked",
        "page_id": page_id,
        "time_spent": visit.time_spent
    }


@admin_router.get("/kpis")
async def get_kpis(
    session: AsyncSession = Depends(get_async_session)
):
    """ Получение статистики KPI для всех страниц. """
    query = select(kpi)
    result = await session.execute(query)
    kpi_list = result.all()

    kpi_list = sorted(kpi_list, key=lambda x: x.page_id)
    
    kpi_stats = []
    for k in kpi_list:
        # Конвертируем секунды в формат MM:SS для удобства
        minutes = int(k.time_spent // 60)
        seconds = int(k.time_spent % 60)
        time_formatted = f"{minutes}м {seconds}с"
        
        kpi_stats.append({
            "page_id": k.page_id,
            "views": k.counter,
            "total_time_seconds": round(k.time_spent, 2),
            "total_time_formatted": time_formatted,
            "average_time_per_visit": round(k.time_spent / k.counter if k.counter > 0 else 0, 2)
        })
    
    return JSONResponse(content=kpi_stats)