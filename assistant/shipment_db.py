# PostgreSQL lookups used by shipment status and chat.
import os
import psycopg
from dotenv import load_dotenv

# Load the connection settings from .env into the process environment.
load_dotenv()


# Reusable PostgreSQL connection
def get_db_connection():
    # Open a connection using the configured host, database, and login.
    return psycopg.connect(
        host=os.getenv("DB_HOST"),
        port=os.getenv("DB_PORT"),
        dbname=os.getenv("DB_NAME"),
        user=os.getenv("DB_USER"),
        password=os.getenv("DB_PASSWORD")
    )


# Get shipment status
def get_shipment_status(container_number):
    try:
        # The context managers release the connection and cursor when the lookup ends.
        with get_db_connection() as conn:
            with conn.cursor() as cursor:
                # psycopg binds %s to the value in the tuple. The database compares the exact ID.
                cursor.execute(
                    "SELECT status FROM shipments WHERE container_number = %s",
                    (container_number,)
                )

                # SELECT returns one column. fetchone() returns a row or None if no ID matches.
                result = cursor.fetchone()

                if result is None:
                    return {"error": "Container not found"}

                return {
                    "container_number": container_number,
                    "status": result[0]
                }

    # Keep a database failure distinct from a lookup that successfully found no matching row.
    except psycopg.Error as e:
        print("Database error:", e)
        return {"error": "Database operation failed"}


# Get shipment ETA
def get_shipment_eta(container_number):
    try:
        with get_db_connection() as conn:
            with conn.cursor() as cursor:
                # The ETA tool uses the same exact-ID query pattern and selects a different column.
                cursor.execute(
                    "SELECT eta FROM shipments WHERE container_number = %s",
                    (container_number,)
                )

                result = cursor.fetchone()

                if result is None:
                    return {"error": "Container not found"}

                # Format dates as strings for JSON. A missing date stays None and becomes null.
                eta = result[0].isoformat() if result[0] is not None else None

                return {
                    "container_number": container_number,
                    "eta": eta
                }

    except psycopg.Error as e:
        print("Database error:", e)
        return {"error": "Database operation failed"}
