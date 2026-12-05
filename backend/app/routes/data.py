from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy import select
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import Note, Preference, Task, Transaction

router = APIRouter(prefix="/api", tags=["Workspace data"])


class TaskInput(BaseModel):
    title: str = Field(min_length=1, max_length=240)
    done: bool = False


class NoteInput(BaseModel):
    title: str = Field(min_length=1, max_length=240)
    content: str = Field(default="", max_length=20000)


class TransactionInput(BaseModel):
    kind: str = Field(pattern="^(income|expense)$")
    category: str = Field(min_length=1, max_length=80)
    description: str = Field(default="", max_length=240)
    amount: float = Field(gt=0, le=1000000000)


class PreferenceInput(BaseModel):
    value: str = Field(max_length=1000)


@router.get("/tasks")
def list_tasks(db: Session = Depends(get_db)):
    return db.scalars(select(Task).order_by(Task.created_at.desc())).all()


@router.post("/tasks")
def create_task(payload: TaskInput, db: Session = Depends(get_db)):
    task = Task(title=payload.title.strip(), done=payload.done)
    db.add(task)
    db.commit()
    db.refresh(task)
    return task


@router.patch("/tasks/{task_id}")
def update_task(task_id: int, payload: TaskInput, db: Session = Depends(get_db)):
    task = db.get(Task, task_id)
    if not task:
        raise HTTPException(status_code=404, detail="Task not found.")
    task.title, task.done = payload.title.strip(), payload.done
    db.commit()
    db.refresh(task)
    return task


@router.delete("/tasks/{task_id}")
def delete_task(task_id: int, db: Session = Depends(get_db)):
    task = db.get(Task, task_id)
    if not task:
        raise HTTPException(status_code=404, detail="Task not found.")
    db.delete(task)
    db.commit()
    return {"deleted": True}


@router.get("/notes")
def list_notes(db: Session = Depends(get_db)):
    return db.scalars(select(Note).order_by(Note.updated_at.desc())).all()


@router.post("/notes")
def create_note(payload: NoteInput, db: Session = Depends(get_db)):
    note = Note(title=payload.title.strip(), content=payload.content)
    db.add(note)
    db.commit()
    db.refresh(note)
    return note


@router.put("/notes/{note_id}")
def update_note(note_id: int, payload: NoteInput, db: Session = Depends(get_db)):
    note = db.get(Note, note_id)
    if not note:
        raise HTTPException(status_code=404, detail="Note not found.")
    note.title, note.content, note.updated_at = payload.title.strip(), payload.content, datetime.utcnow()
    db.commit()
    db.refresh(note)
    return note


@router.delete("/notes/{note_id}")
def delete_note(note_id: int, db: Session = Depends(get_db)):
    note = db.get(Note, note_id)
    if not note:
        raise HTTPException(status_code=404, detail="Note not found.")
    db.delete(note)
    db.commit()
    return {"deleted": True}


@router.get("/finance")
def list_transactions(db: Session = Depends(get_db)):
    return db.scalars(select(Transaction).order_by(Transaction.created_at.desc())).all()


@router.post("/finance")
def create_transaction(payload: TransactionInput, db: Session = Depends(get_db)):
    transaction = Transaction(**payload.model_dump())
    db.add(transaction)
    db.commit()
    db.refresh(transaction)
    return transaction


@router.delete("/finance/{transaction_id}")
def delete_transaction(transaction_id: int, db: Session = Depends(get_db)):
    transaction = db.get(Transaction, transaction_id)
    if not transaction:
        raise HTTPException(status_code=404, detail="Transaction not found.")
    db.delete(transaction)
    db.commit()
    return {"deleted": True}


@router.get("/preferences/{key}")
def get_preference(key: str, db: Session = Depends(get_db)):
    preference = db.get(Preference, key)
    return {"key": key, "value": preference.value if preference else None}


@router.put("/preferences/{key}")
def set_preference(key: str, payload: PreferenceInput, db: Session = Depends(get_db)):
    preference = db.get(Preference, key)
    if preference:
        preference.value = payload.value
    else:
        preference = Preference(key=key, value=payload.value)
        db.add(preference)
    db.commit()
    return {"key": key, "value": payload.value}
