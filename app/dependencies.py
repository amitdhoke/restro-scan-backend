from fastapi import Depends, HTTPException
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from jose import jwt, JWTError

from .security import SECRET_KEY, ALGORITHM

security = HTTPBearer()


def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security)
):
    token = credentials.credentials

    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        return payload
    except JWTError:
        raise HTTPException(status_code=401, detail="Invalid token")
    


def platform_admin_required(user=Depends(get_current_user)):

    if user["role"] != "platform_admin":
        raise HTTPException(status_code=403, detail="Not authorized")

    return user

def restaurant_manager_required(user=Depends(get_current_user)):

    if user["role"] != "restaurant_manager":
        raise HTTPException(status_code=403, detail="Not authorized")

    return user