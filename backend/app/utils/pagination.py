import math
from typing import Any, List


def paginate(items: List[Any], total: int, page: int, per_page: int) -> dict:
    return {
        "total": total,
        "page": page,
        "per_page": per_page,
        "pages": math.ceil(total / per_page) if per_page else 1,
        "items": items,
    }


def get_skip(page: int, per_page: int) -> int:
    return (page - 1) * per_page
