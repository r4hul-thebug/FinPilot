import json
import os
import sqlite3
from contextlib import contextmanager
from datetime import datetime
from pathlib import Path

DEFAULT_DB_DIR = Path(os.getenv("LOCALAPPDATA", Path(__file__).resolve().parent)) / "FinPilot"
DEFAULT_DB_DIR.mkdir(parents=True, exist_ok=True)
DB_PATH = Path(os.getenv("FINPILOT_DB_PATH", DEFAULT_DB_DIR / "finpilot.db"))


def get_connection():
  connection = sqlite3.connect(DB_PATH)
  connection.row_factory = sqlite3.Row
  return connection


@contextmanager
def get_db():
  connection = get_connection()
  try:
    yield connection
    connection.commit()
  finally:
    connection.close()


def init_db():
  with get_db() as connection:
    cursor = connection.cursor()
    cursor.execute(
      """
      CREATE TABLE IF NOT EXISTS Users (
        user_id INTEGER PRIMARY KEY AUTOINCREMENT,
        created_at TEXT NOT NULL
      )
      """
    )
    cursor.execute(
      """
      CREATE TABLE IF NOT EXISTS Financial_Profile (
        profile_id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL UNIQUE,
        age INTEGER NOT NULL,
        salary REAL NOT NULL,
        expenses REAL NOT NULL,
        savings REAL NOT NULL,
        investment REAL NOT NULL,
        risk_level TEXT NOT NULL,
        goal TEXT NOT NULL,
        health_score REAL NOT NULL,
        fire_corpus REAL NOT NULL,
        required_sip REAL NOT NULL,
        tax_saving REAL NOT NULL,
        emergency_required REAL NOT NULL,
        FOREIGN KEY (user_id) REFERENCES Users (user_id)
      )
      """
    )
    cursor.execute(
      """
      CREATE TABLE IF NOT EXISTS AI_Recommendations (
        rec_id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        title TEXT NOT NULL,
        description TEXT NOT NULL,
        priority TEXT NOT NULL,
        created_at TEXT NOT NULL,
        FOREIGN KEY (user_id) REFERENCES Users (user_id)
      )
      """
    )
    cursor.execute(
      """
      CREATE TABLE IF NOT EXISTS AI_Agent_Insights (
        insight_id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        agent_name TEXT NOT NULL,
        payload TEXT NOT NULL,
        created_at TEXT NOT NULL,
        UNIQUE(user_id, agent_name),
        FOREIGN KEY (user_id) REFERENCES Users (user_id)
      )
      """
    )
    cursor.execute(
      """
      CREATE TABLE IF NOT EXISTS AI_Chat_History (
        chat_id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        role TEXT NOT NULL,
        content TEXT NOT NULL,
        created_at TEXT NOT NULL,
        FOREIGN KEY (user_id) REFERENCES Users (user_id)
      )
      """
    )


def create_user():
  created_at = datetime.utcnow().isoformat()
  with get_db() as connection:
    cursor = connection.cursor()
    cursor.execute("INSERT INTO Users (created_at) VALUES (?)", (created_at,))
    return cursor.lastrowid


def user_exists(user_id):
  with get_db() as connection:
    cursor = connection.cursor()
    cursor.execute("SELECT user_id FROM Users WHERE user_id = ?", (user_id,))
    row = cursor.fetchone()
    return row is not None


def upsert_financial_profile(user_id, profile):
  with get_db() as connection:
    cursor = connection.cursor()
    cursor.execute(
      """
      INSERT INTO Financial_Profile (
        user_id,
        age,
        salary,
        expenses,
        savings,
        investment,
        risk_level,
        goal,
        health_score,
        fire_corpus,
        required_sip,
        tax_saving,
        emergency_required
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(user_id) DO UPDATE SET
        age = excluded.age,
        salary = excluded.salary,
        expenses = excluded.expenses,
        savings = excluded.savings,
        investment = excluded.investment,
        risk_level = excluded.risk_level,
        goal = excluded.goal,
        health_score = excluded.health_score,
        fire_corpus = excluded.fire_corpus,
        required_sip = excluded.required_sip,
        tax_saving = excluded.tax_saving,
        emergency_required = excluded.emergency_required
      """,
      (
        user_id,
        profile["age"],
        profile["salary"],
        profile["expenses"],
        profile["savings"],
        profile["investment"],
        profile["risk_level"],
        profile["goal"],
        profile["health_score"],
        profile["fire_corpus"],
        profile["required_sip"],
        profile["tax_saving"],
        profile["emergency_required"],
      ),
    )


