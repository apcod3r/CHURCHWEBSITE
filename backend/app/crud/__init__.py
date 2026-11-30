from app.crud.base import CRUDBase
from app.crud.user import crud_user
from app.crud.news import crud_news
from app.models.event import Event
from app.models.leader import Leader
from app.models.program import Program
from app.models.branch import Branch
from app.models.department import Department
from app.models.sermon import Sermon
from app.models.gallery import GalleryAlbum
from app.models.contact import ContactMessage, PrayerRequest
from app.models.history import HistoryMilestone
from app.models.document import Document

crud_event = CRUDBase(Event)
crud_leader = CRUDBase(Leader)
crud_program = CRUDBase(Program)
crud_branch = CRUDBase(Branch)
crud_department = CRUDBase(Department)
crud_sermon = CRUDBase(Sermon)
crud_album = CRUDBase(GalleryAlbum)
crud_contact = CRUDBase(ContactMessage)
crud_prayer = CRUDBase(PrayerRequest)
crud_history = CRUDBase(HistoryMilestone)
crud_document = CRUDBase(Document)
