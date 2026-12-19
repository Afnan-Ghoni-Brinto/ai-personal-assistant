from sqlalchemy import inspect, text


def upgrade(engine) -> None:
    """Adds the user_id column to databases created by older versions of NEXORA."""
    inspector = inspect(engine)
    tables = set(inspector.get_table_names())
    for table in ("tasks", "notes"):
        if table in tables and "user_id" not in {c["name"] for c in inspector.get_columns(table)}:
            with engine.begin() as conn:
                conn.execute(text(f"ALTER TABLE {table} ADD COLUMN user_id INTEGER"))