def get_financial_profile(user_id):
  with get_db() as connection:
    cursor = connection.cursor()
    cursor.execute("SELECT * FROM Financial_Profile WHERE user_id = ?", (user_id,))
    row = cursor.fetchone()
    return dict(row) if row else None


def replace_recommendations(user_id, recommendations):
  created_at = datetime.utcnow().isoformat()
  with get_db() as connection:
    cursor = connection.cursor()
    cursor.execute("DELETE FROM AI_Recommendations WHERE user_id = ?", (user_id,))
    cursor.executemany(
      """
      INSERT INTO AI_Recommendations (user_id, title, description, priority, created_at)
      VALUES (?, ?, ?, ?, ?)
      """,
      [
        (
          user_id,
          recommendation["title"],
          recommendation["description"],
          recommendation["priority"],
          created_at,
        )
        for recommendation in recommendations
      ],
    )


def get_recommendations(user_id):
  with get_db() as connection:
    cursor = connection.cursor()
    cursor.execute(
      """
      SELECT rec_id, title, description, priority, created_at
      FROM AI_Recommendations
      WHERE user_id = ?
      ORDER BY
        CASE priority
          WHEN 'High' THEN 1
          WHEN 'Medium' THEN 2
          ELSE 3
        END,
        rec_id ASC
      """,
      (user_id,),
    )
    rows = cursor.fetchall()
    return [dict(row) for row in rows]


def replace_agent_insights(user_id, insights):
  created_at = datetime.utcnow().isoformat()
  with get_db() as connection:
    cursor = connection.cursor()
    cursor.execute("DELETE FROM AI_Agent_Insights WHERE user_id = ?", (user_id,))
    cursor.executemany(
      """
      INSERT INTO AI_Agent_Insights (user_id, agent_name, payload, created_at)
      VALUES (?, ?, ?, ?)
      """,
      [
        (
          user_id,
          agent_name,
          json.dumps(payload, ensure_ascii=True),
          created_at,
        )
        for agent_name, payload in insights.items()
      ],
    )


def get_agent_insights(user_id):
  with get_db() as connection:
    cursor = connection.cursor()
    cursor.execute(
      """
      SELECT agent_name, payload
      FROM AI_Agent_Insights
      WHERE user_id = ?
      ORDER BY agent_name ASC
      """,
      (user_id,),
    )
    rows = cursor.fetchall()
    insights = {}
    for row in rows:
      try:
        insights[row["agent_name"]] = json.loads(row["payload"])
      except (TypeError, json.JSONDecodeError):
        continue
    return insights


def add_chat_message(user_id, role, content):
  created_at = datetime.utcnow().isoformat()
  with get_db() as connection:
    cursor = connection.cursor()
    cursor.execute(
      """
      INSERT INTO AI_Chat_History (user_id, role, content, created_at)
      VALUES (?, ?, ?, ?)
      """,
      (user_id, role, content, created_at),
    )
    return {
      "chat_id": cursor.lastrowid,
      "user_id": user_id,
      "role": role,
      "content": content,
      "created_at": created_at,
    }


def get_chat_history(user_id, limit=None):
  with get_db() as connection:
    cursor = connection.cursor()
    query = """
      SELECT chat_id, user_id, role, content, created_at
      FROM AI_Chat_History
      WHERE user_id = ?
      ORDER BY chat_id ASC
    """
    params = [user_id]

    if limit is not None:
      query = """
        SELECT *
        FROM (
          SELECT chat_id, user_id, role, content, created_at
          FROM AI_Chat_History
          WHERE user_id = ?
          ORDER BY chat_id DESC
          LIMIT ?
        ) recent_messages
        ORDER BY chat_id ASC
      """
      params = [user_id, limit]

    cursor.execute(query, tuple(params))
    rows = cursor.fetchall()
    return [dict(row) for row in rows]
