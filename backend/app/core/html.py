"""Cleaning of formatted (rich) text from the admin's editor before it is stored."""
from typing import Annotated

import nh3
from pydantic import AfterValidator

ALLOWED_TAGS = {"p", "br", "strong", "em", "h2", "h3", "ul", "ol", "li", "a", "img"}
ALLOWED_ATTRIBUTES = {"a": {"href"}, "img": {"src", "alt"}}


def clean_html(value: str) -> str:
    """Keep simple formatting, links and pictures; remove scripts, styles and anything
    else. Plain text (no tags) keeps its line breaks. Relative /media/files/ links stay."""
    if not value:
        return value
    return nh3.clean(
        value,
        tags=ALLOWED_TAGS,
        attributes=ALLOWED_ATTRIBUTES,
        url_schemes={"http", "https", "mailto"},
        link_rel=None,
    )


RichText = Annotated[str, AfterValidator(clean_html)]
