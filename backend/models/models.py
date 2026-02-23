from annotated_types import T
from sqlalchemy import (Boolean, Column, Float, ForeignKey, Integer, MetaData,
                        String, Table)

metadata = MetaData()

pages = Table(
    'pages',
    metadata,
    Column('id', Integer, primary_key=True),
    Column('title', String, default=''),
    Column('content', String, default=''),
)

kpi = Table(
    'kpi',
    metadata,
    Column('id', Integer, primary_key=True),
    Column('page_id', Integer, ForeignKey('pages.id')),
    Column('counter', Integer, default=0),
    Column('time_spent', Float, default=0.0),
)

users = Table(
    'users',
    metadata,
    Column('id', Integer, primary_key=True),
    Column('username', String, unique=True, nullable=False),
    Column('hashed_password', String, nullable=False),
    Column('role_id', Integer, ForeignKey('role.id'), nullable=False),
    Column('is_active', Boolean, default=True)
)

role = Table(
    'role',
    metadata,
    Column('id', Integer, primary_key=True),
    Column('name', String, unique=True, nullable=False)
)