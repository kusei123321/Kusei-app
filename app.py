from __future__ import annotations

from flask import Flask, render_template, request, redirect, url_for, session, flash
from flask_sqlalchemy import SQLAlchemy
from werkzeug.security import generate_password_hash, check_password_hash
from functools import wraps
from datetime import datetime
from sqlalchemy.orm import Mapped, mapped_column, relationship
import os

app = Flask(__name__)
app.secret_key = 'your-secret-key-change-this-in-production'  # Change this to a secure random key

# Database configuration
BASE_DIR = os.path.abspath(os.path.dirname(__file__))
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///' + os.path.join(BASE_DIR, 'app.db')
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

db = SQLAlchemy(app)


class User(db.Model):
    __tablename__ = 'user'

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(db.String(255), nullable=False)
    email: Mapped[str] = mapped_column(db.String(255), unique=True, nullable=False, index=True)
    password_hash: Mapped[str] = mapped_column(db.String(255), nullable=False)
    posts: Mapped[list['Post']] = relationship('Post', back_populates='author', cascade='all, delete-orphan')

    def __init__(self, *, name: str, email: str) -> None:
        self.name = name
        self.email = email

    def set_password(self, password: str) -> None:
        self.password_hash = generate_password_hash(password)

    def check_password(self, password: str) -> bool:
        return check_password_hash(self.password_hash, password)


class Post(db.Model):
    __tablename__ = 'post'

    id: Mapped[int] = mapped_column(primary_key=True)
    content: Mapped[str] = mapped_column(db.Text, nullable=False)
    created_at: Mapped[datetime] = mapped_column(db.DateTime, server_default=db.func.now(), nullable=False)
    user_id: Mapped[int] = mapped_column(db.ForeignKey('user.id'), nullable=False)
    author: Mapped[User] = relationship('User', back_populates='posts')

    def __init__(self, *, content: str, user_id: int) -> None:
        self.content = content
        self.user_id = user_id


# Create tables at startup (Flask 3.x removed before_first_request)
with app.app_context():
    db.create_all()


def current_user():
    user_id = session.get('user_id')
    if not user_id:
        return None
    return db.session.get(User, user_id)


def login_required(view):
    @wraps(view)
    def wrapped_view(*args, **kwargs):
        if not session.get('user_id'):
            flash('Please login to access this page', 'error')
            return redirect(url_for('login'))
        return view(*args, **kwargs)

    return wrapped_view

@app.route('/home')
def home():
    user = current_user()
    if not user:
        flash('Please login to access this page', 'error')
        return redirect(url_for('login'))
    return render_template('home.html', logged_in=True, user=user)

@app.route('/shop')
def shop():
    user = current_user()
    if not user:
        flash('Please login to access this page', 'error')
        return redirect(url_for('login'))
    return render_template('shop.html', logged_in=True, user=user)

@app.route('/contact')
def contact():
    user = current_user()
    if not user:
        flash('Please login to access this page', 'error')
        return redirect(url_for('login'))
    return render_template('contact.html', logged_in=True, user=user)

@app.route('/about')
def about():
    user = current_user()
    if not user:
        flash('Please login to access this page', 'error')
        return redirect(url_for('login'))
    return render_template('about.html', logged_in=True, user=user)

@app.route('/')
@app.route('/login')
def login():
    # If already logged in, redirect to home
    if session.get('user_id'):
        return redirect(url_for('dashboard'))
    return render_template('login.html', logged_in=False)

@app.route('/login', methods=['POST'])
def login_post():
    email = request.form.get('email')
    password = request.form.get('password')

    if not email or not password:
        flash('Please fill in all fields', 'error')
        return redirect(url_for('login'))

    user = User.query.filter_by(email=email).first()
    if user and user.check_password(password):
        session['user_id'] = user.id
        session['user_name'] = user.name
        flash('Login successful!', 'success')
        return redirect(url_for('dashboard'))

    flash('Invalid email or password', 'error')
    return redirect(url_for('login'))


@app.route('/register', methods=['GET'])
def register():
    # If already logged in, redirect to home
    if session.get('user_id'):
        return redirect(url_for('dashboard'))
    return render_template('register.html', logged_in=False)


@app.route('/register', methods=['POST'])
def register_post():
    name = request.form.get('fullname')
    email = request.form.get('new_email')
    password = request.form.get('new_password')
    confirm_password = request.form.get('confirm_password')

    if not name or not email or not password or not confirm_password:
        flash('Please fill in all fields', 'error')
        return redirect(url_for('register'))

    if password != confirm_password:
        flash('Passwords do not match', 'error')
        return redirect(url_for('register'))

    existing = User.query.filter_by(email=email).first()
    if existing:
        flash('Email already registered', 'error')
        return redirect(url_for('register'))

    user = User(name=name, email=email)
    user.set_password(password)
    db.session.add(user)
    db.session.commit()

    flash('Registration successful! Please log in.', 'success')
    return redirect(url_for('login'))

@app.route('/logout')
def logout():
    session.pop('user_id', None)
    session.pop('user_name', None)
    session.pop('_flashes', None)
    flash('You have been logged out', 'info')
    return redirect(url_for('login'))

@app.route('/cart')
def cart():
    user = current_user()
    if not user:
        flash('Please login to access this page', 'error')
        return redirect(url_for('login'))
    return render_template('cart.html', logged_in=True, user=user)

@app.route('/search', methods=['GET'])  # Fixed: changed {} to []
def search():
    query = request.args.get('search')
    return f"Search results for: {query}"


@app.route('/dashboard')
@login_required
def dashboard():
    user = current_user()
    if not user:
        flash('Session expired, please log in again.', 'error')
        return redirect(url_for('login'))
    posts = Post.query.order_by(Post.created_at.desc()).all()
    return render_template('dashboard.html', name=user.name, posts=posts, logged_in=True)


@app.route('/create_post', methods=['POST'])
@login_required
def create_post():
    content = request.form.get('content')
    if not content:
        flash('Post content cannot be empty', 'error')
        return redirect(url_for('dashboard'))

    post = Post(content=content, user_id=session['user_id'])
    db.session.add(post)
    db.session.commit()

    flash('Post created successfully!', 'success')
    return redirect(url_for('dashboard'))


@app.route('/delete_post/<int:post_id>')
@login_required
def delete_post(post_id: int):
    post = Post.query.get_or_404(post_id)
    if post.user_id != session['user_id']:
        flash('You can only delete your own posts.', 'danger')
        return redirect(url_for('dashboard'))

    db.session.delete(post)
    db.session.commit()
    flash('Post deleted successfully!', 'success')
    return redirect(url_for('dashboard'))

if __name__ == '__main__':
    app.run(debug=True)