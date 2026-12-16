from app.db.session import Base, engine
from app.models.note import Note
from app.models.task import Task

def main():
    Base.metadata.create_all(bind=engine)
    print("NEXORA database tables created successfully.")

if __name__ == "__main__":
    main()
