from sqlalchemy import create_engine, Integer, String, Column
from sqlalchemy.orm import sessionmaker, declarative_base, Session
from passlib.context import CryptContext
from fastapi import Depends, FastAPI, Request, Form
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates
from fastapi.responses import HTMLResponse, RedirectResponse
from datetime import timedelta
import os

DATABASE_URL = 'sqlite:///./test.bd'

engine = create_engine(
    DATABASE_URL,
    connect_args={'check_same_thread' : False}
)

SessionLocal = sessionmaker(
    autocommit = False,
    autoflush = False,
    bind = engine
)

Base = declarative_base()

pwd_context = CryptContext(schemes=['bcrypt'], deprecated='auto')

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
        
def get_current_user(request: Request, db: Session = Depends(get_db)):
    user_id = request.cookies.get("user_id")
    if not user_id:
        return None
    user = db.query(User).filter(User.id == int(user_id)).first()
    return user

def verify_password(plain: str, hashed: str):
    return pwd_context.verify(plain, hashed)

def hash_password(password: str):
    return pwd_context.hash(password)
        
class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True)
    username = Column(String, unique=True)
    email = Column(String, unique=True)
    password = Column(String)
    
Base.metadata.create_all(bind = engine)

app = FastAPI()
app.mount('/static', StaticFiles(directory='static'), name = 'static')
secret_key = "85bfb45e7f3eafd0740c7245988a5cf8c0127ee752421cbb1d72cf74bc08d759"

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
templates = Jinja2Templates(directory=os.path.join(BASE_DIR, "templetes"))



@app.get('/', response_class= HTMLResponse)
async def tityle(request:Request):
    return templates.TemplateResponse("tityle.html", {
        "request": request,
    })

@app.get('/login', response_class= HTMLResponse)
async def login_page(request:Request, user: User = Depends(get_current_user)):
    if not user:
        return templates.TemplateResponse("vhod.html", {
            "request": request,
        })

    return RedirectResponse("/", status_code=303)

@app.post('/login')
async def login(request : Request, username : str = Form(...), password : str = Form(...), remember_me : bool = Form(False), db: Session = Depends(get_db)):
    user = db.query(User).filter(User.username == username).first()
    if not user or not verify_password(password, user.password):
        return templates.TemplateResponse("vhod.html", {
            "request": request,
        })
    
    response = RedirectResponse("/tityle", status_code=303)
    
    if remember_me:
        sec = 30 * 24 * 60 * 60
        response.set_cookie(key="user_id", value=str(user.id), max_age=sec)
    else:
        response.set_cookie(key="user_id", value=str(user.id))

    return response
    

@app.get('/reg', response_class= HTMLResponse)
async def reg_page(request:Request):
    return templates.TemplateResponse("reg.html", {
        "request": request,
    })

@app.post('/reg')
def registration(request : Request,
                username : str = Form(...),
                password : str = Form(...),
                email : str = Form(...),
                remember_me : bool = Form(False),
                db: Session = Depends(get_db)
    ):
    if db.query(User).filter(User.username == username).first():
        return templates.TemplateResponse("reg.html", {
            "request": request,
        })
    if db.query(User).filter(User.email == email).first():
        return templates.TemplateResponse("reg.html", {
            "request": request,
        })
    
    new_user = User(username = username,
                    password = hash_password(password),
                    email = email
                    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    
    response = RedirectResponse("/tityle", status_code=303)
    
    if remember_me:
        sec = 30 * 24 * 60 * 60
        response.set_cookie(key="user_id", value=str(new_user.id), max_age=sec)
    else:
        response.set_cookie(key="user_id", value=str(new_user.id))

    return response


    
@app.get('/game1', response_class= HTMLResponse)
async def reg_page(request:Request):
    return templates.TemplateResponse("game1.html", {
        "request": request,
    })
    
@app.get('/game2', response_class= HTMLResponse)
async def reg_page(request:Request):
    return templates.TemplateResponse("game2.html", {
        "request": request,
    })
    
@app.get('/game3', response_class= HTMLResponse)
async def reg_page(request:Request):
    return templates.TemplateResponse("game3.html", {
        "request": request,
    })
    
    
@app.get('/zadpar', response_class= HTMLResponse)
async def reg_page(request:Request):
    return templates.TemplateResponse("zadpar.html", {
        "request": request,
    })
    
@app.get('/logout')
async def logout():
    response = RedirectResponse('/')
    response.delete_cookie("user_id") 
    return response